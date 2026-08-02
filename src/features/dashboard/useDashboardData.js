import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Polling data hook for a dashboard.
 * @param fetcher (range) => Promise<data>  — stable module function
 * @param initialRange  7 | 30 | 90
 * @param intervalMs    poll cadence (live updating)
 */
export function useDashboardData(fetcher, initialRange = 30, intervalMs = 45000) {
  const [range, setRange] = useState(initialRange);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const rangeRef = useRef(range);
  rangeRef.current = range;

  const load = useCallback(async () => {
    try {
      const d = await fetcher(rangeRef.current);
      setData(d);
      setError(null);
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not load dashboard data.');
    }
  }, [fetcher]);

  // Refetch on first mount and whenever the range changes.
  useEffect(() => {
    load();
  }, [range, load]);

  // Live updating — poll on an interval.
  useEffect(() => {
    const id = setInterval(load, intervalMs);
    return () => clearInterval(id);
  }, [load, intervalMs]);

  return { data, loading: data === null && !error, error, range, setRange, reload: load };
}
