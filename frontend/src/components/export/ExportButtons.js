import React, { useState } from 'react';
import statisticsService from '../../services/statisticsService';

export default function ExportButtons({ targetRef, exportParams = {} }) {
  const [exporting, setExporting] = useState(null);

  const exportExcel = async () => {
    setExporting('excel');
    try { await statisticsService.exportExcel(exportParams); }
    catch (e) { alert('Excel xatoligi: ' + (e.message || '')); }
    finally { setExporting(null); }
  };

  const exportPdf = async () => {
    setExporting('pdf');
    try { await statisticsService.exportPdf(exportParams); }
    catch (e) { alert('PDF xatoligi: ' + (e.message || '')); }
    finally { setExporting(null); }
  };

  const exportImage = async () => {
  const html2canvas = window.html2canvas;
  if (!html2canvas) { alert('html2canvas yuklanmadi.'); return; }
  setExporting('img');
  try {
    // Butun sahifani olish uchun body ni capture qilamiz
    const canvas = await html2canvas(document.body, {
      scale: 2,
      backgroundColor: '#f5f0e8',
      useCORS: true,
      allowTaint: true,
      scrollX: 0,
      scrollY: -window.scrollY,   // ← scroll pozitsiyasini hisobga olish
      windowWidth: document.documentElement.scrollWidth,
      windowHeight: document.documentElement.scrollHeight,
    });
    const a = document.createElement('a');
    a.download = `mehnat_bozori_${dateStr()}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  } catch (e) {
    alert('Rasm xatoligi: ' + e.message);
  } finally {
    setExporting(null);
  }
  };

  return (
    <div style={s.bar}>
      <span style={s.label}>📥 Yuklab olish:</span>
      <Btn color="#c8401a" icon="📄" text="PDF"
           loading={exporting === 'pdf'} onClick={exportPdf} />
      <Btn color="#1a7a4a" icon="📊" text="Excel"
           loading={exporting === 'excel'} onClick={exportExcel} />
      <Btn color="#1a6bc8" icon="🖼" text="Rasm"
           loading={exporting === 'img'} onClick={exportImage} />
    </div>
  );
}

function Btn({ color, icon, text, loading, onClick }) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      style={{
        display: 'flex', alignItems: 'center', gap: 5,
        padding: '7px 14px', border: `1.5px solid ${color}`,
        borderRadius: 4, background: 'transparent',
        cursor: loading ? 'not-allowed' : 'pointer',
        fontSize: 12, fontWeight: 600, color,
        opacity: loading ? 0.6 : 1,
        fontFamily: 'inherit', transition: 'all 0.15s',
      }}
    >
      {loading ? '⏳' : icon} {text}
    </button>
  );
}

const dateStr = () => new Date().toISOString().slice(0, 10);

const s = {
  bar: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  label: { fontSize: 11, color: '#888', fontFamily: 'monospace',
           letterSpacing: '0.1em', textTransform: 'uppercase', marginRight: 4 },
};
