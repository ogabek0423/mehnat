import io
import logging
import re
from datetime import datetime
from decimal import Decimal, InvalidOperation

import requests

logger = logging.getLogger(__name__)

SIAT_URLS = {
    'avg_salary_annual':    'https://api.siat.stat.uz/media/uploads/sdmx/sdmx_data_500.json',
    'avg_salary_quarterly': 'https://api.siat.stat.uz/media/uploads/sdmx/sdmx_data_522.json',
    'labor_resources':      'https://api.siat.stat.uz/media/uploads/sdmx/sdmx_data_515.json',
    'employment_rate':      'https://api.siat.stat.uz/media/uploads/sdmx/sdmx_data_1311.json',
    'unemployment_count':   'https://api.siat.stat.uz/media/uploads/sdmx/sdmx_data_1313.json',
}

QUARTER_MAP = {
    '01': 1, '02': 1, '03': 1,
    '04': 2, '05': 2, '06': 2,
    '07': 3, '08': 3, '09': 3,
    '10': 4, '11': 4, '12': 4,
}


class SiatApiService:
    HEADERS = {
        'User-Agent': 'Mozilla/5.0 (compatible; MehnatBozoriBot/1.0)',
        'Accept': 'application/json',
        'Referer': 'https://stat.uz/',
    }

    def fetch_all_regions(self, url: str) -> dict:
        """
        Barcha hududlar uchun ma'lumot oladi.
        Qaytaradi: {
          'annual':    {region_code: {year: Decimal}},
          'quarterly': {region_code: {(year, quarter): Decimal}}
        }
        """
        try:
            resp = requests.get(url, headers=self.HEADERS, timeout=20)
            resp.raise_for_status()
            raw = resp.json()
        except Exception as e:
            raise Exception(f'Tarmoq xatoligi: {e}')

        if not raw or not isinstance(raw, list):
            raise Exception('Kutilmagan JSON formati')

        data_rows = raw[0].get('data', [])
        annual = {}
        quarterly = {}

        for row in data_rows:
            code = str(row.get('Code', ''))
            if not code:
                continue

            annual[code] = {}
            quarterly[code] = {}

            for key, val in row.items():
                if val is None or val == '' or key in ('Code', 'Klassifikator',
                        'Klassifikator_ru', 'Klassifikator_en', 'Klassifikator_uzc'):
                    continue
                try:
                    dec = Decimal(str(val))
                except InvalidOperation:
                    continue

                # Yillik
                if re.match(r'^\d{4}$', str(key)):
                    annual[code][int(key)] = dec

                # Choraklik
                else:
                    year, quarter = self._parse_quarterly(str(key))
                    if year and quarter:
                        k = (year, quarter)
                        if k in quarterly[code]:
                            quarterly[code][k] = (quarterly[code][k] + dec) / 2
                        else:
                            quarterly[code][k] = dec

        return {'annual': annual, 'quarterly': quarterly}

    @staticmethod
    def _parse_quarterly(key: str):
        key = key.strip()
        m = re.match(r'^(\d{4})[-_]?[Qq](\d)$', key)
        if m:
            return int(m.group(1)), int(m.group(2))
        m = re.match(r'^(\d{4})-(\d{2})$', key)
        if m:
            q = QUARTER_MAP.get(m.group(2))
            return int(m.group(1)), q
        m = re.match(r'^(\d{4})_(\d)$', key)
        if m:
            q = int(m.group(2))
            return int(m.group(1)), q if 1 <= q <= 4 else None
        return None, None


class StatisticsUpdateService:

    def __init__(self, user=None):
        self.user = user
        self.api = SiatApiService()

    def run(self) -> dict:
        from .models import Region, LaborMarketStat, QuarterlyStat, DataUpdateLog

        # Hududlarni bazaga kiritish (seed)
        Region.seed()

        # Region code → Region obj xaritasi
        region_map = {r.code: r for r in Region.objects.all()}

        records_updated = 0
        errors = []

        # ── Yillik ko'rsatkichlar ──
        annual_buffer = {}  # {code: {year: {field: val}}}

        annual_fields = [
            ('unemployment_count',       'unemployment_count'),
            ('employment_rate',          'employment_rate'),
            ('labor_resources',          'labor_resources'),
            ('avg_monthly_salary_annual','avg_salary_annual'),
        ]

        for db_field, url_key in annual_fields:
            try:
                result = self.api.fetch_all_regions(SIAT_URLS[url_key])
                for code, years in result['annual'].items():
                    annual_buffer.setdefault(code, {})
                    for year, val in years.items():
                        annual_buffer[code].setdefault(year, {})[db_field] = val
                logger.info(f'[{url_key}] {sum(len(v) for v in result["annual"].values())} yozuv')
            except Exception as e:
                errors.append(f'{url_key}: {e}')
                logger.error(f'[{url_key}] xatolik: {e}')

        for code, years in annual_buffer.items():
            region = region_map.get(code)
            if not region:
                continue
            for year, fields in years.items():
                LaborMarketStat.objects.update_or_create(
                    region=region, year=year,
                    defaults={**fields, 'source': 'api.siat.stat.uz'}
                )
                records_updated += 1

        # ── Choraklik ish haqi ──
        try:
            result = self.api.fetch_all_regions(SIAT_URLS['avg_salary_quarterly'])
            for code, quarters in result['quarterly'].items():
                region = region_map.get(code)
                if not region:
                    continue
                for (year, quarter), val in quarters.items():
                    QuarterlyStat.objects.update_or_create(
                        region=region, year=year, quarter=quarter,
                        defaults={'avg_monthly_salary': val, 'source': 'api.siat.stat.uz'}
                    )
                    records_updated += 1

            # Agar choraklik kalit topilmasa — annual dan
            if not any(result['quarterly'].values()) and result['annual']:
                for code, years in result['annual'].items():
                    region = region_map.get(code)
                    if not region:
                        continue
                    for year, val in years.items():
                        for q in range(1, 5):
                            QuarterlyStat.objects.update_or_create(
                                region=region, year=year, quarter=q,
                                defaults={'avg_monthly_salary': val, 'source': 'api.siat.stat.uz'}
                            )
                            records_updated += 1
        except Exception as e:
            errors.append(f'avg_salary_quarterly: {e}')
            logger.error(f'Choraklik xatolik: {e}')

        status = 'failed' if (errors and records_updated == 0) else \
                 'partial' if errors else 'success'

        msg = f'{records_updated} ta yozuv yangilandi.'
        if errors:
            msg += ' Xatoliklar: ' + ' | '.join(errors)

        DataUpdateLog.objects.create(
            status=status, updated_by=self.user,
            records_updated=records_updated, message=msg
        )
        return {'success': status != 'failed', 'records_updated': records_updated, 'errors': errors}


# ── Excel Export ──────────────────────────────

class ExcelExportService:
    def generate(self, annual_qs, quarterly_qs) -> bytes:
        import openpyxl
        from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
        from openpyxl.utils import get_column_letter

        wb = openpyxl.Workbook()
        hf = PatternFill('solid', fgColor='1a3c5e')
        hfont = Font(bold=True, color='FFFFFF', size=10)
        alt = PatternFill('solid', fgColor='F0F4F8')
        ctr = Alignment(horizontal='center', vertical='center', wrap_text=True)
        t = Side(style='thin', color='CCCCCC')
        brd = Border(left=t, right=t, top=t, bottom=t)

        def sh(cell, val):
            cell.value = val
            cell.fill, cell.font, cell.alignment, cell.border = hf, hfont, ctr, brd

        def sc(cell, val, i):
            cell.value = val
            cell.alignment = Alignment(horizontal='center', vertical='center')
            cell.border = brd
            if i % 2 == 0:
                cell.fill = alt

        ws1 = wb.active
        ws1.title = 'Yillik statistika'
        ws1.row_dimensions[1].height = 42
        h1 = ['Hudud', 'Yil', 'Ishsizlar\n(ming kishi)',
              'Bandlik\n(%)', 'Mehnat resurslari\n(ming kishi)', "Ish haqi\n(so'm)"]
        for c, h in enumerate(h1, 1):
            sh(ws1.cell(1, c), h)
        for i, s in enumerate(annual_qs, 2):
            for c, v in enumerate([
                s.region.name_uz, s.year,
                float(s.unemployment_count) if s.unemployment_count else '—',
                float(s.employment_rate) if s.employment_rate else '—',
                float(s.labor_resources) if s.labor_resources else '—',
                float(s.avg_monthly_salary_annual) if s.avg_monthly_salary_annual else '—',
            ], 1):
                sc(ws1.cell(i, c), v, i)
        for c, w in enumerate([24, 8, 18, 14, 22, 22], 1):
            ws1.column_dimensions[get_column_letter(c)].width = w

        ws2 = wb.create_sheet('Choraklik statistika')
        ws2.row_dimensions[1].height = 36
        for c, h in enumerate(['Hudud', 'Yil', 'Chorak', "O'rtacha ish haqi (so'm)"], 1):
            sh(ws2.cell(1, c), h)
        for i, s in enumerate(quarterly_qs, 2):
            for c, v in enumerate([
                s.region.name_uz, s.year, s.get_quarter_display(),
                float(s.avg_monthly_salary) if s.avg_monthly_salary else '—',
            ], 1):
                sc(ws2.cell(i, c), v, i)
        for c, w in enumerate([24, 8, 14, 28], 1):
            ws2.column_dimensions[get_column_letter(c)].width = w

        out = io.BytesIO()
        wb.save(out)
        out.seek(0)
        return out.read()


# ── PDF Export ────────────────────────────────

class PdfExportService:
    def generate(self, annual_qs, quarterly_qs) -> bytes:
        from reportlab.lib.pagesizes import A4, landscape
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import cm
        from reportlab.lib import colors
        from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph

        out = io.BytesIO()
        doc = SimpleDocTemplate(out, pagesize=landscape(A4),
                                rightMargin=1.5*cm, leftMargin=1.5*cm,
                                topMargin=2*cm, bottomMargin=2*cm)
        styles = getSampleStyleSheet()
        now = datetime.now().strftime('%d.%m.%Y %H:%M')

        def ps(name, **kw):
            return ParagraphStyle(name, parent=styles['Normal'], **kw)

        elems = [
            Paragraph("Mehnat Bozori Statistikasi",
                      ps('t', fontSize=16, spaceAfter=4,
                         textColor=colors.HexColor('#1a3c5e'), fontName='Helvetica-Bold')),
            Paragraph(f"O'zbekiston Respublikasi | api.siat.stat.uz | {now}",
                      ps('s', fontSize=8, textColor=colors.grey, spaceAfter=16)),
            Paragraph("Yillik ko'rsatkichlar",
                      ps('h', fontSize=12, spaceBefore=12, spaceAfter=6,
                         textColor=colors.HexColor('#1a3c5e'), fontName='Helvetica-Bold')),
        ]

        ad = [["Hudud", "Yil", "Ishsizlar\n(ming kishi)", "Bandlik\n(%)",
               "Mehnat res.\n(ming kishi)", "Ish haqi\n(so'm)"]]
        for s in annual_qs[:100]:
            ad.append([
                s.region.name_uz[:20], str(s.year),
                f"{float(s.unemployment_count):,.1f}" if s.unemployment_count else '—',
                f"{float(s.employment_rate):.1f}%" if s.employment_rate else '—',
                f"{float(s.labor_resources):,.1f}" if s.labor_resources else '—',
                f"{float(s.avg_monthly_salary_annual):,.0f}" if s.avg_monthly_salary_annual else '—',
            ])
        t1 = Table(ad, colWidths=[5*cm, 1.8*cm, 4*cm, 3.5*cm, 4*cm, 4.5*cm], repeatRows=1)
        t1.setStyle(self._ts())
        elems.append(t1)

        elems.append(Paragraph("Choraklik ko'rsatkichlar",
                               ps('h2', fontSize=12, spaceBefore=14, spaceAfter=6,
                                  textColor=colors.HexColor('#1a3c5e'), fontName='Helvetica-Bold')))
        qd = [["Hudud", "Yil", "Chorak", "O'rtacha ish haqi (so'm)"]]
        for s in quarterly_qs[:100]:
            qd.append([s.region.name_uz[:20], str(s.year),
                       s.get_quarter_display(),
                       f"{float(s.avg_monthly_salary):,.0f}" if s.avg_monthly_salary else '—'])
        t2 = Table(qd, colWidths=[5.5*cm, 2*cm, 4*cm, 7*cm], repeatRows=1)
        t2.setStyle(self._ts())
        elems.append(t2)

        doc.build(elems)
        out.seek(0)
        return out.read()

    @staticmethod
    def _ts():
        from reportlab.lib import colors
        from reportlab.platypus import TableStyle
        return TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1a3c5e')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 8),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('FONTSIZE', (0, 1), (-1, -1), 7),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F0F4F8')]),
            ('GRID', (0, 0), (-1, -1), 0.4, colors.HexColor('#CCCCCC')),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ])
