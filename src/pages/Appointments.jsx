import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDoctorAppointments, updateAppointmentStatus } from '../lib/doctorApi';
import { ROUTES } from '../lib/routing';
import DashboardShell from '../features/dashboard/DashboardShell';
import SkeletonCard from '../features/dashboard/SkeletonCard';
import FilterTabs from '../features/management/FilterTabs';
import StatusBadge from '../features/management/StatusBadge';
import ActionButton from '../features/management/ActionButton';
import PrescriptionModal from '../features/clinical/PrescriptionModal';
import ReferralModal from '../features/clinical/ReferralModal';
import { useManagedList } from '../features/management/useManagedList';
import { APPT_STATUS, APPT_ACTIONS, fmtDateTime, videoJoinWindow } from '../features/management/status';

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
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'today', label: 'Today' },
  { value: 'past', label: 'Past' },
  { value: 'all', label: 'All' },
];
const DESTRUCTIVE = new Set(['cancel', 'no-show']);

export default function Appointments() {
  const navigate = useNavigate();
  const { filter, setFilter, items, error, loading, loadMore, loadingMore, pagination, refresh } =
    useManagedList(getDoctorAppointments, 'appointments', 'upcoming');

  const [busyId, setBusyId] = useState(null);
  const [rowError, setRowError] = useState('');
  const [selected, setSelected] = useState(null);
  const [rxAppt, setRxAppt] = useState(null); // appointment being prescribed for
  const [referAppt, setReferAppt] = useState(null); // appointment being referred out

  const joinVideo = (appt) =>
    navigate(`${ROUTES.VIDEO_CONSULT}/${appt._id}`, { state: { appointment: appt } });

  const canPrescribe = (appt) => ['confirmed', 'booked', 'completed'].includes(appt.status);

  const runAction = async (appt, action) => {
    if (DESTRUCTIVE.has(action) && !window.confirm(`Mark this appointment as ${action}?`)) return;
    setBusyId(appt._id);
    setRowError('');
    try {
      await updateAppointmentStatus(appt._id, action);
      setSelected(null);
      await refresh();
    } catch (e) {
      setRowError(e?.response?.data?.message || 'Could not update the appointment.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardShell title="Appointments" subtitle="Manage your patient queue" nav={NAV}>
      <FilterTabs tabs={TABS} value={filter} onChange={setFilter} />

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">{error}</div>
      )}
      {rowError && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">{rowError}</div>
      )}

      {loading ? (
        <div className="space-y-3">
          <SkeletonCard className="h-20" /><SkeletonCard className="h-20" /><SkeletonCard className="h-20" />
        </div>
      ) : items.length === 0 ? (
        <div className="card flex flex-col items-center justify-center px-4 py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-lighter text-primary">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 2v4" /><path d="M16 2v4" /><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M3 10h18" />
            </svg>
          </div>
          <p className="text-sm font-medium text-navy">No {filter === 'all' ? '' : filter} appointments</p>
          <p className="mt-0.5 text-xs text-text-tertiary">
            {filter === 'all' ? 'No appointments to show yet.' : `No ${filter} appointments to show.`}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((a) => {
            const emergency = a.consultationMode === 'emergency';
            const actions = APPT_ACTIONS[a.status] || [];
            return (
              <li
                key={a._id}
                className={`card card-hoverable p-4 ${emergency ? 'ring-1 ring-red-200' : ''}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <button type="button" onClick={() => setSelected(a)} className="flex items-center gap-3 min-w-0 text-left">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                      emergency ? 'bg-red-50 text-red-600' : 'bg-primary-lighter text-primary'
                    }`}>
                      {a.patient?.name?.charAt(0) || 'P'}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-medium text-navy">{a.patient?.name || 'Patient'}</p>
                        {emergency && <span className="rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-semibold text-white">EMERGENCY</span>}
                      </div>
                      <p className="text-sm text-text-tertiary">{fmtDateTime(a.scheduledAt, a.startTime)}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <TypePill mode={a.consultationMode} />
                        <ReferredByTag name={a.referredByDoctorName} />
                      </div>
                      {a.triage?.severity && (
                        <p className="mt-0.5 text-xs text-amber-600">Triage: {a.triage.severity}</p>
                      )}
                    </div>
                  </button>
                  <div className="flex items-center gap-2">
                    <StatusBadge map={APPT_STATUS} status={a.status} />
                  </div>
                </div>

                {(actions.length > 0 || a.consultationMode === 'video' || canPrescribe(a)) && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                    {a.consultationMode === 'video' && <JoinVideoButton appt={a} onJoin={joinVideo} />}
                    {canPrescribe(a) && (
                      <button type="button" onClick={() => setRxAppt(a)}
                        className="inline-flex items-center gap-1.5 rounded-pill border border-[#e1e9f0] px-4 py-2 text-sm font-medium text-obsidian transition hover:border-slate">
                        <RxIcon /> Write Prescription
                      </button>
                    )}
                    {actions.map(([action, label, tone]) => (
                      <ActionButton key={action} tone={tone} disabled={busyId === a._id} onClick={() => runAction(a, action)}>
                        {busyId === a._id ? '…' : label}
                      </ActionButton>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {pagination?.hasNextPage && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={loadingMore}
            className="rounded-xl border border-border px-5 py-2.5 text-sm font-medium text-text-secondary transition hover:bg-surface-secondary hover:text-navy disabled:opacity-50"
          >
            {loadingMore ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-0 backdrop-blur-sm sm:items-center sm:p-4 animate-fade-in" onClick={() => setSelected(null)}>
          <div className="w-full max-w-lg rounded-t-2xl bg-white p-6 shadow-xl ring-1 ring-border sm:rounded-2xl animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-lighter text-sm font-semibold text-primary">
                  {selected.patient?.name?.charAt(0) || 'P'}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-navy">{selected.patient?.name || 'Patient'}</h3>
                  <p className="text-sm text-text-tertiary">{fmtDateTime(selected.scheduledAt, selected.startTime)}</p>
                </div>
              </div>
              <StatusBadge map={APPT_STATUS} status={selected.status} />
            </div>
            <div className="mb-3 flex flex-wrap items-center gap-1.5">
              <TypePill mode={selected.consultationMode} />
              <ReferredByTag name={selected.referredByDoctorName} />
            </div>
            <dl className="space-y-3 rounded-xl bg-surface-secondary p-4 text-sm">
              <Detail label="Patient" value={[selected.patient?.age && `${selected.patient.age}y`, selected.patient?.gender].filter(Boolean).join(' · ')} />
              <Detail label="Phone" value={selected.patient?.phone} />
              <Detail label="Fee" value={selected.fee != null ? `₹${selected.fee}` : null} />
              <Detail label="Reason" value={selected.reason} />
              {selected.triage?.summary && <Detail label="Triage" value={selected.triage.summary} />}
            </dl>

            {(selected.consultationMode === 'video' || canPrescribe(selected)) && (
              <div className="mt-5 flex flex-wrap gap-2">
                {selected.consultationMode === 'video' && <JoinVideoButton appt={selected} onJoin={joinVideo} />}
                {canPrescribe(selected) && (
                  <button type="button" onClick={() => setRxAppt(selected)}
                    className="inline-flex items-center gap-1.5 rounded-pill border border-[#e1e9f0] px-4 py-2 text-sm font-medium text-obsidian transition hover:border-slate">
                    <RxIcon /> Write Prescription
                  </button>
                )}
                {canPrescribe(selected) && (
                  <button type="button" onClick={() => setReferAppt(selected)}
                    className="inline-flex items-center gap-1.5 rounded-pill border border-[#e1e9f0] px-4 py-2 text-sm font-medium text-obsidian transition hover:border-slate">
                    <ReferIcon /> Refer Patient
                  </button>
                )}
              </div>
            )}

            {(APPT_ACTIONS[selected.status] || []).length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {(APPT_ACTIONS[selected.status] || []).map(([action, label, tone]) => (
                  <ActionButton key={action} tone={tone} disabled={busyId === selected._id} onClick={() => runAction(selected, action)}>
                    {label}
                  </ActionButton>
                ))}
              </div>
            )}
            <button type="button" onClick={() => setSelected(null)} className="mt-4 w-full rounded-xl border border-border py-2.5 text-sm font-medium text-text-secondary transition hover:bg-surface-secondary hover:text-navy">
              Close
            </button>
          </div>
        </div>
      )}

      {rxAppt && <PrescriptionModal appointment={rxAppt} onClose={() => setRxAppt(null)} />}
      {referAppt && <ReferralModal appointment={referAppt} onClose={() => setReferAppt(null)} />}
    </DashboardShell>
  );
}

// "Referred by Dr. X" tag — shown when this patient reached the doctor via a referral.
function ReferredByTag({ name }) {
  if (!name) return null;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-pill bg-sky-tint/40 px-3 py-1 text-xs font-medium text-obsidian">
      <span className="text-surgical-blue">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6M22 11h-6" />
        </svg>
      </span>
      Referred by {name.startsWith('Dr') ? name : `Dr. ${name}`}
    </span>
  );
}

function ReferIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6M22 11h-6" />
    </svg>
  );
}

function Detail({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-text-tertiary">{label}</dt>
      <dd className="text-right font-medium text-navy">{value}</dd>
    </div>
  );
}

// Consultation-type pill (100px radius): Video Consult / Clinic Visit / Emergency,
// each with a Surgical-Blue icon so the type reads at a glance.
function TypePill({ mode }) {
  const meta = {
    video:     { label: 'Video Consult', icon: <CameraIcon /> },
    clinic:    { label: 'Clinic Visit',  icon: <BuildingIcon /> },
    emergency: { label: 'Emergency',     icon: <BoltIcon /> },
  }[mode] || { label: mode || 'Consult', icon: <BuildingIcon /> };
  return (
    <span className="inline-flex items-center gap-1.5 rounded-pill bg-sky-tint/40 px-3 py-1 text-xs font-medium text-obsidian">
      <span className="text-surgical-blue">{meta.icon}</span>{meta.label}
    </span>
  );
}

// Join Video Call — filled Obsidian pill, enabled only within the join window;
// otherwise Slate/disabled with a tooltip explaining when it activates.
function JoinVideoButton({ appt, onJoin }) {
  const win = videoJoinWindow(appt);
  if (win.open) {
    return (
      <button type="button" onClick={() => onJoin(appt)}
        className="inline-flex items-center gap-1.5 rounded-pill px-4 py-2 text-sm font-semibold text-white shadow-md transition hover:opacity-90"
        style={{ backgroundColor: '#091135' }}>
        <CameraIcon /> Join Video Call
      </button>
    );
  }
  return (
    <button type="button" disabled title={win.label}
      className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-pill bg-slate/20 px-4 py-2 text-sm font-semibold text-slate">
      <CameraIcon /> Join Video Call
      <span className="ml-1 text-xs font-normal">· {win.label}</span>
    </button>
  );
}

function CameraIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m23 7-7 5 7 5V7z" /><rect x="1" y="5" width="15" height="14" rx="2" />
    </svg>
  );
}
function BuildingIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21h18M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M9 7h1m-1 4h1m4-4h1m-1 4h1M10 21v-4h4v4" />
    </svg>
  );
}
function BoltIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
    </svg>
  );
}
function RxIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M9 13h6M9 17h6" />
    </svg>
  );
}
