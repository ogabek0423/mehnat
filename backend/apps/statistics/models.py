from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator


class Region(models.Model):
    """O'zbekiston viloyatlari — MHOBT kodlari bilan."""

    code = models.CharField(max_length=10, unique=True, verbose_name='MHOBT kodi')
    name_uz = models.CharField(max_length=100, verbose_name='Nomi (uz)')
    name_ru = models.CharField(max_length=100, blank=True, verbose_name='Nomi (ru)')
    name_en = models.CharField(max_length=100, blank=True, verbose_name='Nomi (en)')
    is_republic = models.BooleanField(default=False, verbose_name='Respublika bo\'yicha umumiy')

    class Meta:
        verbose_name = 'Hudud'
        verbose_name_plural = 'Hududlar'
        ordering = ['code']

    def __str__(self):
        return self.name_uz

    @classmethod
    def seed(cls):
        """Barcha viloyatlarni bazaga kiritish (bir marta chaqiriladi)."""
        regions = [
            {'code': '1700', 'name_uz': "O'zbekiston Respublikasi",
             'name_ru': 'Республика Узбекистан', 'name_en': 'Republic of Uzbekistan',
             'is_republic': True},
            {'code': '1735', 'name_uz': "Qoraqalpog'iston Respublikasi",
             'name_ru': 'Республика Каракалпакстан', 'name_en': 'Republic of Karakalpakstan'},
            {'code': '1706', 'name_uz': 'Andijon viloyati',
             'name_ru': 'Андижанская область', 'name_en': 'Andijan region'},
            {'code': '1708', 'name_uz': 'Buxoro viloyati',
             'name_ru': 'Бухарская область', 'name_en': 'Bukhara region'},
            {'code': '1710', 'name_uz': "Farg'ona viloyati",
             'name_ru': 'Ферганская область', 'name_en': 'Fergana region'},
            {'code': '1712', 'name_uz': 'Jizzax viloyati',
             'name_ru': 'Джизакская область', 'name_en': 'Jizzakh region'},
            {'code': '1714', 'name_uz': 'Xorazm viloyati',
             'name_ru': 'Хорезмская область', 'name_en': 'Khorezm region'},
            {'code': '1718', 'name_uz': 'Namangan viloyati',
             'name_ru': 'Наманганская область', 'name_en': 'Namangan region'},
            {'code': '1722', 'name_uz': 'Navoiy viloyati',
             'name_ru': 'Навоийская область', 'name_en': 'Navoi region'},
            {'code': '1724', 'name_uz': 'Qashqadaryo viloyati',
             'name_ru': 'Кашкадарьинская область', 'name_en': 'Kashkadarya region'},
            {'code': '1726', 'name_uz': 'Samarqand viloyati',
             'name_ru': 'Самаркандская область', 'name_en': 'Samarkand region'},
            {'code': '1728', 'name_uz': 'Sirdaryo viloyati',
             'name_ru': 'Сырдарьинская область', 'name_en': 'Syrdarya region'},
            {'code': '1730', 'name_uz': 'Surxondaryo viloyati',
             'name_ru': 'Сурхандарьинская область', 'name_en': 'Surkhandarya region'},
            {'code': '1732', 'name_uz': 'Toshkent viloyati',
             'name_ru': 'Ташкентская область', 'name_en': 'Tashkent region'},
            {'code': '1734', 'name_uz': 'Toshkent shahri',
             'name_ru': 'г. Ташкент', 'name_en': 'Tashkent city'},
        ]
        for r in regions:
            cls.objects.get_or_create(code=r['code'], defaults=r)


YEAR_VALIDATORS = [MinValueValidator(2000), MaxValueValidator(2100)]
QUARTER_CHOICES = [(1, 'I chorak'), (2, 'II chorak'), (3, 'III chorak'), (4, 'IV chorak')]


class LaborMarketStat(models.Model):
    """Mehnat bozori yillik statistikasi — hudud bo'yicha."""

    region = models.ForeignKey(
        Region, on_delete=models.CASCADE,
        related_name='annual_stats', verbose_name='Hudud'
    )
    year = models.PositiveIntegerField(verbose_name='Yil', validators=YEAR_VALIDATORS)

    unemployment_count = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True,
        verbose_name='Ishsizlar soni (ming kishi)'
    )
    employment_rate = models.DecimalField(
        max_digits=5, decimal_places=2, null=True, blank=True,
        verbose_name='Bandlik darajasi (%)',
        validators=[MinValueValidator(0), MaxValueValidator(100)]
    )
    labor_resources = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True,
        verbose_name='Mehnat resurslari soni (ming kishi)'
    )
    avg_monthly_salary_annual = models.DecimalField(
        max_digits=14, decimal_places=2, null=True, blank=True,
        verbose_name="O'rtacha oylik ish haqi — yillik (so'm)"
    )
    source = models.CharField(max_length=200, default='api.siat.stat.uz')
    last_updated = models.DateTimeField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Yillik statistika'
        verbose_name_plural = 'Yillik statistika'
        ordering = ['-year', 'region__code']
        unique_together = [('region', 'year')]

    def __str__(self):
        return f'{self.region.name_uz} — {self.year}'


class QuarterlyStat(models.Model):
    """Choraklik statistika — hudud bo'yicha."""

    region = models.ForeignKey(
        Region, on_delete=models.CASCADE,
        related_name='quarterly_stats', verbose_name='Hudud'
    )
    year = models.PositiveIntegerField(verbose_name='Yil', validators=YEAR_VALIDATORS)
    quarter = models.PositiveIntegerField(
        choices=QUARTER_CHOICES, verbose_name='Chorak',
        validators=[MinValueValidator(1), MaxValueValidator(4)]
    )
    avg_monthly_salary = models.DecimalField(
        max_digits=14, decimal_places=2, null=True, blank=True,
        verbose_name="O'rtacha oylik ish haqi (so'm)"
    )
    source = models.CharField(max_length=200, default='api.siat.stat.uz')
    last_updated = models.DateTimeField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Choraklik statistika'
        verbose_name_plural = 'Choraklik statistika'
        ordering = ['-year', '-quarter', 'region__code']
        unique_together = [('region', 'year', 'quarter')]

    def __str__(self):
        return f'{self.region.name_uz} — {self.year} {self.get_quarter_display()}'


class DataUpdateLog(models.Model):
    class Status(models.TextChoices):
        SUCCESS = 'success', 'Muvaffaqiyatli'
        FAILED = 'failed', 'Xatolik'
        PARTIAL = 'partial', 'Qisman'

    status = models.CharField(max_length=20, choices=Status.choices)
    updated_by = models.ForeignKey(
        'users.User', on_delete=models.SET_NULL,
        null=True, related_name='update_logs'
    )
    records_updated = models.PositiveIntegerField(default=0)
    message = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Yangilanish jurnali'
        verbose_name_plural = 'Yangilanish jurnali'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.created_at.strftime("%Y-%m-%d %H:%M")} — {self.get_status_display()}'
