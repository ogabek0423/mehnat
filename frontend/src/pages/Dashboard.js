import React, { useState, useEffect, useRef } from 'react';
import StatCard from '../components/StatCard';
import LineChart from '../components/charts/LineChart';
import BarChart from '../components/charts/BarChart';
import FilterPanel from '../components/filters/FilterPanel';
import ComparePanel from '../components/filters/ComparePanel';
import ExportButtons from '../components/export/ExportButtons';
import statisticsService from '../services/statisticsService';
import { fmt } from '../utils/formatters';
import ChartWidget from '../components/charts/ChartWidget';

const INDICATOR_META = {
  unemployment_count:       { label: 'Ishsizlar soni', unit: 'ming kishi', icon: '📉', color: '#c8401a' },
  employment_rate:          { label: 'Bandlik darajasi', unit: '%', icon: '📊', color: '#1a6bc8' },
  labor_resources:          { label: 'Mehnat resurslari', unit: 'ming kishi', icon: '👥', color: '#1a7a4a' },
  avg_monthly_salary_annual:{ label: "O'rtacha ish haqi (yillik)", unit: "so'm", icon: '💰', color: '#b8860b' },
  avg_monthly_salary:       { label: "O'rtacha ish haqi (choraklik)", unit: "so'm", icon: '🗓', color: '#7b2d8b' },
};

const DEFAULT_FILTERS = {
  region_code: '1700',
  period_type: 'annual',
  indicator: 'all',
  year_from: '',
  year_to: '',
};

export default function Dashboard() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [dashData, setDashData] = useState(null);
  const [regions, setRegions] = useState([]);
  const [years, setYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('chart'); // 'chart' | 'compare'
  const exportRef = useRef(null);
  const [chartType, setChartType] = useState('line');

  // Hududlar va yillarni yuklash
  useEffect(() => {
    statisticsService.getRegions().then(r => setRegions(r.data.data || []));
  }, []);

  useEffect(() => {
    statisticsService.getAvailableYears(filters.region_code)
      .then(r => setYears(r.data.data || []));
  }, [filters.region_code]);

  // Dashboard ma'lumotlarini yuklash
  useEffect(() => {
    setLoading(true);
    const params = {
      region_code: filters.region_code,
      period_type: filters.period_type,
      indicator: filters.indicator,
    };
    if (filters.year_from) params.year_from = filters.year_from;
    if (filters.year_to) params.year_to = filters.year_to;

    statisticsService.getDashboard(params)
      .then(r => setDashData(r.data.data))
      .catch(() => setDashData(null))
      .finally(() => setLoading(false));
  }, [filters]);

  const chartData = dashData?.chart_data || [];
  const kpi = dashData?.kpi || {};
  const region = dashData?.region;

  // Grafik dataset larini tuzish
  const buildDatasets = () => {
    if (filters.period_type === 'quarterly') {
      return {
        labels: chartData.map(d => d.period),
        datasets: [{
          label: "O'rtacha ish haqi (so'm)",
          data: chartData.map(d => parseFloat(d.avg_monthly_salary) || null),
          borderColor: '#7b2d8b', backgroundColor: '#7b2d8b18', fill: true,
        }],
      };
    }

    const activeIndicators = filters.indicator === 'all'
      ? Object.keys(INDICATOR_META).filter(k => k !== 'avg_monthly_salary')
      : [filters.indicator];

    const labels = chartData.map(d => d.year);
    const datasets = activeIndicators
      .filter(ind => chartData.some(d => d[ind] != null))
      .map(ind => {
        const m = INDICATOR_META[ind];
        return {
          label: m.label,
          data: chartData.map(d => parseFloat(d[ind]) || null),
          borderColor: m.color,
          backgroundColor: m.color + '22',
          fill: false,
          yAxisID: ind === 'avg_monthly_salary_annual' ? 'y1' : 'y',
        };
      });

    return { labels, datasets };
  };

  const { labels, datasets } = buildDatasets();

  // Export params
  const exportParams = {
    region_code: filters.region_code || undefined,
    year_from: filters.year_from || undefined,
    year_to: filters.year_to || undefined,
  };

  return (
    <div style={s.page}>
      {/* Header */}
      <div style={s.topRow}>
        <div>
          <h1 style={s.title}>
            {region ? region.name_uz : "O'zbekiston Respublikasi"}
          </h1>
          <p style={s.sub}>
            Mehnat bozori statistikasi ·{' '}
            {filters.period_type === 'annual' ? 'Yillik' : 'Choraklik'}
            {filters.year_from && ` · ${filters.year_from}`}
            {filters.year_to && ` — ${filters.year_to}`}
            {kpi.last_updated && (
              <span style={{ color: '#aaa' }}> · {fmt.date(kpi.last_updated)}</span>
            )}
          </p>
        </div>
        <ExportButtons targetRef={exportRef} exportParams={exportParams} />
      </div>

      <div style={s.layout}>
        {/* Chap: Filter panel */}
        <div style={s.sidebar}>
          <FilterPanel
            filters={filters}
            onChange={setFilters}
            regions={regions}
            years={years}
          />

          {/* Reset */}
          <button
            onClick={() => setFilters(DEFAULT_FILTERS)}
            style={s.resetBtn}
          >
            ↺ Filterni tiklash
          </button>
        </div>

        {/* O'ng: asosiy kontent */}
        <div style={s.content}>
          {/* KPI kartalar */}
          {filters.period_type === 'annual' && (
            <div style={s.kpiGrid} ref={exportRef}>
              {filters.indicator === 'all'
                ? Object.entries(INDICATOR_META)
                    .filter(([k]) => k !== 'avg_monthly_salary')
                    .map(([key, meta]) => (
                      <StatCard
                        key={key}
                        icon={meta.icon}
                        label={meta.label}
                        color={meta.color}
                        value={loading ? '...' : (
                          key === 'employment_rate' ? fmt.percent(kpi[key])
                          : key === 'avg_monthly_salary_annual' ? fmt.currency(kpi[key])
                          : fmt.number(kpi[key])
                        )}
                        unit={key === 'employment_rate' || key === 'avg_monthly_salary_annual' ? '' : meta.unit}
                      />
                    ))
                : (() => {
                    const meta = INDICATOR_META[filters.indicator];
                    if (!meta) return null;
                    return (
                      <StatCard
                        icon={meta.icon} label={meta.label} color={meta.color}
                        value={loading ? '...' : (
                          filters.indicator === 'employment_rate' ? fmt.percent(kpi[filters.indicator])
                          : filters.indicator === 'avg_monthly_salary_annual' ? fmt.currency(kpi[filters.indicator])
                          : fmt.number(kpi[filters.indicator])
                        )}
                        unit={meta.unit}
                      />
                    );
                  })()
              }
              {kpi.year && (
                <StatCard icon="📅" label="Ma'lumotlar yili" color="#555"
                          value={kpi.year} />
              )}
            </div>
          )}

          {filters.period_type === 'quarterly' && kpi.avg_monthly_salary && (
            <div style={s.kpiGrid}>
              <StatCard icon="🗓" label={`${kpi.year || ''} · ${kpi.quarter ? `Q${kpi.quarter}` : ''}`}
                        color="#7b2d8b" value={fmt.currency(kpi.avg_monthly_salary)} />
            </div>
          )}

          {/* Tab: Grafik | Solishtirish */}
          <div style={s.tabs}>
            {[
              { key: 'chart', label: '📈 Grafik' },
              { key: 'compare', label: '⚖️ Viloyatlarni solishtirish' },
            ].map(t => (
              <button key={t.key}
                style={{ ...s.tab, ...(activeTab === t.key ? s.tabActive : {}) }}
                onClick={() => setActiveTab(t.key)}>
                {t.label}
              </button>
            ))}
          </div>

          {/* Grafik */}
          {activeTab === 'chart' && (
            <div>
              {/* Grafik turi tanlash */}
              <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
                {[
                  { type: 'line',     label: '📈 Chiziqli' },
                  { type: 'bar',      label: '📊 Ustunli'  },
                  { type: 'doughnut', label: '🍩 Donut'    },
                  { type: 'pie',      label: '🥧 Doira'    },
                ].map(opt => (
                  <button
                    key={opt.type}
                    onClick={() => setChartType(opt.type)}
                    style={{
                      padding: '5px 13px',
                      border: '1.5px solid',
                      borderColor: chartType === opt.type ? '#0d1b2a' : '#d0c8bc',
                      borderRadius: 5,
                      background: chartType === opt.type ? '#0d1b2a' : 'transparent',
                      color: chartType === opt.type ? '#fff' : '#888',
                      fontSize: 11, cursor: 'pointer',
                      fontFamily: 'inherit', fontWeight: 600,
                      transition: 'all 0.15s',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Grafik */}
              {loading ? (
                <div style={s.loading}>⏳ Yuklanmoqda...</div>
              ) : chartData.length === 0 ? (
                <div style={s.empty}>
                  Ma'lumot topilmadi. Avval admin paneldan yangilang.
                </div>
              ) : (filters.indicator === 'all' && filters.period_type === 'annual'
                  && !['doughnut', 'pie'].includes(chartType)) ? (
                // "Barcha ko'rsatkichlar" — har biri alohida grafik
                <div style={s.chartsGrid}>
                  {datasets.map((ds, i) => (
                    <ChartWidget
                      key={i}
                      type={chartType}
                      title={ds.label}
                      labels={labels}
                      datasets={[{
                        ...ds,
                        // Bar uchun rang to'ldirish
                        backgroundColor: ds.borderColor + '99',
                      }]}
                      height={480}
                    />
                  ))}
                </div>
              ) : (
                // Bitta grafik
                <ChartWidget
                  type={chartType}
                  title={
                    filters.period_type === 'quarterly'
                      ? "Choraklik o'rtacha ish haqi"
                      : (INDICATOR_META[filters.indicator]?.label || "Ko'rsatkich dinamikasi")
                  }
                  labels={labels}
                  datasets={datasets.map(ds => ({
                    ...ds,
                    backgroundColor: ['doughnut', 'pie'].includes(chartType)
                      // Donut/pie uchun har bir nuqtaga rang
                      ? labels.map((_, i) => {
                          const palette = [
                            '#c8401a','#1a6bc8','#1a7a4a','#b8860b',
                            '#7b2d8b','#e67e22','#2980b9','#27ae60',
                          ];
                          return palette[i % palette.length];
                        })
                      : ds.borderColor + '55',
                  }))}
                  height={340}
                />
              )}
            </div>
          )}
          {/* Solishtirish */}
          {activeTab === 'compare' && (
            <ComparePanel regions={regions} years={years} />
          )}
        </div>
      </div>
    </div>
  );
}
const s = {
  page: {
    maxWidth: '1480px',
    margin: '0 auto',
    padding: '40px 32px',
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
    fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
    color: '#0f172a',
  },

  topRow: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '24px',
    marginBottom: '40px',
    paddingBottom: '28px',
    borderBottom: '1px solid #e2e8f0',
  },

  title: {
    fontSize: '32px',
    fontWeight: '800',
    letterSpacing: '-0.025em',
    margin: '0 0 4px 0',
    color: '#0f172a',
  },

  subtitle: {
    fontSize: '14.5px',
    color: '#64748b',
    margin: 0,
    fontWeight: '500',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexWrap: 'wrap',
  },

  lastUpdated: {
    color: '#94a3b8',
    fontSize: '13.5px',
  },

  layout: {
    display: 'flex',
    gap: '28px',
    alignItems: 'flex-start',
  },

  sidebar: {
    width: '292px',
    flexShrink: 0,
    backgroundColor: '#ffffff',
    padding: '24px',
    borderRadius: '16px',
    boxShadow: '0 4px 20px -2px rgba(0, 0, 0, 0.06)',
    border: '1px solid #f1f5f9',
    position: 'sticky',
    top: '24px',
  },

  content: {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '36px',
  },

  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(248px, 1fr))',
    gap: '20px',
  },

  tabs: {
    display: 'flex',
    gap: '6px',
    backgroundColor: '#f8fafc',
    padding: '6px',
    borderRadius: '12px',
    width: 'fit-content',
    boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.04)',
  },

  tab: {
    padding: '10px 24px',
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    fontSize: '14.5px',
    fontWeight: '600',
    color: '#64748b',
    borderRadius: '10px',
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
  },

  tabActive: {
    color: '#1e40af',
    backgroundColor: '#ffffff',
    boxShadow: '0 3px 10px rgba(0, 0, 0, 0.07)',
    fontWeight: '700',
  },

  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '48px',
    backgroundColor: '#ffffff',
    padding: '32px',
    borderRadius: '20px',
    border: '1px solid #f1f5f9',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)',
  },

  loading: {
    padding: '120px 40px',
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: '17px',
    fontWeight: '500',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
  },

  empty: {
    padding: '80px 40px',
    textAlign: 'center',
    color: '#64748b',
    fontSize: '15.5px',
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '16px',
  },

  resetBtn: {
    marginTop: '16px',
    padding: '12px 18px',
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '13.5px',
    color: '#475569',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'all 0.2s',
  },
};