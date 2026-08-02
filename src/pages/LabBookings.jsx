import { useRef, useState } from 'react';
import { getIncomingBookings, updateBookingStatus } from '../lib/labApi';
import { ROUTES } from '../lib/routing';
import DashboardShell from '../features/dashboard/DashboardShell';
import SkeletonCard from '../features/dashboard/SkeletonCard';
import FilterTabs from '../features/management/FilterTabs';
import StatusBadge from '../features/management/StatusBadge';
import ActionButton from '../features/management/ActionButton';
import { useManagedList } from '../features/management/useManagedList';
import { useRealtime } from '../features/management/useRealtime';
import { BOOKING_STATUS, BOOKING_ACTIONS, fmtDateTime } from '../features/management/status';
import { formatINR } from '../features/dashboard/money';

const NAV = [
  { label: 'Dashboard', to: ROUTES.LAB_DASHBOARD },
  { label: 'Bookings', to: ROUTES.LAB_BOOKINGS },
  { label: 'Test Catalog', to: ROUTES.TEST_CATALOG },
  { label: 'Availability', to: ROUTES.LAB_AVAILABILITY },
  { label: 'Wallet', to: ROUTES.WALLET },
  { label: 'Profile', to: ROUTES.LAB_PROFILE },
];
const TABS = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'all', label: 'All' },
];
const TYPE_LABEL = { 'lab-visit': 'Lab visit', 'home-collection': 'Home collection' };

export default function LabBookings() {
  const { filter, setFilter, items, error, loading, loadMore, loadingMore, pagination, refresh } =
    useManagedList(getIncomingBookings, 'bookings', 'upcoming');

  const liveTimer = useRef(null);
  useRealtime('booking:changed', () => {
    clearTimeout(liveTimer.current);
    liveTimer.current = setTimeout(refresh, 400);
  });

  const [busyId, setBusyId] = useState(null);
  const [rowError, setRowError] = useState('');
  const [selected, setSelected] = useState(null);

  const runAction = async (booking, action) => {
    if (action === 'cancel' && !window.confirm('Cancel this booking?')) return;
    setBusyId(booking._id);
    setRowError('');
    try {
      await updateBookingStatus(booking._id, action);
      setSelected(null);
      await refresh();
    } catch (e) {
      setRowError(e?.response?.data?.message || 'Could not update the booking.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardShell title="Bookings" subtitle="Manage incoming test bookings" nav={NAV}>
      <div className="mb-3 flex items-center gap-2 text-xs text-text-tertiary">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        Live updates on
      </div>
      <FilterTabs tabs={TABS} value={filter} onChange={setFilter} />

      {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">{error}</div>}
      {rowError && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">{rowError}</div>}

      {loading ? (
        <div className="space-y-3">
          <SkeletonCard className="h-20" /><SkeletonCard className="h-20" /><SkeletonCard className="h-20" />
        </div>
      ) : items.length === 0 ? (
        <div className="card flex flex-col items-center justify-center px-4 py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-50 text-cyan">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" />
            </svg>
          </div>
          <p className="text-sm font-medium text-navy">No {filter === 'all' ? '' : filter} bookings</p>
          <p className="mt-0.5 text-xs text-text-tertiary">New bookings will appear here automatically.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((b) => {
            const actions = BOOKING_ACTIONS[b.status] || [];
            return (
              <li key={b._id} className="card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <button type="button" onClick={() => setSelected(b)} className="flex items-center gap-3 min-w-0 text-left">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cyan-50 text-sm font-semibold text-cyan">
                      {b.patient?.name?.charAt(0) || 'P'}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-navy">{b.patient?.name || 'Patient'}</p>
                      <p className="text-sm text-text-tertiary">
                        {fmtDateTime(b.scheduledDate, b.scheduledSlot)} · {(b.tests || []).length} test{(b.tests || []).length === 1 ? '' : 's'} · {TYPE_LABEL[b.bookingType] || b.bookingType}
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-primary">{formatINR(b.totalAmount)}</span>
                    <StatusBadge map={BOOKING_STATUS} status={b.status} />
                  </div>
                </div>

                {actions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
                    {actions.map(([action, label, tone]) => (
                      <ActionButton key={action} tone={tone} disabled={busyId === b._id} onClick={() => runAction(b, action)}>
                        {busyId === b._id ? '…' : label}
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
          <button type="button" onClick={loadMore} disabled={loadingMore}
            className="rounded-xl border border-border px-5 py-2.5 text-sm font-medium text-text-secondary transition hover:bg-surface-secondary hover:text-navy disabled:opacity-50">
            {loadingMore ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-0 backdrop-blur-sm sm:items-center sm:p-4 animate-fade-in" onClick={() => setSelected(null)}>
          <div className="w-full max-w-lg rounded-t-2xl bg-white p-6 shadow-xl ring-1 ring-border sm:rounded-2xl animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-50 text-sm font-semibold text-cyan">
                  {selected.patient?.name?.charAt(0) || 'P'}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-navy">{selected.patient?.name || 'Patient'}</h3>
                  <p className="text-sm text-text-tertiary">{fmtDateTime(selected.scheduledDate, selected.scheduledSlot)}</p>
                </div>
              </div>
              <StatusBadge map={BOOKING_STATUS} status={selected.status} />
            </div>

            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-tertiary">Tests</p>
            <ul className="mb-4 divide-y divide-border rounded-xl bg-surface-secondary px-3">
              {(selected.tests || []).map((t, i) => (
                <li key={i} className="flex items-center justify-between py-2 text-sm">
                  <span className="text-navy">{t.name}</span>
                  <span className="font-medium text-text-secondary">{formatINR(t.price)}</span>
                </li>
              ))}
            </ul>

            <dl className="space-y-2 rounded-xl bg-surface-secondary p-4 text-sm">
              <Detail label="Type" value={TYPE_LABEL[selected.bookingType] || selected.bookingType} />
              <Detail label="Patient" value={[selected.patient?.age && `${selected.patient.age}y`, selected.patient?.gender].filter(Boolean).join(' · ')} />
              <Detail label="Phone" value={selected.patient?.phone} />
              {selected.homeCollectionCharge > 0 && <Detail label="Home collection" value={formatINR(selected.homeCollectionCharge)} />}
              <Detail label="Total" value={formatINR(selected.totalAmount)} />
              <LocationRow booking={selected} />
            </dl>

            {(BOOKING_ACTIONS[selected.status] || []).length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {(BOOKING_ACTIONS[selected.status] || []).map(([action, label, tone]) => (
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
    </DashboardShell>
  );
}

// Collection location for a booking. Home-collection bookings carry the patient's
// collectionAddress; walk-ins have no patient location on file, so we show a
// contextual note instead. No lat/lng is stored, so the map link is an
// address-text search (still useful for the collection agent).
function LocationRow({ booking }) {
  const isHome = booking.bookingType === 'home-collection';
  const a = booking.collectionAddress || {};
  const address = [a.line1, a.city, a.state, a.pincode].filter(Boolean).join(', ');

  if (isHome && address) {
    // Precise pin when the patient dropped one; otherwise fall back to an
    // address text search (older bookings before coordinate capture).
    const hasPin = Number.isFinite(a.lat) && Number.isFinite(a.lng);
    const mapsUrl = hasPin
      ? `https://www.google.com/maps?q=${a.lat},${a.lng}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
    return (
      <div className="border-t border-border pt-2.5">
        <dt className="mb-1 flex items-center gap-1.5 text-text-tertiary">
          <PinIcon /> Collection location
        </dt>
        <dd className="font-medium text-navy">{address}</dd>
        <a href={mapsUrl} target="_blank" rel="noopener noreferrer"
          className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-surgical-blue transition hover:underline">
          <MapIcon /> {hasPin ? 'View exact pin' : 'View on map (approx.)'}
        </a>
      </div>
    );
  }

  if (isHome) {
    // Home collection but no address captured — genuinely actionable gap for the lab.
    return (
      <div className="flex justify-between gap-4">
        <dt className="text-text-tertiary">Collection location</dt>
        <dd className="text-right font-medium text-amber-600">No address on file</dd>
      </div>
    );
  }

  // Walk-in: patient visits the lab; no patient location is stored.
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-text-tertiary">Location</dt>
      <dd className="text-right font-medium text-text-secondary">Walk-in at lab</dd>
    </div>
  );
}

function PinIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-surgical-blue">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" />
    </svg>
  );
}
function MapIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 4-6 2v14l6-2 6 2 6-2V4l-6 2-6-2z" /><path d="M9 4v14M15 6v14" />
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
