import { useAuth } from '../context/AuthContext';
import { getLabDashboard } from '../lib/labApi';
import { ROUTES } from '../lib/routing';
import { useDashboardData } from '../features/dashboard/useDashboardData';
import DashboardShell from '../features/dashboard/DashboardShell';
import StatCard from '../features/dashboard/StatCard';
import SkeletonCard from '../features/dashboard/SkeletonCard';
import AnalyticsChart from '../features/dashboard/AnalyticsChart';
import VaultCard from '../features/dashboard/VaultCard';
import { formatINR } from '../features/dashboard/money';

const fmtWhen = (iso, slot) => {
  const d = new Date(iso);
  const day = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  return slot ? `${day}, ${slot}` : day;
};

const TYPE_LABEL = { 'lab-visit': 'Lab visit', 'home-collection': 'Home collection' };

export default function LabDashboard() {
  const { backendUser } = useAuth();
  const { data, loading, error, range, setRange } = useDashboardData(getLabDashboard);

  const name = data?.lab?.name || backendUser?.name || 'Lab';

  const NAV = [
    { label: 'Dashboard', to: ROUTES.LAB_DASHBOARD },
    { label: 'Bookings', to: ROUTES.LAB_BOOKINGS },
    { label: 'Test Catalog', to: ROUTES.TEST_CATALOG },
    { label: 'Availability', to: ROUTES.LAB_AVAILABILITY },
    { label: 'Wallet', to: ROUTES.WALLET },
    { label: 'Profile', to: ROUTES.LAB_PROFILE },
  ];

  return (
    <DashboardShell title="" subtitle="" nav={NAV}>
      {error && (
        <div className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">
          {error}
        </div>
      )}

      {/* Welcome banner */}
      <div className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-cyan via-primary to-navy-soft p-6 text-white sm:p-8">
        <div className="relative">
          <p className="text-sm font-medium text-white/70">Welcome back,</p>
          <h1 className="mt-1 text-2xl font-bold tracking-[0.012em] sm:text-3xl">
            {name}
          </h1>
          {data?.lab?.type && (
            <p className="mt-1 text-white/70">{data.lab.type}</p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
              Active
            </span>
            {data?.stats?.activeBookings > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                {data.stats.activeBookings} active bookings
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Revenue section */}
      <div className="mb-8">
        <div className="mb-4 flex items-center gap-2">
          <div className="h-5 w-1 rounded-full bg-primary" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-text-tertiary">Revenue overview</h2>
        </div>
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {loading ? (
            <><SkeletonCard /><SkeletonCard /><SkeletonCard /></>
          ) : (
            <>
              <StatCard label="Revenue today" value={formatINR(data.earnings.today)} accent="blue" />
              <StatCard label="This week" value={formatINR(data.earnings.week)} accent="blue" />
              <StatCard label="This month" value={formatINR(data.earnings.month)} accent="blue" />
            </>
          )}
        </section>
      </div>

      {/* Chart + Vault */}
      <section className="mb-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {loading ? <SkeletonCard className="h-80" /> : (
            <AnalyticsChart
              title="Bookings & revenue"
              series={data.analytics.series}
              areas={[{ key: 'bookings', label: 'Bookings', color: '#22d3ee' }]}
              rightLine={{ key: 'revenue', label: 'Revenue (₹)', color: '#0057ce' }}
              range={range}
              onRangeChange={setRange}
            />
          )}
        </div>
        <div className="lg:col-span-1">
          {loading ? <SkeletonCard className="h-80" /> : (
            <VaultCard
              available={data.vault.availableBalance}
              pending={data.vault.pendingBalance}
              total={data.vault.total}
              ledger={data.vault.ledger}
            />
          )}
        </div>
      </section>

      {/* Stats section */}
      <div className="mb-8">
        <div className="mb-4 flex items-center gap-2">
          <div className="h-5 w-1 rounded-full bg-cyan" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-text-tertiary">Performance metrics</h2>
        </div>
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {loading ? (
            <><SkeletonCard /><SkeletonCard /><SkeletonCard /></>
          ) : (
            <>
              <StatCard label="Completion rate" value={`${data.stats.completionRate}%`} hint={`${data.stats.totalCompleted} completed`} accent="primary" />
              <StatCard label="Cancellation rate" value={`${data.stats.cancellationRate}%`} accent="amber" />
              <StatCard label="Active bookings" value={data.stats.activeBookings} accent="cyan" />
            </>
          )}
        </section>
      </div>

      {/* Upcoming bookings + Top tests */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <div className="h-5 w-1 rounded-full bg-primary" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-text-tertiary">Upcoming bookings</h2>
          </div>
          <div className="card p-5">
            {loading ? (
              <div className="space-y-3">
                <SkeletonCard className="h-14" /><SkeletonCard className="h-14" /><SkeletonCard className="h-14" />
              </div>
            ) : data.upcoming.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-50 text-cyan">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-navy">No upcoming bookings</p>
                <p className="mt-0.5 text-xs text-text-tertiary">New bookings will appear here automatically.</p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {data.upcoming.map((b) => (
                  <li key={b.id} className="flex items-center justify-between gap-4 py-3 transition hover:bg-primary-lighter/50 -mx-1 px-1 rounded-lg">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-50 text-sm font-semibold text-cyan">
                        {b.patientName?.charAt(0) || 'P'}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-navy">{b.patientName}</p>
                        <p className="text-xs text-text-tertiary">
                          {fmtWhen(b.scheduledDate, b.scheduledSlot)} · {b.testCount} test{b.testCount === 1 ? '' : 's'}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold text-primary">{formatINR(b.totalAmount)}</p>
                      <p className="text-xs text-text-tertiary">{TYPE_LABEL[b.bookingType] || b.bookingType}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div>
          <div className="mb-4 flex items-center gap-2">
            <div className="h-5 w-1 rounded-full bg-cyan" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-text-tertiary">Top tests</h2>
          </div>
          <div className="card p-5">
            {loading ? (
              <div className="space-y-3">
                <SkeletonCard className="h-8" /><SkeletonCard className="h-8" /><SkeletonCard className="h-8" />
              </div>
            ) : data.topTests.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-surface-tertiary text-text-tertiary">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-navy">No test data yet</p>
                <p className="mt-0.5 text-xs text-text-tertiary">Popular tests will appear here.</p>
              </div>
            ) : (
              <ul className="space-y-2">
                {data.topTests.map((t, idx) => (
                  <li key={t.name} className="flex items-center justify-between gap-3 rounded-lg p-2 transition hover:bg-primary-lighter/50">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-surface-tertiary text-xs font-medium text-text-tertiary">
                        {idx + 1}
                      </span>
                      <span className="truncate text-sm font-medium text-navy">{t.name}</span>
                    </div>
                    <span className="shrink-0 rounded-full bg-primary-lighter px-2.5 py-0.5 text-xs font-medium text-primary">{t.count}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </DashboardShell>
  );
}
