import { formatINR } from '../dashboard/money';

export default function BalanceSummary({ data, onWithdraw, canWithdraw }) {
  return (
    <section className="mb-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary-hover to-navy-soft p-6 text-white lg:col-span-2">
        <p className="text-sm font-medium text-white/70">Available balance</p>
        <p className="mt-1 text-4xl font-bold tracking-[0.012em]">{formatINR(data.available)}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {data.available >= 1 ? (
            <button type="button" onClick={onWithdraw} disabled={!canWithdraw}
              className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-primary shadow-sm transition hover:bg-white/90 disabled:opacity-50">
              Request Withdrawal
            </button>
          ) : (
            <span className="rounded-xl bg-white/10 px-4 py-2 text-sm text-white/80">Nothing to withdraw yet</span>
          )}
          {data.withdrawn > 0 && <span className="text-sm text-white/70">Withdrawn to date: {formatINR(data.withdrawn)}</span>}
        </div>
      </div>
      <div className="grid grid-rows-2 gap-4">
        <div className="rounded-2xl bg-white p-5 ring-1 ring-border">
          <p className="text-xs font-medium uppercase tracking-wide text-text-tertiary">Pending (in progress)</p>
          <p className="mt-1 text-2xl font-bold text-amber-500">{formatINR(data.pending)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 ring-1 ring-border">
          <p className="text-xs font-medium uppercase tracking-wide text-text-tertiary">Total earnings</p>
          <p className="mt-1 text-2xl font-bold text-navy">{formatINR(data.totalEarnings)}</p>
        </div>
      </div>
    </section>
  );
}
