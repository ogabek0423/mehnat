import React, { useEffect, useRef } from 'react';
import {
  Chart, BarElement, BarController, LinearScale, CategoryScale, Tooltip, Legend,
} from 'chart.js';

Chart.register(BarElement, BarController, LinearScale, CategoryScale, Tooltip, Legend);

export default function BarChart({ labels, datasets, title, height = 260 }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    if (chartRef.current) chartRef.current.destroy();

    chartRef.current = new Chart(canvasRef.current, {
      type: 'bar',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { font: { size: 11 }, padding: 16, usePointStyle: true },
          },
          tooltip: {
            backgroundColor: '#0d1b2a',
            titleColor: '#f5f0e8',
            bodyColor: '#ccc',
            borderColor: '#1a6bc8',
            borderWidth: 1,
            padding: 10,
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 11 }, color: '#888' } },
          y: { grid: { color: '#f0ebe0' }, ticks: { font: { size: 11 }, color: '#888' } },
        },
        borderRadius: 4,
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
    background: '#fff',
    border: '1px solid #e8e0d4',
    borderRadius: 8,
    padding: '16px 20px 12px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
  },
  title: { fontSize: 13, fontWeight: 600, color: '#0d1b2a', marginBottom: 12 },
};