import api from '../api/api';

const statisticsService = {
  getRegions: () => api.get('/statistics/regions/'),

  getAvailableYears: (regionCode = '1700') =>
    api.get('/statistics/available-years/', { params: { region_code: regionCode } }),

  getDashboard: (params = {}) =>
    api.get('/statistics/dashboard/', { params }),

  compareRegions: (params = {}) =>
    api.get('/statistics/compare/', { params }),

  getAnnual: (params = {}) =>
    api.get('/statistics/annual/', { params }),

  getQuarterly: (params = {}) =>
    api.get('/statistics/quarterly/', { params }),

  updateFromStatUz: () => api.post('/statistics/update/'),
  updateAnnual: (id, data) => api.patch(`/statistics/annual/${id}/`, data),
  deleteAnnual: (id) => api.delete(`/statistics/annual/${id}/`),

  getUpdateLogs: () => api.get('/statistics/update-logs/'),

  exportExcel: async (params = {}) => {
    const res = await api.get('/statistics/export/excel/', { params, responseType: 'blob' });
    blobDownload(res.data, filename(res, 'mehnat_bozori.xlsx'));
  },

  exportPdf: async (params = {}) => {
    const res = await api.get('/statistics/export/pdf/', { params, responseType: 'blob' });
    blobDownload(res.data, filename(res, 'mehnat_bozori.pdf'));
  },
};

function blobDownload(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click();
  a.remove(); URL.revokeObjectURL(url);
}

function filename(res, fallback) {
  const cd = res.headers['content-disposition'] || '';
  const m = cd.match(/filename="?([^";\n]+)"?/);
  return m ? m[1] : fallback;
}

export default statisticsService;
