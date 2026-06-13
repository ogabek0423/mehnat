import React, { useState } from 'react';
import statisticsService from '../services/statisticsService';
import { useAnnualStats } from '../hooks/useStatistics';
import { fmt } from '../utils/formatters';

export default function AdminPanel() {
  const { data: annual, refetch } = useAnnualStats();
  const [updating, setUpdating] = useState(false);
  const [msg, setMsg] = useState(null);
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});

  // Stat.uz dan yangilash
  const handleUpdate = async () => {
    setUpdating(true);
    setMsg(null);
    try {
      const res = await statisticsService.updateFromStatUz();
      setMsg({ type: 'success', text: res.data.message });
      refetch();
    } catch (e) {
      setMsg({ type: 'error', text: e.response?.data?.message || 'Xatolik yuz berdi.' });
    } finally {
      setUpdating(false);
    }
  };

  // Tahrirlash boshlash
  const startEdit = (row) => {
    setEditId(row.id);
    setEditForm({
      unemployment_count: row.unemployment_count || '',
      employment_rate: row.employment_rate || '',
      labor_resources: row.labor_resources || '',
      avg_monthly_salary_annual: row.avg_monthly_salary_annual || '',
    });
  };

  // Saqlash
  const saveEdit = async () => {
    try {
      await statisticsService.updateAnnual(editId, editForm);
      setMsg({ type: 'success', text: 'Muvaffaqiyatli saqlandi.' });
      setEditId(null);
      refetch();
    } catch (e) {
      setMsg({ type: 'error', text: 'Saqlashda xatolik.' });
    }
  };

  // O'chirish
  const handleDelete = async (id, year) => {
    if (!window.confirm(`${year}-yil ma'lumotlarini o'chirishni tasdiqlaysizmi?`)) return;
    try {
      await statisticsService.deleteAnnual(id);
      setMsg({ type: 'success', text: `${year}-yil ma'lumotlari o'chirildi.` });
      refetch();
    } catch {
      setMsg({ type: 'error', text: 'O\'chirishda xatolik.' });
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.topRow}>
        <div>
          <h1 style={styles.pageTitle}>Admin Panel</h1>
          <p style={styles.pageSub}>Statistikani boshqarish va yangilash</p>
        </div>
        <button
          onClick={handleUpdate}
          disabled={updating}
          style={styles.updateBtn}
        >
          {updating ? '⏳ Yangilanmoqda...' : '🔄 Stat.uz dan yangilash'}
        </button>
      </div>

      {msg && (
        <div style={{ ...styles.msg, ...(msg.type === 'error' ? styles.msgErr : styles.msgOk) }}>
          {msg.text}
          <button onClick={() => setMsg(null)} style={styles.msgClose}>✕</button>
        </div>
      )}

      {/* Jadval */}
      <div style={styles.tableWrap}>
        <div style={styles.tableHeader}>
          <span style={styles.tableTitle}>📅 Yillik statistika</span>
          <span style={{ fontSize: 12, color: '#888' }}>{annual.length} ta yozuv</span>
        </div>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              {['Yil', 'Ishsizlar (ming)', 'Bandlik (%)', 'Mehnat resurslari (ming)', 'Ish haqi (so\'m)', 'Amallar'].map((h) => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {annual.map((row, i) => (
              <tr key={row.id} style={i % 2 === 0 ? styles.rowEven : styles.rowOdd}>
                {editId === row.id ? (
                  <>
                    <td style={styles.td}><strong>{row.year}</strong></td>
                    {['unemployment_count', 'employment_rate', 'labor_resources', 'avg_monthly_salary_annual'].map((field) => (
                      <td key={field} style={styles.td}>
                        <input
                          type="number" step="0.01"
                          value={editForm[field]}
                          onChange={(e) => setEditForm((p) => ({ ...p, [field]: e.target.value }))}
                          style={styles.editInput}
                        />
                      </td>
                    ))}
                    <td style={styles.td}>
                      <button onClick={saveEdit} style={styles.saveBtn}>✓ Saqlash</button>
                      <button onClick={() => setEditId(null)} style={styles.cancelBtn}>✕</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={styles.td}><strong>{row.year}</strong></td>
                    <td style={styles.td}>{fmt.number(row.unemployment_count)}</td>
                    <td style={styles.td}>{fmt.percent(row.employment_rate)}</td>
                    <td style={styles.td}>{fmt.number(row.labor_resources)}</td>
                    <td style={styles.td}>{fmt.currency(row.avg_monthly_salary_annual)}</td>
                    <td style={styles.td}>
                      <button onClick={() => startEdit(row)} style={styles.editBtn}>✏️ Tahrir</button>
                      <button onClick={() => handleDelete(row.id, row.year)} style={styles.deleteBtn}>🗑</button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  page: { maxWidth: 1300, margin: '0 auto', padding: '28px 24px 60px' },
  topRow: {
    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
    flexWrap: 'wrap', gap: 16, marginBottom: 24,
    paddingBottom: 20, borderBottom: '2px solid #0d1b2a',
  },
  pageTitle: { fontFamily: "'Georgia', serif", fontSize: 30, fontWeight: 700, color: '#0d1b2a', margin: 0 },
  pageSub: { fontSize: 12, color: '#888', marginTop: 5, fontFamily: 'monospace' },
  updateBtn: {
    padding: '11px 22px', background: '#1a7a4a', color: '#fff',
    border: 'none', borderRadius: 6, cursor: 'pointer',
    fontSize: 13, fontWeight: 700, letterSpacing: '0.04em',
  },
  msg: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    borderRadius: 6, padding: '12px 16px', fontSize: 13,
    marginBottom: 20,
  },
  msgOk: { background: '#e8f5ee', border: '1px solid #1a7a4a', color: '#1a7a4a' },
  msgErr: { background: '#fde8e0', border: '1px solid #c8401a', color: '#c8401a' },
  msgClose: {
    background: 'none', border: 'none', cursor: 'pointer',
    fontSize: 14, color: 'inherit', padding: '0 4px',
  },
  tableWrap: {
    background: '#fff', border: '1px solid #e8e0d4', borderRadius: 8,
    overflow: 'auto', boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
  },
  tableHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '14px 18px', borderBottom: '1px solid #e8e0d4',
  },
  tableTitle: { fontSize: 14, fontWeight: 600, color: '#0d1b2a' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
  thead: { background: '#0d1b2a' },
  th: {
    padding: '11px 14px', color: '#f5f0e8', fontWeight: 600,
    textAlign: 'left', fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase',
  },
  td: { padding: '10px 14px', color: '#333', borderBottom: '1px solid #f0ebe0' },
  rowEven: { background: '#fff' },
  rowOdd: { background: '#faf8f4' },
  editInput: {
    width: '100%', padding: '5px 8px', border: '1px solid #1a6bc8',
    borderRadius: 4, fontSize: 12, fontFamily: 'inherit',
  },
  editBtn: {
    padding: '4px 10px', background: '#1a6bc818', border: '1px solid #1a6bc8',
    color: '#1a6bc8', borderRadius: 4, cursor: 'pointer', fontSize: 11,
    marginRight: 4, fontWeight: 600,
  },
  deleteBtn: {
    padding: '4px 8px', background: '#c8401a18', border: '1px solid #c8401a',
    color: '#c8401a', borderRadius: 4, cursor: 'pointer', fontSize: 11,
  },
  saveBtn: {
    padding: '5px 12px', background: '#1a7a4a', color: '#fff',
    border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 11,
    fontWeight: 700, marginRight: 4,
  },
  cancelBtn: {
    padding: '5px 10px', background: '#888', color: '#fff',
    border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 11,
  },
};
