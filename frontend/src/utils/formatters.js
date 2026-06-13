export const fmt = {
  number: (v, decimals = 1) =>
    v == null ? '—' : Number(v).toLocaleString('uz-UZ', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),

  currency: (v) =>
    v == null ? '—' : Number(v).toLocaleString('uz-UZ', { minimumFractionDigits: 0 }) + ' so\'m',

  percent: (v) =>
    v == null ? '—' : Number(v).toFixed(1) + '%',

  date: (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('uz-UZ', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  },

  shortDate: (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('uz-UZ');
  },
};

export const QUARTER_LABELS = {
  1: 'I chorak', 2: 'II chorak', 3: 'III chorak', 4: 'IV chorak',
};
