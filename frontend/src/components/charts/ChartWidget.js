// src/components/charts/ChartWidget.js

import React, { useEffect, useRef } from 'react';
import {
  Chart,
  LineElement, LineController,
  BarElement, BarController,
  ArcElement, DoughnutController, PieController,
  PointElement, LinearScale, CategoryScale,
  Tooltip, Legend, Title, Filler,
} from 'chart.js';

Chart.register(
  LineElement, LineController,
  BarElement, BarController,
  ArcElement, DoughnutController, PieController,
  PointElement, LinearScale, CategoryScale,
  Tooltip, Legend, Title, Filler
);

const PALETTE = [
  '#c8401a', '#1a6bc8', '#1a7a4a', '#b8860b',
  '#7b2d8b', '#e67e22', '#2980b9', '#27ae60',
  '#e74c3c', '#16a085', '#8e44ad', '#f39c12',
];

// ── Donut / Pie uchun — har dataset alohida kichik grafik ──────────────
function RoundChart({ type, labels, dataset }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null; }

    const label = Array.isArray(dataset.label)
      ? dataset.label.join(', ')
      : String(dataset.label || '');

    const bgColors = (dataset.data || []).map((_, i) => PALETTE[i % PALETTE.length]);

    chartRef.current = new Chart(canvasRef.current, {
      type,
      data: {
        labels: labels.map(String),
        datasets: [{
          data: (dataset.data || []).map(v => Number(v) || 0),
          backgroundColor: bgColors,
          borderColor: '#fff',
          borderWidth: 2,
          hoverOffset: 12,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: type === 'doughnut' ? '70%' : '0%',
        animation: { duration: 400 },
        plugins: {
          title: {
            display: true,
            text: label,
            font: { size: 15, family: 'monospace', weight: 'bold' },
            color: '#0d1b2a',
            padding: { bottom: 8 },
          },
          legend: {
            display: false, // Har birida legend ko'p joy oladi — o'chiramiz
          },
          tooltip: {
            backgroundColor: '#0d1b2a',
            titleColor: '#f5f0e8',
            bodyColor: '#ccc',
            borderColor: '#c8401a',
            borderWidth: 1,
            padding: 10,
            callbacks: {
              title: (items) => String(labels[items[0]?.dataIndex] ?? ''),
              label: (ctx) => {
                const val = Number(ctx.parsed);
                const total = ctx.dataset.data
                  .reduce((s, v) => s + (Number(v) || 0), 0);
                const pct = total ? ((val / total) * 100).toFixed(1) : '0.0';
                return `  ${val.toLocaleString('uz-UZ')}  (${pct}%)`;
              },
            },
          },
        },
      },
    });

    return () => {
      if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null; }
    };
  }, [type, labels, dataset]);

  return <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />;
}

// ── Line / Bar uchun — barcha datasetlar bitta grafikda ────────────────
function FlatChart({ type, labels, datasets }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null; }

    const normalizedDatasets = datasets.map((ds, di) => {
      const color = ds.borderColor || PALETTE[di % PALETTE.length];
      const label = Array.isArray(ds.label)
        ? ds.label.join(', ')
        : String(ds.label || '');

      if (type === 'bar') {
        return {
          ...ds, label,
          backgroundColor: color + 'aa',
          borderColor: color,
          borderWidth: 1.5,
          borderRadius: 5,
          borderSkipped: false,
        };
      }

      // line
      return {
        ...ds, label,
        borderColor: color,
        backgroundColor: color + '22',
        borderWidth: 2,
        fill: ds.fill ?? false,
        tension: 0.35,
        pointRadius: 4,
        pointHoverRadius: 7,
        pointBackgroundColor: color,
      };
    });

    chartRef.current = new Chart(canvasRef.current, {
      type,
      data: { labels: labels.map(String), datasets: normalizedDatasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 400, easing: 'easeInOutQuart' },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              font: { size: 16 },
              padding: 16,
              usePointStyle: true,
            },
          },
          tooltip: {
            backgroundColor: '#0d1b2a',
            titleColor: '#f5f0e8',
            bodyColor: '#ccc',
            borderColor: '#c8401a',
            borderWidth: 1,
            padding: 10,
            callbacks: {
              label: (ctx) =>
                `  ${ctx.dataset.label}: ${Number(ctx.parsed.y).toLocaleString('uz-UZ')}`,
            },
          },
        },
        scales: {
          x: {
            grid: { color: '#f0ebe0' },
            ticks: { font: { size: 16 }, color: '#888', maxRotation: 45 },
          },
          y: {
            grid: { color: '#f0ebe0' },
            ticks: {
              font: { size: 15 }, color: '#888',
              callback: (v) => Number(v).toLocaleString('uz-UZ'),
            },
            beginAtZero: false,
          },
        },
      },
    });

    return () => {
      if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null; }
    };
  }, [type, labels, datasets]);

  return <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />;
}

// ── Asosiy komponent ───────────────────────────────────────────────────
export default function ChartWidget({
  type = 'line',
  labels = [],
  datasets = [],
  title,
  height = 280,
}) {
  const isRound = type === 'doughnut' || type === 'pie';

  // Umumiy yil legend (faqat round uchun, pastda bitta umumiy legend)
  const yearColors = labels.map((_, i) => PALETTE[i % PALETTE.length]);

  return (
    <div style={styles.wrap}>
      {title && <div style={styles.title}>{title}</div>}

      {isRound ? (
        <>
          {/* Har dataset uchun alohida kichik doira */}
          <div style={styles.roundGrid}>
            {datasets.map((ds, i) => (
              <div key={i} style={styles.roundCell}>
                <RoundChart type={type} labels={labels} dataset={ds} />
              </div>
            ))}
          </div>

          {/* Umumiy yil legendi — pastda bitta */}
          <div style={styles.legendRow}>
            {labels.map((lbl, i) => (
              <div key={i} style={styles.legendItem}>
                <div style={{ ...styles.legendDot, background: yearColors[i] }} />
                <span style={styles.legendText}>{lbl}</span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div style={{ height, position: 'relative' }}>
          <FlatChart type={type} labels={labels} datasets={datasets} />
        </div>
      )}
    </div>
  );
}

const styles = {
  wrap: {
    background: '#fff',
    border: '1px solid #e8e0d4',
    borderRadius: 8,
    padding: '16px 20px 14px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
  },
  font: {
    size: 14,
    family: '"Cambria", sans-serif',
    weight: '500',
  },
  title: {
    fontSize: 16, fontWeight: 700, color: '#0d1b2a',
    marginBottom: 14, fontFamily: 'monospace', letterSpacing: '0.04em',
  },
  roundGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2,1fr)',
    gap: 20,
  },
  roundCell: {
    height: 340,
    position: 'relative',
  },
  legendRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px 14px',
    marginTop: 16,
    paddingTop: 12,
    borderTop: '1px solid #f0ebe0',
    justifyContent: 'center',
  },
  legendItem: {
    display: 'flex', alignItems: 'center', gap: 5,
  },
  legendDot: {
    fontSize: 15 ,width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
  },
  legendText: {
    fontSize: 15, color: '#666', fontFamily: 'monospace',
  },
};