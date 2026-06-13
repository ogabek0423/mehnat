import React, { useEffect, useRef } from 'react';
import {
  Chart, LineElement, LineController, PointElement,
  LinearScale, CategoryScale, Tooltip, Legend, Filler,
} from 'chart.js';

Chart.register(LineElement, LineController, PointElement, LinearScale, CategoryScale, Tooltip, Legend, Filler);

export default function LineChart({ labels, datasets, title, height = 650 }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    if (chartRef.current) chartRef.current.destroy();

    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false }, // Hover effektini yaxshilaydi
        plugins: {
          legend: {
            position: 'top',
            align: 'end', // O'ng tomonga tekislash
            labels: {
              font: { size: 13, weight: '500', family: "'Inter', sans-serif" },
              padding: 20,
              usePointStyle: true,
              boxWidth: 8
            },
          },
          tooltip: {
            backgroundColor: '#1e293b', // Deep Indigo fon
            titleFont: { size: 14, weight: 'bold' },
            bodyFont: { size: 13 },
            padding: 12,
            cornerRadius: 8,
            displayColors: true,
          },
        },
        scales: {
          x: {
            grid: { display: false }, // X o'qidagi vertikal chiziqlarni olib tashlaymiz (tozaroq ko'rinadi)
            ticks: { font: { size: 12 }, color: '#64748b', padding: 10 },
          },
          y: {
            border: { dash: [4, 4] }, // Yon chiziqlarni uzuq-uzuq qilish
            grid: { color: '#f1f5f9' },
            ticks: { font: { size: 12 }, color: '#64748b', padding: 10 },
          },
        },
        elements: {
          line: {
            tension: 0.4, // Chiziqlarni yanada silliq (smooth) qiladi
            borderWidth: 3
          },
          point: {
            radius: 0, // Oddiy holatda nuqtalarni yashirish
            hoverRadius: 6, // Sichqoncha borganda ko'rinishi
            backgroundColor: '#fff',
            borderWidth: 3
          }
        },
      },
    });

    return () => { if (chartRef.current) chartRef.current.destroy(); };
  }, [labels, datasets]);

  return (
    <div style={styles.wrap}>
      {title && <div style={styles.title}>{title}</div>}
      <div style={{ height, position: 'relative' }}>
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}

const styles = {
  wrap: {
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: 16,
    padding: '24px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05)',
    transition: 'transform 0.2s ease',
  },
  title: {
    fontSize: 16,
    fontWeight: 700,
    color: '#0f172a',
    marginBottom: 20,
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
};