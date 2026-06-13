import React from 'react';

export default function StatCard({ icon, label, value, unit, color = '#1a6bc8', trend }) {
  return (
    <div style={styles.card}>
      <div style={{ ...styles.iconWrap, background: color + '18', color }}>
        {icon}
      </div>
      <div style={styles.body}>
        <div style={styles.label}>{label}</div>
        <div style={styles.valueRow}>
          <span style={{ ...styles.value, color }}>{value}</span>
          {unit && <span style={styles.unit}>{unit}</span>}
        </div>
        {trend && (
          <div style={{
            ...styles.trend,
            color: trend > 0 ? '#1a7a4a' : '#c8401a'
          }}>
            {trend > 0 ? '▲' : '▼'} {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div style={{ ...styles.accent, background: color }} />
    </div>
  );
}

const styles = {
  card: {
    background: '#fff',
    border: '1px solid #e8e0d4',
    borderRadius: 8,
    padding: '20px 20px 20px 20px',
    display: 'flex',
    alignItems: 'flex-start',
    gap: 14,
    position: 'relative',
    overflow: 'hidden',
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    transition: 'box-shadow 0.2s',
  },
  iconWrap: {
    width: 44, height: 44, borderRadius: 10,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 22, flexShrink: 0,
  },
  body: { flex: 1, minWidth: 0 },
  label: {
    fontSize: 11, color: '#888',
    letterSpacing: '0.08em', textTransform: 'uppercase',
    marginBottom: 6, fontFamily: 'monospace',
  },
  valueRow: { display: 'flex', alignItems: 'baseline', gap: 4, flexWrap: 'wrap' },
  value: { fontSize: 26, fontWeight: 700, fontFamily: "'Georgia', serif", lineHeight: 1 },
  unit: { fontSize: 12, color: '#aaa', fontFamily: 'monospace' },
  trend: { fontSize: 11, marginTop: 4, fontWeight: 600 },
  accent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, borderRadius: '8px 0 0 8px' },
};
