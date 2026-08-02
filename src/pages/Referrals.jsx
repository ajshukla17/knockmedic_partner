import { useEffect, useState, useCallback } from 'react';
import { getSentReferrals, getReceivedReferrals, respondToReferral } from '../lib/doctorApi';
import { ROUTES } from '../lib/routing';
import DashboardShell from '../features/dashboard/DashboardShell';
import SkeletonCard from '../features/dashboard/SkeletonCard';
import FilterTabs from '../features/management/FilterTabs';
import { formatDayIST } from '../lib/datetime';

const NAV = [
  { label: 'Dashboard', to: ROUTES.DASHBOARD },
  { label: 'Appointments', to: ROUTES.APPOINTMENTS },
  { label: 'Referrals', to: ROUTES.REFERRALS },
  { label: 'Support', to: ROUTES.SUPPORT },
  { label: 'Availability', to: ROUTES.AVAILABILITY },
  { label: 'Vault', to: ROUTES.VAULT },
  { label: 'Profile', to: ROUTES.PROFILE },
];

const TABS = [
  { value: 'received', label: 'Received' },
  { value: 'sent', label: 'Sent' },
];

const STATUS = {
  pending:         { label: 'Pending',        cls: 'bg-amber-50 text-amber-700 ring-amber-200' },
  accepted:        { label: 'Accepted',       cls: 'bg-blue-50 text-blue-600 ring-blue-200' },
  declined:        { label: 'Declined',       cls: 'bg-cloud-gray text-slate ring-border' },
  visit_completed: { label: 'Visit completed', cls: 'bg-emerald-50 text-emerald-600 ring-emerald-200' },
  expired:         { label: 'Expired',        cls: 'bg-cloud-gray text-slate ring-border' },
};

function StatusPill({ status }) {
  const s = STATUS[status] || { label: status, cls: 'bg-cloud-gray text-slate ring-border' };
  return <span className={`rounded-pill px-2.5 py-0.5 text-xs font-medium ring-1 ${s.cls}`}>{s.label}</span>;
}

export default function Referrals() {
  const [tab, setTab] = useState('received');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = tab === 'sent' ? await getSentReferrals() : await getReceivedReferrals();
      setItems(data);
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not load referrals.');
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => { load(); }, [load]);

  const respond = async (ref, action) => {
    setBusyId(ref._id);
    try {
      const updated = await respondToReferral(ref._id, action);
      setItems((list) => list.map((r) => (r._id === ref._id ? { ...r, status: updated?.status || (action === 'accept' ? 'accepted' : 'declined') } : r)));
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not update the referral.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardShell title="Referrals" subtitle="Patients you've referred out and referrals sent to you." nav={NAV}>
      <FilterTabs tabs={TABS} value={tab} onChange={setTab} />

      {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">{error}</div>}

      {loading ? (
        <div className="space-y-3"><SkeletonCard className="h-24" /><SkeletonCard className="h-24" /></div>
      ) : items.length === 0 ? (
        <div className="card flex flex-col items-center justify-center px-4 py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-tint/50 text-surgical-blue">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6M22 11h-6" />
            </svg>
          </div>
          <p className="text-sm font-medium text-navy">No {tab} referrals</p>
          <p className="mt-0.5 text-xs text-text-tertiary">
            {tab === 'sent' ? 'Refer a patient from an appointment to see it here.' : 'Referrals sent to you will appear here.'}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((r) => {
            const isReceived = tab === 'received';
            const counterparty = isReceived ? r.fromDoctorName : r.targetName;
            return (
              <li key={r._id} className="card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-medium text-navy">{r.patient?.name || 'Patient'}</p>
                      <StatusPill status={r.status} />
                      {r.flagged && <span className="rounded-pill bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 ring-1 ring-amber-200">Flagged</span>}
                    </div>
                    <p className="mt-0.5 text-sm text-text-tertiary">
                      {isReceived ? 'Referred by ' : 'Referred to '}
                      <span className="font-medium text-text-secondary">{counterparty || '—'}</span>
                      {' · '}{formatDayIST(r.createdAt)}
                    </p>
                    {r.note && <p className="mt-1 text-sm text-text-secondary">{r.note}</p>}
                  </div>

                  {isReceived && r.status === 'pending' && (
                    <div className="flex shrink-0 items-center gap-2">
                      <button type="button" disabled={busyId === r._id} onClick={() => respond(r, 'accept')}
                        className="rounded-pill px-4 py-1.5 text-sm font-semibold text-white shadow-sm transition disabled:opacity-60"
                        style={{ backgroundColor: '#091135' }}>
                        {busyId === r._id ? '…' : 'Accept'}
                      </button>
                      <button type="button" disabled={busyId === r._id} onClick={() => respond(r, 'decline')}
                        className="rounded-pill border border-[#e1e9f0] px-4 py-1.5 text-sm font-medium text-charcoal transition hover:border-slate disabled:opacity-60">
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardShell>
  );
}
