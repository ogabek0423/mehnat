import React from 'react';

const INDICATORS = [
  { value: 'all', label: 'Barcha ko\'rsatkichlar' },
  { value: 'unemployment_count', label: '📉 Ishsizlar soni' },
  { value: 'employment_rate', label: '📊 Bandlik darajasi' },
  { value: 'labor_resources', label: '👥 Mehnat resurslari' },
  { value: 'avg_monthly_salary_annual', label: '💰 O\'rtacha ish haqi' },
];

export default function FilterPanel({ filters, onChange, regions, years }) {
  const set = (key, val) => onChange({ ...filters, [key]: val });

  return (
    <div style={s.panel}>
      <div style={s.title}>🔍 Filtr</div>

      {/* Hudud */}
      <div style={s.group}>
        <label style={s.label}>Hudud</label>
        <select
          style={s.select}
          value={filters.region_code}
          onChange={e => set('region_code', e.target.value)}
        >
          {regions.map(r => (
            <option key={r.code} value={r.code}>
              {r.is_republic ? '🇺🇿 ' : '  '}{r.name_uz}
            </option>
          ))}
        </select>
      </div>

      {/* Davr turi */}
      <div style={s.group}>
        <label style={s.label}>Davr turi</label>
        <div style={s.segmented}>
          {[
            { value: 'annual', label: 'Yillik' },
            { value: 'quarterly', label: 'Choraklik' },
          ].map(opt => (
            <button
              key={opt.value}
              style={{
                ...s.seg,
                ...(filters.period_type === opt.value ? s.segActive : {}),
              }}
              onClick={() => set('period_type', opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ko'rsatkich */}
      {filters.period_type === 'annual' && (
        <div style={s.group}>
          <label style={s.label}>Ko'rsatkich</label>
          <select
            style={s.select}
            value={filters.indicator}
            onChange={e => set('indicator', e.target.value)}
          >
            {INDICATORS.map(i => (
              <option key={i.value} value={i.value}>{i.label}</option>
            ))}
          </select>
        </div>
      )}

      {/* Yil oralig'i */}
      <div style={s.group}>
        <label style={s.label}>Yil oralig'i</label>
        <div style={s.row}>
          <select
            style={{ ...s.select, flex: 1 }}
            value={filters.year_from}
            onChange={e => set('year_from', e.target.value)}
          >
            <option value="">Boshidan</option>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <span style={{ color: '#aaa', fontSize: 12 }}>—</span>
          <select
            style={{ ...s.select, flex: 1 }}
            value={filters.year_to}
            onChange={e => set('year_to', e.target.value)}
          >
            <option value="">Oxirigacha</option>
            {[...years].reverse().map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}

const s = {
  panel: {
    background: '#fff',
    border: '1px solid #e8e0d4',
    borderRadius: 8,
    padding: '16px 18px',
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    minWidth: 220,
  },
  title: {
    fontSize: 12, fontWeight: 700, color: '#0d1b2a',
    letterSpacing: '0.08em', textTransform: 'uppercase',
    fontFamily: 'monospace', marginBottom: 2,
  },
  group: { display: 'flex', flexDirection: 'column', gap: 5 },
  label: {
    fontSize: 10, fontWeight: 600, color: '#888',
    letterSpacing: '0.1em', textTransform: 'uppercase',
    fontFamily: 'monospace',
  },
  select: {
    padding: '7px 10px',
    border: '1px solid #d0c8bc',
    borderRadius: 5,
    fontSize: 12,
    background: '#faf8f4',
    color: '#0d1b2a',
    cursor: 'pointer',
    fontFamily: 'inherit',
    width: '100%',
  },
  segmented: {
    display: 'flex',
    border: '1px solid #d0c8bc',
    borderRadius: 5,
    overflow: 'hidden',
  },
  seg: {
    flex: 1, padding: '7px 0',
    border: 'none', background: '#faf8f4',
    fontSize: 12, cursor: 'pointer',
    fontFamily: 'inherit', color: '#888',
    transition: 'all 0.15s',
  },
  segActive: {
    background: '#0d1b2a', color: '#fff', fontWeight: 700,
  },
  row: { display: 'flex', alignItems: 'center', gap: 6 },
};
