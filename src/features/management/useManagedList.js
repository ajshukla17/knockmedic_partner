import { useCallback, useEffect, useRef, useState } from 'react';

const msg = (e) => e?.response?.data?.message || 'Something went wrong. Please try again.';

/**
 * List hook for the management pages.
 * @param fetchFn ({filter,page}) => Promise<{ [listKey]:[], pagination }>
 * @param listKey  'appointments' | 'bookings'
 */
export function useManagedList(fetchFn, listKey, initialFilter = 'upcoming') {
  const [filter, setFilter] = useState(initialFilter);
  const [items, setItems] = useState(null); // null => loading
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const reqId = useRef(0);

  // Reload page 1 whenever the filter changes.
  useEffect(() => {
    const id = ++reqId.current;
    setItems(null);
    setError(null);
    setPage(1);
    fetchFn({ filter, page: 1 })
      .then((d) => {
        if (id !== reqId.current) return;
        setItems(d[listKey] || []);
        setPagination(d.pagination || null);
      })
      .catch((e) => id === reqId.current && setError(msg(e)));
  }, [filter, fetchFn, listKey]);

  const loadMore = useCallback(async () => {
    if (!pagination?.hasNextPage || loadingMore) return;
    setLoadingMore(true);
    try {
      const next = page + 1;
      const d = await fetchFn({ filter, page: next });
      setItems((prev) => [...(prev || []), ...(d[listKey] || [])]);
      setPagination(d.pagination || null);
      setPage(next);
    } catch (e) {
      setError(msg(e));
    } finally {
      setLoadingMore(false);
    }
  }, [pagination, loadingMore, page, fetchFn, filter, listKey]);

  // Reload the current filter from page 1 (after an action mutates a row).
  const refresh = useCallback(async () => {
    const id = ++reqId.current;
    try {
      const d = await fetchFn({ filter, page: 1 });
      if (id !== reqId.current) return;
      setItems(d[listKey] || []);
      setPagination(d.pagination || null);
      setPage(1);
    } catch (e) {
      setError(msg(e));
    }
  }, [fetchFn, filter, listKey]);

  return {
    filter, setFilter, items, pagination, error,
    loading: items === null && !error,
    loadMore, loadingMore, refresh,
  };
}
