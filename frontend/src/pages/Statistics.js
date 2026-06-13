import React, { useState, useRef } from 'react';
import ExportButtons from '../components/export/ExportButtons';
import { useAnnualStats, useQuarterlyStats } from '../hooks/useStatistics';
import { fmt, QUARTER_LABELS } from '../utils/formatters';

export default function Statistics() {
  const [tab, setTab] = useState('annual');
  const [yearFrom, setYearFrom] = useState('');
  const [yearTo, setYearTo] = useState('');
  const tableRef = useRef(null);

  const { data: annual, loading: aLoading } = useAnnualStats(
    yearFrom || yearTo ? { year_from: yearFrom || undefined, year_to: yearTo || undefined } : {}
  );
  const { data: quarterly, loading: qLoading } = useQuarterlyStats();

  return (
    <div style={styles.page}>
      <div style={styles.topRow}>
        <div>
          <h1 style={styles.pageTitle}>Statistika ma'lumotlari</h1>
          <p style={styles.pageSub}>Mehnat bozori ko'rsatkichlari · stat.uz</p>
        </div>
        <ExportButtons targetRef={tableRef} />
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        {[
          { key: 'annual', label: '📅 Yillik statistika' },
          { key: 'quarterly', label: '🗓 Choraklik statistika' },
        ].map((t) => (
          <button
            key={t.key} onClick={() => setTab(t.key)}
            style={{ ...styles.tab, ...(tab === t.key ? styles.tabActive : {}) }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Filters (only for annual) */}
      {tab === 'annual' && (
        <div style={styles.filters}>
          <span style={styles.filterLabel}>Yil oralig'i:</span>
          <input
            type="number" placeholder="2015" value={yearFrom}
            onChange={(e) => setYearFrom(e.target.value)}
            style={styles.filterInput}
          />
          <span style={{ color: '#888' }}>—</span>
          <input
            type="number" placeholder="2024" value={yearTo}
            onChange={(e) => setYearTo(e.target.value)}
            style={styles.filterInput}
          />
        </div>
      )}

      {/* Tables */}
      <div ref={tableRef}>
        {tab === 'annual' && (
          <div style={styles.tableWrap}>
            {aLoading ? (
              <LoadingRow />
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr style={styles.thead}>
                    <Th>Yil</Th>
                    <Th>Ishsizlar soni (ming kishi)</Th>
                    <Th>Bandlik darajasi (%)</Th>
                    <Th>Mehnat resurslari (ming kishi)</Th>
                    <Th>O'rtacha ish haqi (so'm)</Th>
                    <Th>Yangilangan</Th>
                  </tr>
                </thead>
                <tbody>
                  {annual.length === 0 && (
                    <tr><td colSpan={6} style={styles.empty}>Ma'lumot topilmadi</td></tr>
                  )}
                  {annual.map((row, i) => (
                    <tr key={row.id} style={i % 2 === 0 ? styles.rowEven : styles.rowOdd}>
                      <Td><strong>{row.year}</strong></Td>
                      <Td>{fmt.number(row.unemployment_count)}</Td>
                      <Td>{fmt.percent(row.employment_rate)}</Td>
                      <Td>{fmt.number(row.labor_resources)}</Td>
                      <Td>
                        {row.avg_monthly_salary_annual
                          ? fmt.currency(row.avg_monthly_salary_annual)
                          : <span style={styles.noData}>mavjud emas</span>}
                      </Td>
                      <Td style={{ color: '#aaa', fontSize: 11 }}>{fmt.shortDate(row.last_updated)}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'quarterly' && (
          <div style={styles.tableWrap}>
            {qLoading ? (
              <LoadingRow />
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr style={styles.thead}>
                    <Th>Yil</Th>
                    <Th>Chorak</Th>
                    <Th>O'rtacha oylik ish haqi (so'm)</Th>
                    <Th>Yangilangan</Th>
                  </tr>
                </thead>
                <tbody>
                  {quarterly.length === 0 && (
                    <tr><td colSpan={4} style={styles.empty}>Ma'lumot topilmadi</td></tr>
                  )}
                  {quarterly.map((row, i) => (
                    <tr key={row.id} style={i % 2 === 0 ? styles.rowEven : styles.rowOdd}>
                      <Td><strong>{row.year}</strong></Td>
                      <Td>{QUARTER_LABELS[row.quarter]}</Td>
                      <Td>{fmt.currency(row.avg_monthly_salary)}</Td>
                      <Td style={{ color: '#aaa', fontSize: 11 }}>{fmt.shortDate(row.last_updated)}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Th({ children }) {
  return <th style={styles.th}>{children}</th>;
}
function Td({ children, style }) {
  return <td style={{ ...styles.td, ...style }}>{children}</td>;
}
function LoadingRow() {
  return <div style={styles.loading}>⏳ Yuklanmoqda...</div>;
}

const styles = {
  page: {
    maxWidth: 1300,
    margin: '0 auto',
    padding: '32px 24px',
    backgroundColor: '#f8fafc', // Yengil kulrang fon
    minHeight: '100vh',
    fontFamily: '"Inter", sans-serif'
  },
  topRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 32,
    paddingBottom: 24,
    borderBottom: '1px solid #e2e8f0',
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: 800,
    color: '#0f172a',
    margin: 0,
    letterSpacing: '-0.02em'
  },
  pageSub: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 6
  },
  tabs: {
    display: 'flex',
    gap: 8,
    marginBottom: 24,
    backgroundColor: '#f1f5f9',
    padding: '4px',
    borderRadius: '10px',
    width: 'fit-content'
  },
  tab: {
    padding: '10px 20px',
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 600,
    color: '#64748b',
    borderRadius: '8px',
    transition: 'all 0.2s',
  },
  tabActive: {
    color: '#2563eb',
    backgroundColor: '#ffffff',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
  },
  filters: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
    backgroundColor: '#ffffff',
    padding: '12px 16px',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    width: 'fit-content'
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: 600,
    color: '#475569'
  },
  filterInput: {
    width: 100,
    padding: '8px 12px',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: 13,
    outline: 'none',
    transition: 'border-color 0.2s',
    '&:focus': { borderColor: '#2563eb' }
  },
  tableWrap: {
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 14
  },
  thead: {
    background: '#f8fafc', // To'q ko'kdan och kulrangga o'zgardi
    borderBottom: '2px solid #e2e8f0'
  },
  th: {
    padding: '16px',
    color: '#475569',
    fontWeight: 700,
    textAlign: 'left',
    fontSize: 12,
    letterSpacing: '0.03em',
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '16px',
    color: '#1e293b',
    borderBottom: '1px solid #f1f5f9',
    verticalAlign: 'middle'
  },
  rowEven: { background: '#fff' },
  rowOdd: { background: '#fcfcfd' }, // Juda sezilarsiz farq
  empty: { padding: 48, textAlign: 'center', color: '#94a3b8', fontSize: 15 },
  loading: { padding: 60, textAlign: 'center', color: '#64748b', fontSize: 15 },
};