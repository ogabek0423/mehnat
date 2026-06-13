import React, { useState, useEffect } from 'react';
import statisticsService from '../../services/statisticsService';
import { fmt } from '../../utils/formatters';

const INDICATORS = [
  { value: 'unemployment_count', label: 'Ishsizlar soni (ming kishi)' },
  { value: 'employment_rate', label: 'Bandlik darajasi (%)' },
  { value: 'labor_resources', label: 'Mehnat resurslari (ming kishi)' },
  { value: 'avg_monthly_salary_annual', label: "O'rtacha ish haqi (so'm)" },
];

export default function ComparePanel({ regions, years }) {
  const [selected, setSelected] = useState(['1700', '1706', '1726']);
  const [year, setYear] = useState(years[years.length - 1] || '');
  const [indicator, setIndicator] = useState('unemployment_count');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!year || selected.length === 0) return;
    setLoading(true);
    statisticsService.compareRegions({
      region_codes: selected.join(','),
      year,
      indicator,
    }).then(res => {
      setData(res.data.data?.results || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [selected, year, indicator]);

  const toggleRegion = (code) => {
    setSelected(prev =>
      prev.includes(code)
        ? prev.filter(c => c !== code)
        : [...prev, code]
    );
  };

  const maxVal = Math.max(...data.map(d => parseFloat(d.value) || 0), 1);
  const indLabel = INDICATORS.find(i => i.value === indicator)?.label || '';

  return (
    <div style={s.wrap}>
      <div style={s.header}>
        <span style={s.title}>⚖️ Viloyatlarni solishtirish</span>
      </div>

      {/* Controls */}
      <div style={s.controls}>
        <div style={s.field}>
          <label style={s.label}>Ko'rsatkich</label>
          <select style={s.select} value={indicator}
            onChange={e => setIndicator(e.target.value)}>
            {INDICATORS.map(i => <option key={i.value} value={i.value}>{i.label}</option>)}
          </select>
        </div>
        <div style={s.field}>
          <label style={s.label}>Yil</label>
          <select style={s.select} value={year}
            onChange={e => setYear(e.target.value)}>
            {[...years].reverse().map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* Region toggle chips */}
      <div style={s.chips}>
        {regions.map(r => (
          <button
            key={r.code}
            onClick={() => toggleRegion(r.code)}
            style={{
              ...s.chip,
              ...(selected.includes(r.code) ? s.chipActive : {}),
            }}
          >
            {r.name_uz}
          </button>
        ))}
      </div>

      {/* Bar chart */}
      <div style={s.chartArea}>
        {loading ? (
          <div style={s.loading}>⏳ Yuklanmoqda...</div>
        ) : data.length === 0 ? (
          <div style={s.loading}>Ma'lumot yo'q</div>
        ) : (
          data
            .filter(d => d.value !== null)
            .sort((a, b) => (parseFloat(b.value) || 0) - (parseFloat(a.value) || 0))
            .map((d, i) => {
              const pct = ((parseFloat(d.value) || 0) / maxVal) * 100;
              const colors = ['#c8401a', '#1a6bc8', '#1a7a4a', '#b8860b', '#7b2d8b',
                              '#e67e22', '#2980b9', '#27ae60', '#8e44ad', '#e74c3c'];
              const color = colors[i % colors.length];
              return (
                <div key={d.region_code} style={s.barRow}>
                  <div style={s.barLabel}>{d.region_name}</div>
                  <div style={s.barTrack}>
                    <div style={{
                      ...s.barFill,
                      width: `${pct}%`,
                      background: color,
                    }} />
                  </div>
                  <div style={{ ...s.barVal, color }}>
                    {indicator === 'employment_rate'
                      ? fmt.percent(d.value)
                      : indicator === 'avg_monthly_salary_annual'
                      ? fmt.currency(d.value)
                      : fmt.number(d.value)}
                  </div>
                </div>
              );
            })
        )}
      </div>
      <div style={s.indLabel}>{indLabel} · {year}-yil</div>
    </div>
  );
}

const s = {
  wrap: {
    background: '#fff', border: '1px solid #e8e0d4',
    borderRadius: 8, padding: '16px 20px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
  },
  header: { marginBottom: 12 },
  title: { fontSize: 13, fontWeight: 700, color: '#0d1b2a' },
  controls: { display: 'flex', gap: 12, marginBottom: 12, flexWrap: 'wrap' },
  field: { display: 'flex', flexDirection: 'column', gap: 4 },
  label: { fontSize: 10, color: '#888', fontFamily: 'monospace',
           textTransform: 'uppercase', letterSpacing: '0.1em' },
  select: { padding: '6px 10px', border: '1px solid #d0c8bc',
            borderRadius: 5, fontSize: 12, background: '#faf8f4',
            cursor: 'pointer', fontFamily: 'inherit' },
  chips: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 },
  chip: {
    padding: '4px 10px', border: '1px solid #d0c8bc',
    borderRadius: 20, background: '#faf8f4', cursor: 'pointer',
    fontSize: 11, color: '#888', transition: 'all 0.15s', fontFamily: 'inherit',
  },
  chipActive: { background: '#0d1b2a', color: '#fff', borderColor: '#0d1b2a' },
  chartArea: { display: 'flex', flexDirection: 'column', gap: 8 },
  loading: { textAlign: 'center', color: '#aaa', fontSize: 13, padding: 24 },
  barRow: { display: 'flex', alignItems: 'center', gap: 10 },
  barLabel: { width: 160, fontSize: 11, color: '#555',
              textAlign: 'right', flexShrink: 0, lineHeight: 1.3 },
  barTrack: { flex: 1, height: 22, background: '#f0ebe0',
              borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4, transition: 'width 0.4s ease' },
  barVal: { width: 110, fontSize: 11, fontWeight: 700,
            fontFamily: 'monospace', flexShrink: 0 },
  indLabel: { fontSize: 10, color: '#aaa', marginTop: 10,
              textAlign: 'right', fontFamily: 'monospace' },
};
