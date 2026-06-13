from rest_framework import serializers
from .models import Region, LaborMarketStat, QuarterlyStat, DataUpdateLog


class RegionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Region
        fields = ('id', 'code', 'name_uz', 'name_ru', 'name_en', 'is_republic')


class LaborMarketStatSerializer(serializers.ModelSerializer):
    region_name = serializers.CharField(source='region.name_uz', read_only=True)
    region_code = serializers.CharField(source='region.code', read_only=True)

    class Meta:
        model = LaborMarketStat
        fields = '__all__'
        read_only_fields = ('last_updated', 'created_at')


class QuarterlyStatSerializer(serializers.ModelSerializer):
    region_name = serializers.CharField(source='region.name_uz', read_only=True)
    region_code = serializers.CharField(source='region.code', read_only=True)
    quarter_label = serializers.CharField(source='get_quarter_display', read_only=True)

    class Meta:
        model = QuarterlyStat
        fields = '__all__'
        read_only_fields = ('last_updated', 'created_at')


class DataUpdateLogSerializer(serializers.ModelSerializer):
    updated_by_name = serializers.CharField(source='updated_by.full_name', read_only=True)

    class Meta:
        model = DataUpdateLog
        fields = ('id', 'status', 'updated_by_name', 'records_updated', 'message', 'created_at')
