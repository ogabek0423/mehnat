import { useState, useEffect, useCallback } from 'react';
import statisticsService from '../services/statisticsService';

export function useDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const res = await statisticsService.getDashboard();
      setData(res.data.data);
      setError(null);
    } catch (e) {
      setError(e.response?.data?.message || 'Xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);
  return { data, loading, error, refetch: fetch };
}

export function useAnnualStats(params = {}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const res = await statisticsService.getAnnual(params);
      setData(res.data.data || []);
      setError(null);
    } catch (e) {
      setError(e.response?.data?.message || 'Xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => { fetch(); }, [fetch]);
  return { data, loading, error, refetch: fetch };
}

export function useQuarterlyStats(params = {}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const res = await statisticsService.getQuarterly(params);
      setData(res.data.data || []);
    } catch {}
    finally { setLoading(false); }
  }, [JSON.stringify(params)]);

  useEffect(() => { fetch(); }, [fetch]);
  return { data, loading, refetch: fetch };
}

export function useExport() {
  const [exporting, setExporting] = useState(null); // 'excel' | 'pdf' | null

  const exportExcel = async () => {
    setExporting('excel');
    try { await statisticsService.exportExcel(); }
    catch (e) { alert('Excel eksport xatoligi: ' + (e.message || '')); }
    finally { setExporting(null); }
  };

  const exportPdf = async () => {
    setExporting('pdf');
    try { await statisticsService.exportPdf(); }
    catch (e) { alert('PDF eksport xatoligi: ' + (e.message || '')); }
    finally { setExporting(null); }
  };

  return { exportExcel, exportPdf, exporting };
}
