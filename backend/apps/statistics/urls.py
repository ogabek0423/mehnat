from django.urls import path
from . import views

urlpatterns = [
    # Hududlar
    path('regions/', views.RegionListView.as_view(), name='regions'),
    path('available-years/', views.AvailableYearsView.as_view(), name='available-years'),

    # Dashboard (filtrlash bilan)
    path('dashboard/', views.DashboardView.as_view(), name='dashboard'),

    # Viloyatlarni solishtirish
    path('compare/', views.CompareRegionsView.as_view(), name='compare'),

    # Yillik CRUD
    path('annual/', views.LaborMarketStatListView.as_view(), name='annual-list'),
    path('annual/<int:pk>/', views.LaborMarketStatDetailView.as_view(), name='annual-detail'),

    # Choraklik
    path('quarterly/', views.QuarterlyStatListView.as_view(), name='quarterly-list'),

    # Yangilash
    path('update/', views.UpdateStatisticsView.as_view(), name='update-stats'),
    path('update-logs/', views.DataUpdateLogView.as_view(), name='update-logs'),

    # Export (filter bilan)
    path('export/excel/', views.ExportExcelView.as_view(), name='export-excel'),
    path('export/pdf/', views.ExportPdfView.as_view(), name='export-pdf'),
]
