import { formatINR } from '../dashboard/money';

const STATUS = {
  requested: { label: 'Requested', cls: 'bg-amber-50 text-amber-700' },
  processing: { label: 'Processing', cls: 'bg-blue-50 text-blue-700' },
  credited: { label: 'Credited', cls: 'bg-emerald-50 text-emerald-700' },
  failed: { label: 'Failed', cls: 'bg-red-50 text-red-600' },
  rejected: { label: 'Rejected', cls: 'bg-slate-100 text-slate-500' },
};
const fmt = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function WithdrawalStatusList({ withdrawals, loading }) {
  if (loading) return <div className="space-y-2"><div className="h-14 animate-pulse rounded-xl bg-white ring-1 ring-border" /><div className="h-14 animate-pulse rounded-xl bg-white ring-1 ring-border" /></div>;
  if (!withdrawals.length) return <p className="rounded-2xl bg-white px-4 py-10 text-center text-sm text-text-tertiary ring-1 ring-border">No withdrawal requests yet.</p>;
  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-border">
      <ul className="divide-y divide-border">
        {withdrawals.map((w) => {
          const s = STATUS[w.status] || STATUS.requested;
          return (
            <li key={w.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <div>
                <p className="font-semibold text-navy">{formatINR(w.amount)}</p>
                <p className="text-xs text-text-tertiary">
                  {fmt(w.createdAt)}{w.bank?.accountNumberMasked ? ` · ${w.bank.accountNumberMasked}` : ''}
                  {w.failureReason ? ` · ${w.failureReason}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {w.status === 'credited' && w.invoiceUrl && (
                  <a href={w.invoiceUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-primary hover:bg-primary-lighter">Invoice</a>
                )}
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${s.cls}`}>{s.label}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
