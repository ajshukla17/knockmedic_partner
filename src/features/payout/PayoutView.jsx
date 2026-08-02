import { useCallback, useEffect, useState } from 'react';
import DashboardShell from '../dashboard/DashboardShell';
import SkeletonCard from '../dashboard/SkeletonCard';
import BalanceSummary from './BalanceSummary';
import BankAccountCard from './BankAccountCard';
import WithdrawalStatusList from './WithdrawalStatusList';
import WithdrawalRequestModal from './WithdrawalRequestModal';
import LedgerList from './LedgerList';

const SectionHeader = ({ children }) => (
  <div className="mb-4 flex items-center gap-2">
    <div className="h-5 w-1 rounded-full bg-primary" />
    <h2 className="text-sm font-semibold uppercase tracking-wider text-text-tertiary">{children}</h2>
  </div>
);

/**
 * Shared vault/wallet page. `api` binds it to the doctor or lab endpoints:
 * { getSummary, getLedger(page), getWithdrawals, updateBank, requestWithdrawal }.
 */
export default function PayoutView({ api, title, subtitle, nav }) {
  const [summary, setSummary] = useState(null);
  const [withdrawals, setWithdrawals] = useState(null);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);

  const loadSummary = useCallback(async () => {
    try { setSummary(await api.getSummary()); setError(''); }
    catch (e) { setError(e?.response?.data?.message || 'Could not load your balance.'); }
  }, [api]);
  const loadWithdrawals = useCallback(async () => {
    try { const d = await api.getWithdrawals(); setWithdrawals(d.withdrawals || []); }
    catch { setWithdrawals([]); }
  }, [api]);

  useEffect(() => { loadSummary(); loadWithdrawals(); }, [loadSummary, loadWithdrawals]);

  const onSaveBank = async (payload) => { await api.updateBank(payload); await loadSummary(); };
  const onRequest = async ({ amount, idempotencyKey }) => {
    await api.requestWithdrawal({ amount, idempotencyKey });
    await Promise.all([loadSummary(), loadWithdrawals()]);
  };

  const getLedger = useCallback((page) => api.getLedger(page), [api]);

  return (
    <DashboardShell title={title} subtitle={subtitle} nav={nav}>
      {error && <div className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">{error}</div>}

      {!summary ? (
        <div className="mb-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <SkeletonCard className="h-40 lg:col-span-2" /><SkeletonCard className="h-40" />
        </div>
      ) : (
        <BalanceSummary data={summary} onWithdraw={() => setShowModal(true)} canWithdraw={summary.bank?.hasBank} />
      )}

      <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <SectionHeader>Bank account</SectionHeader>
          {summary ? <BankAccountCard bank={summary.bank} onSave={onSaveBank} /> : <SkeletonCard className="h-40" />}
        </div>
        <div>
          <SectionHeader>Withdrawal requests</SectionHeader>
          <WithdrawalStatusList withdrawals={withdrawals || []} loading={withdrawals === null} />
        </div>
      </div>

      <SectionHeader>Full ledger</SectionHeader>
      <LedgerList fetchLedger={getLedger} />

      {showModal && summary && (
        <WithdrawalRequestModal
          available={summary.available}
          bank={summary.bank}
          onClose={() => setShowModal(false)}
          onSubmit={onRequest}
        />
      )}
    </DashboardShell>
  );
}
