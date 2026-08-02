import { useEffect, useState } from 'react';
import { formatINR } from '../dashboard/money';

const fmt = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function LedgerList({ fetchLedger }) {
  const [items, setItems] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    let active = true;
    fetchLedger(1).then((d) => { if (active) { setItems(d.ledger || []); setPagination(d.pagination || null); setPage(1); } })
      .catch(() => active && setItems([]));
    return () => { active = false; };
  }, [fetchLedger]);

  const more = async () => {
    if (!pagination?.hasNextPage || loadingMore) return;
    setLoadingMore(true);
    try {
      const d = await fetchLedger(page + 1);
      setItems((p) => [...(p || []), ...(d.ledger || [])]);
      setPagination(d.pagination || null);
      setPage(page + 1);
    } finally { setLoadingMore(false); }
  };

  if (items === null) return <div className="space-y-2"><div className="h-12 animate-pulse rounded-xl bg-white ring-1 ring-border" /><div className="h-12 animate-pulse rounded-xl bg-white ring-1 ring-border" /></div>;
  if (!items.length) return <p className="rounded-2xl bg-white px-4 py-10 text-center text-sm text-text-tertiary ring-1 ring-border">No transactions yet.</p>;

  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-border">
      <ul className="divide-y divide-border">
        {items.map((e) => (
          <li key={e.id} className="flex items-center justify-between gap-4 px-5 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-navy">{e.description}</p>
              <p className="text-xs text-text-tertiary">{fmt(e.date)} · {e.status}</p>
            </div>
            <span className={`shrink-0 text-sm font-semibold ${e.type === 'credit' ? 'text-emerald-600' : 'text-navy'}`}>
              {e.type === 'credit' ? '+' : '−'}{formatINR(e.amount)}
            </span>
          </li>
        ))}
      </ul>
      {pagination?.hasNextPage && (
        <div className="border-t border-border p-3 text-center">
          <button type="button" onClick={more} disabled={loadingMore}
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface-secondary disabled:opacity-50">
            {loadingMore ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}
    </div>
  );
}
