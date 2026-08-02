import { formatINR } from './money';

export default function VaultCard({ available = 0, pending = 0, total = 0, ledger = [] }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-500">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="6" width="22" height="12" rx="2" /><circle cx="12" cy="12" r="2" /><path d="M6 12h.01M18 12h.01" />
            </svg>
          </div>
          <h2 className="text-sm font-semibold text-navy">Earnings Vault</h2>
        </div>
        
      </div>

      <p className="mt-4 text-3xl font-bold tracking-[0.012em] text-navy">{formatINR(total)}</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-primary-lighter p-3">
          <p className="text-xs font-medium text-text-tertiary">Available</p>
          <p className="mt-0.5 text-lg font-semibold text-primary">{formatINR(available)}</p>
        </div>
        <div className="rounded-xl bg-amber-50 p-3">
          <p className="text-xs font-medium text-text-tertiary">Pending</p>
          <p className="mt-0.5 text-lg font-semibold text-amber-500">{formatINR(pending)}</p>
        </div>
      </div>

      <div className="mt-5">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-tertiary">
          Recent transactions
        </p>
        {ledger.length === 0 ? (
          <p className="rounded-lg bg-surface-secondary px-3 py-6 text-center text-sm text-text-tertiary">
            No transactions yet
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {ledger.slice(0, 5).map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 transition hover:bg-primary-lighter/30 -mx-1 px-1 rounded-lg">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-navy">{t.description}</p>
                  <p className="text-xs text-text-tertiary">
                    {t.status === 'available' ? 'Settled' : 'Processing'}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-semibold text-primary">
                  +{formatINR(t.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
