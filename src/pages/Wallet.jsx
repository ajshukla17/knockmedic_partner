import { useEffect, useState } from 'react';
import { ROUTES } from '../lib/routing';
import { getWallet, requestWithdrawal } from '../lib/doctorApi';
import DashboardShell from '../features/dashboard/DashboardShell';
import SkeletonCard from '../features/dashboard/SkeletonCard';
import Modal from '../features/ui/Modal';
import { formatINR } from '../features/dashboard/money';

const NAV = [
  { label: 'Dashboard', to: ROUTES.DASHBOARD },
  { label: 'Appointments', to: ROUTES.APPOINTMENTS },
  { label: 'Referrals', to: ROUTES.REFERRALS },
  
  { label: 'Availability', to: ROUTES.AVAILABILITY },
    { label: 'Wallet', to: ROUTES.WALLET },
    { label: 'Profile', to: ROUTES.PROFILE },
    { label: 'Support', to: ROUTES.SUPPORT },
];

const MODE_LABEL = { clinic: 'Clinic', video: 'Video', emergency: 'Emergency' };
const WSTATUS = {
  requested: 'bg-amber-50 text-amber-700',
  processing: 'bg-blue-50 text-blue-700',
  paid: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-slate-100 text-slate-500',
};
const fmtDate = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Wallet() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [amount, setAmount] = useState('');
  const [wErr, setWErr] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try { setData(await getWallet()); setError(''); }
    catch (e) { setError(e?.response?.data?.message || 'Could not load your wallet.'); }
  };
  useEffect(() => { load(); }, []);

  const loading = data === null && !error;
  const available = data?.available ?? 0;

  const submitWithdraw = async () => {
    const amt = Number(amount);
    if (!amt || amt < 1) { setWErr('Enter a valid amount.'); return; }
    if (amt > available) { setWErr(`Amount exceeds available balance (${formatINR(available)}).`); return; }
    setWErr('');
    setSubmitting(true);
    try {
      await requestWithdrawal(amt);
      setShowWithdraw(false);
      setAmount('');
      await load();
    } catch (e) {
      setWErr(e?.response?.data?.message || 'Withdrawal failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell title="Wallet" subtitle="Your earnings, balance and withdrawals" nav={NAV}>
      {error && <div className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">{error}</div>}

      {/* Balance cards */}
      <section className="mb-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {loading ? (
          <><SkeletonCard className="h-40" /><SkeletonCard className="h-40" /><SkeletonCard className="h-40" /></>
        ) : (
          <>
            <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary-hover to-navy-soft p-6 text-white lg:col-span-2">
              <p className="text-sm font-medium text-white/70">Available balance</p>
              <p className="mt-1 text-4xl font-bold tracking-[0.012em]">{formatINR(available)}</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => { setShowWithdraw(true); setWErr(''); setAmount(''); }}
                  disabled={available < 1}
                  className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-primary shadow-sm transition hover:bg-white/90 disabled:opacity-50"
                >
                  Withdraw
                </button>
                {data.withdrawn > 0 && (
                  <span className="text-sm text-white/70">Withdrawn to date: {formatINR(data.withdrawn)}</span>
                )}
              </div>
            </div>
            <div className="grid grid-rows-2 gap-4">
              <div className="rounded-2xl bg-white p-5 ring-1 ring-border">
                <p className="text-xs font-medium uppercase tracking-wide text-text-tertiary">Total earnings</p>
                <p className="mt-1 text-2xl font-bold text-navy">{formatINR(data.totalEarnings)}</p>
              </div>
              <div className="rounded-2xl bg-white p-5 ring-1 ring-border">
                <p className="text-xs font-medium uppercase tracking-wide text-text-tertiary">Pending (in progress)</p>
                <p className="mt-1 text-2xl font-bold text-amber-500">{formatINR(data.pending)}</p>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Who paid — transactions */}
      <div className="mb-8">
        <div className="mb-4 flex items-center gap-2">
          <div className="h-5 w-1 rounded-full bg-primary" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-text-tertiary">Payments received</h2>
        </div>
        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-border">
          {loading ? (
            <div className="space-y-2 p-4"><SkeletonCard className="h-10" /><SkeletonCard className="h-10" /><SkeletonCard className="h-10" /></div>
          ) : data.transactions.length === 0 ? (
            <p className="px-4 py-12 text-center text-sm text-text-tertiary">No payments yet. Completed, paid consultations will appear here.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-text-tertiary">
                    <th className="px-5 py-3 font-medium">Paid by</th>
                    <th className="px-5 py-3 font-medium">Mode</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.transactions.map((t) => (
                    <tr key={t.id} className="hover:bg-surface-secondary">
                      <td className="px-5 py-3 font-medium text-navy">{t.payer}</td>
                      <td className="px-5 py-3 text-text-secondary">{MODE_LABEL[t.mode] || t.mode}</td>
                      <td className="px-5 py-3 text-text-secondary">{fmtDate(t.date)}</td>
                      <td className="px-5 py-3">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${t.status === 'completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'}`}>
                          {t.status === 'completed' ? 'Settled' : 'Processing'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right font-semibold text-navy">{formatINR(t.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Withdrawals */}
      {!loading && data.withdrawals.length > 0 && (
        <div>
          <div className="mb-4 flex items-center gap-2">
            <div className="h-5 w-1 rounded-full bg-primary" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-text-tertiary">Withdrawals</h2>
          </div>
          <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-border">
            <ul className="divide-y divide-border">
              {data.withdrawals.map((w) => (
                <li key={w.id} className="flex items-center justify-between gap-4 px-5 py-3">
                  <div>
                    <p className="font-semibold text-navy">{formatINR(w.amount)}</p>
                    <p className="text-xs text-text-tertiary">{fmtDate(w.createdAt)}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${WSTATUS[w.status] || WSTATUS.requested}`}>{w.status}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {showWithdraw && (
        <Modal title="Withdraw funds" onClose={() => setShowWithdraw(false)} maxWidth="max-w-md">
          <p className="mb-4 text-sm text-text-tertiary">
            Available to withdraw: <span className="font-semibold text-navy">{formatINR(available)}</span>
          </p>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-navy">Amount (₹)</span>
            <input
              type="number" min="1" max={available}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm text-navy outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Enter amount"
            />
          </label>
          <div className="mt-2 flex gap-2">
            {[0.25, 0.5, 1].map((p) => (
              <button key={p} type="button" onClick={() => setAmount(String(Math.floor(available * p)))}
                className="rounded-lg border border-border px-2.5 py-1 text-xs text-text-secondary hover:bg-surface-secondary">
                {p === 1 ? 'Max' : `${p * 100}%`}
              </button>
            ))}
          </div>
          {wErr && <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">{wErr}</div>}
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => setShowWithdraw(false)} className="rounded-xl px-4 py-2.5 font-medium text-text-secondary hover:bg-surface-secondary">Cancel</button>
            <button type="button" onClick={submitWithdraw} disabled={submitting}
              className="rounded-xl bg-primary px-6 py-2.5 font-medium text-white shadow-sm transition hover:bg-primary-hover disabled:opacity-60">
              {submitting ? 'Requesting…' : 'Request withdrawal'}
            </button>
          </div>
          <p className="mt-3 text-center text-xs text-text-tertiary">Withdrawals are processed to your registered bank account.</p>
        </Modal>
      )}
    </DashboardShell>
  );
}
