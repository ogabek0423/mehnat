from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from datetime import datetime

from core.permissions import IsAdminUser, IsAdminOrReadOnly
from core.utils import success_response, error_response
from .models import Region, LaborMarketStat, QuarterlyStat, DataUpdateLog
from .serializers import (
    RegionSerializer, LaborMarketStatSerializer,
    QuarterlyStatSerializer, DataUpdateLogSerializer
)
from .services import StatisticsUpdateService, ExcelExportService, PdfExportService


class RegionListView(APIView):
    """Barcha hududlar ro'yxati."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        regions = Region.objects.all()
        return success_response(data=RegionSerializer(regions, many=True).data)


class DashboardView(APIView):
    """
    Dashboard uchun filtrlangan ma'lumot.
    Query params:
      region_code — MHOBT kodi (default: 1700 — respublika)
      year_from   — boshlang'ich yil
      year_to     — oxirgi yil
      indicator   — unemployment_count | employment_rate |
                    labor_resources | avg_monthly_salary_annual | all
      period_type — annual | quarterly
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        region_code = request.query_params.get('region_code', '1700')
        year_from = request.query_params.get('year_from')
        year_to = request.query_params.get('year_to')
        indicator = request.query_params.get('indicator', 'all')
        period_type = request.query_params.get('period_type', 'annual')

        try:
            region = Region.objects.get(code=region_code)
        except Region.DoesNotExist:
            return error_response(f"Hudud topilmadi: {region_code}")

        # ── Yillik ──
        if period_type == 'annual':
            qs = LaborMarketStat.objects.filter(region=region).order_by('year')
            if year_from:
                qs = qs.filter(year__gte=int(year_from))
            if year_to:
                qs = qs.filter(year__lte=int(year_to))

            rows = []
            for s in qs:
                row = {'year': s.year, 'last_updated': s.last_updated}
                if indicator == 'all' or indicator == 'unemployment_count':
                    row['unemployment_count'] = s.unemployment_count
                if indicator == 'all' or indicator == 'employment_rate':
                    row['employment_rate'] = s.employment_rate
                if indicator == 'all' or indicator == 'labor_resources':
                    row['labor_resources'] = s.labor_resources
                if indicator == 'all' or indicator == 'avg_monthly_salary_annual':
                    row['avg_monthly_salary_annual'] = s.avg_monthly_salary_annual
                rows.append(row)

            # KPI: oxirgi yil qiymatlari
            latest = qs.last()
            kpi = {}
            if latest:
                kpi = {
                    'year': latest.year,
                    'unemployment_count': latest.unemployment_count,
                    'employment_rate': latest.employment_rate,
                    'labor_resources': latest.labor_resources,
                    'avg_monthly_salary_annual': latest.avg_monthly_salary_annual,
                    'last_updated': latest.last_updated,
                }

        # ── Choraklik ──
        else:
            qs = QuarterlyStat.objects.filter(region=region).order_by('year', 'quarter')
            if year_from:
                qs = qs.filter(year__gte=int(year_from))
            if year_to:
                qs = qs.filter(year__lte=int(year_to))

            rows = [
                {
                    'year': s.year,
                    'quarter': s.quarter,
                    'quarter_label': s.get_quarter_display(),
                    'avg_monthly_salary': s.avg_monthly_salary,
                    'period': f"{s.year} {s.get_quarter_display()}",
                }
                for s in qs
            ]
            latest_q = qs.last()
            kpi = {
                'year': latest_q.year if latest_q else None,
                'quarter': latest_q.quarter if latest_q else None,
                'avg_monthly_salary': latest_q.avg_monthly_salary if latest_q else None,
            }

        return success_response(data={
            'region': RegionSerializer(region).data,
            'period_type': period_type,
            'indicator': indicator,
            'kpi': kpi,
            'chart_data': rows,
        })


class CompareRegionsView(APIView):
    """
    Bir nechta viloyatni solishtirish.
    Query params:
      region_codes — vergul bilan: 1700,1706,1726
      year         — aniq yil
      indicator    — ko'rsatkich
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        codes = request.query_params.get('region_codes', '1700').split(',')
        year = request.query_params.get('year')
        indicator = request.query_params.get('indicator', 'unemployment_count')

        if not year:
            # Oxirgi mavjud yilni olish
            last = LaborMarketStat.objects.order_by('-year').first()
            year = last.year if last else datetime.now().year

        year = int(year)
        regions = Region.objects.filter(code__in=codes)
        results = []

        for region in regions:
            try:
                stat = LaborMarketStat.objects.get(region=region, year=year)
                value = getattr(stat, indicator, None)
                results.append({
                    'region_code': region.code,
                    'region_name': region.name_uz,
                    'year': year,
                    'indicator': indicator,
                    'value': value,
                })
            except LaborMarketStat.DoesNotExist:
                results.append({
                    'region_code': region.code,
                    'region_name': region.name_uz,
                    'year': year,
                    'indicator': indicator,
                    'value': None,
                })

        return success_response(data={'year': year, 'indicator': indicator, 'results': results})


class AvailableYearsView(APIView):
    """Bazada mavjud yillar ro'yxati."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        region_code = request.query_params.get('region_code', '1700')
        years = (
            LaborMarketStat.objects
            .filter(region__code=region_code)
            .values_list('year', flat=True)
            .distinct()
            .order_by('year')
        )
        return success_response(data=list(years))


class LaborMarketStatListView(APIView):
    permission_classes = [IsAdminOrReadOnly]

    def get(self, request):
        qs = LaborMarketStat.objects.select_related('region').all()
        region_code = request.query_params.get('region_code')
        year_from = request.query_params.get('year_from')
        year_to = request.query_params.get('year_to')
        if region_code:
            qs = qs.filter(region__code=region_code)
        if year_from:
            qs = qs.filter(year__gte=int(year_from))
        if year_to:
            qs = qs.filter(year__lte=int(year_to))
        return success_response(data=LaborMarketStatSerializer(qs, many=True).data)

    def post(self, request):
        s = LaborMarketStatSerializer(data=request.data)
        if s.is_valid():
            s.save()
            return success_response(data=s.data, status_code=201)
        return error_response(errors=s.errors)


class LaborMarketStatDetailView(APIView):
    permission_classes = [IsAdminOrReadOnly]

    def _get(self, pk):
        try:
            return LaborMarketStat.objects.get(pk=pk)
        except LaborMarketStat.DoesNotExist:
            return None

    def get(self, request, pk):
        obj = self._get(pk)
        return success_response(data=LaborMarketStatSerializer(obj).data) if obj else error_response('Topilmadi', status_code=404)

    def patch(self, request, pk):
        obj = self._get(pk)
        if not obj:
            return error_response('Topilmadi', status_code=404)
        s = LaborMarketStatSerializer(obj, data=request.data, partial=True)
        if s.is_valid():
            s.save()
            return success_response(data=s.data)
        return error_response(errors=s.errors)

    def delete(self, request, pk):
        obj = self._get(pk)
        if not obj:
            return error_response('Topilmadi', status_code=404)
        obj.delete()
        return success_response(message="O'chirildi.")


class QuarterlyStatListView(APIView):
    permission_classes = [IsAdminOrReadOnly]

    def get(self, request):
        qs = QuarterlyStat.objects.select_related('region').all()
        region_code = request.query_params.get('region_code')
        year = request.query_params.get('year')
        if region_code:
            qs = qs.filter(region__code=region_code)
        if year:
            qs = qs.filter(year=int(year))
        return success_response(data=QuarterlyStatSerializer(qs, many=True).data)


class UpdateStatisticsView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        result = StatisticsUpdateService(user=request.user).run()
        if result['success']:
            return success_response(data=result,
                                    message=f"{result['records_updated']} ta yozuv yangilandi.")
        return error_response('Yangilashda xatolik.', errors={'detail': result.get('error')})


class DataUpdateLogView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        logs = DataUpdateLog.objects.select_related('updated_by').all()[:50]
        return success_response(data=DataUpdateLogSerializer(logs, many=True).data)


class ExportExcelView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        region_code = request.query_params.get('region_code')
        year_from = request.query_params.get('year_from')
        year_to = request.query_params.get('year_to')

        aq = LaborMarketStat.objects.select_related('region').all()
        qq = QuarterlyStat.objects.select_related('region').all()

        if region_code:
            aq = aq.filter(region__code=region_code)
            qq = qq.filter(region__code=region_code)
        if year_from:
            aq = aq.filter(year__gte=int(year_from))
            qq = qq.filter(year__gte=int(year_from))
        if year_to:
            aq = aq.filter(year__lte=int(year_to))
            qq = qq.filter(year__lte=int(year_to))

        data = ExcelExportService().generate(aq, qq)
        fn = f"mehnat_bozori_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx"
        resp = HttpResponse(
            data,
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        resp['Content-Disposition'] = f'attachment; filename="{fn}"'
        return resp


class ExportPdfView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        region_code = request.query_params.get('region_code')
        year_from = request.query_params.get('year_from')
        year_to = request.query_params.get('year_to')

        aq = LaborMarketStat.objects.select_related('region').all()
        qq = QuarterlyStat.objects.select_related('region').all()

        if region_code:
            aq = aq.filter(region__code=region_code)
            qq = qq.filter(region__code=region_code)
        if year_from:
            aq = aq.filter(year__gte=int(year_from))
            qq = qq.filter(year__gte=int(year_from))
        if year_to:
            aq = aq.filter(year__lte=int(year_to))
            qq = qq.filter(year__lte=int(year_to))

        data = PdfExportService().generate(aq, qq)
        fn = f"mehnat_bozori_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
        resp = HttpResponse(data, content_type='application/pdf')
        resp['Content-Disposition'] = f'attachment; filename="{fn}"'
        return resp
