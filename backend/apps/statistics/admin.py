from django.contrib import admin
from django.utils.html import format_html
from .models import LaborMarketStat, QuarterlyStat, DataUpdateLog
from .services import StatisticsUpdateService


@admin.register(LaborMarketStat)
class LaborMarketStatAdmin(admin.ModelAdmin):
    list_display = ('year', 'unemployment_count', 'employment_rate',
                    'labor_resources', 'avg_monthly_salary_annual', 'last_updated')
    list_filter = ('year',)
    search_fields = ('year',)
    ordering = ('-year',)
    readonly_fields = ('last_updated', 'created_at')

    actions = ['refresh_from_statuz']

    @admin.action(description='Stat.uz dan yangilash')
    def refresh_from_statuz(self, request, queryset):
        service = StatisticsUpdateService(user=request.user)
        result = service.run()
        if result['success']:
            self.message_user(
                request,
                f"Muvaffaqiyatli: {result['records_updated']} ta yozuv yangilandi.",
            )
        else:
            self.message_user(request, f"Xatolik: {result.get('error')}", level='error')


@admin.register(QuarterlyStat)
class QuarterlyStatAdmin(admin.ModelAdmin):
    list_display = ('year', 'quarter', 'avg_monthly_salary', 'last_updated')
    list_filter = ('year', 'quarter')
    ordering = ('-year', '-quarter')
    readonly_fields = ('last_updated', 'created_at')


@admin.register(DataUpdateLog)
class DataUpdateLogAdmin(admin.ModelAdmin):
    list_display = ('created_at', 'status_badge', 'updated_by', 'records_updated', 'message')
    list_filter = ('status',)
    readonly_fields = ('created_at',)
    ordering = ('-created_at',)

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    @admin.display(description='Holat')
    def status_badge(self, obj):
        colors = {
            'success': '#28a745',
            'failed': '#dc3545',
            'partial': '#ffc107',
        }
        color = colors.get(obj.status, '#6c757d')
        return format_html(
            '<span style="background:{};color:white;padding:2px 8px;border-radius:4px;">{}</span>',
            color, obj.get_status_display()
        )
