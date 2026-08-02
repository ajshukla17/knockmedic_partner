import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDoctorDashboard } from '../lib/doctorApi';
import { ROUTES } from '../lib/routing';
import { useDashboardData } from '../features/dashboard/useDashboardData';
import DashboardShell from '../features/dashboard/DashboardShell';
import StatCard from '../features/dashboard/StatCard';
import SkeletonCard from '../features/dashboard/SkeletonCard';
import AnalyticsChart from '../features/dashboard/AnalyticsChart';
import VaultCard from '../features/dashboard/VaultCard';
import { formatINR } from '../features/dashboard/money';
import { formatDayShortIST } from '../lib/datetime';

const fmtWhen = (iso, startTime) => {
  const day = formatDayShortIST(iso);
  return startTime ? `${day}, ${startTime}` : day;
};

const MODE_LABEL = { clinic: 'Clinic', video: 'Video', emergency: 'Emergency' };

export default function Dashboard() {
  const { backendUser } = useAuth();
  const { data, loading, error, range, setRange } = useDashboardData(getDoctorDashboard);

  const name = data?.doctor?.name || backendUser?.name || 'Doctor';

  const NAV = [
    { label: 'Dashboard', to: ROUTES.DASHBOARD },
    { label: 'Appointments', to: ROUTES.APPOINTMENTS },
    { label: 'Referrals', to: ROUTES.REFERRALS },
    { label: 'Support', to: ROUTES.SUPPORT },
    { label: 'Availability', to: ROUTES.AVAILABILITY },
    { label: 'Vault', to: ROUTES.VAULT },
    { label: 'Profile', to: ROUTES.PROFILE },
  ];

  const isMissingDocs = !data?.doctor?.isVerified || !data?.doctor?.registrationDocument || !data?.doctor?.idProofUrl;
  const missingDocLabels = [
    !data?.doctor?.registrationDocument && 'degree certificate',
    !data?.doctor?.idProofUrl && 'government ID',
  ].filter(Boolean).join(' and ') || 'verification documents';

  return (
    <DashboardShell title="" subtitle="" nav={NAV}>
      {error && (
        <div className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">
          {error}
        </div>
      )}

      {/* Verification reminder banner */}
      {isMissingDocs && (
        <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-amber-300/80 bg-amber-50 p-4 text-amber-950 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-800">Verification Pending</p>
              <p className="mt-0.5 text-sm font-medium leading-relaxed text-amber-900">
                Complete your verification — upload your {missingDocLabels} to get the Verified badge and appear in patient search results.
              </p>
            </div>
          </div>
          <Link
            to={ROUTES.PROFILE}
            className="shrink-0 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-amber-700 transition"
          >
            Upload now →
          </Link>
        </div>
      )}

      {/* Welcome banner */}
      <div className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary-hover to-navy-soft p-6 text-white sm:p-8">
        <div className="relative">
          <p className="text-sm font-medium text-white/70">Welcome back,</p>
          <h1 className="mt-1 text-2xl font-bold tracking-[0.012em] sm:text-3xl">
            Dr. {name}
          </h1>
          {data?.doctor?.specialization && (
            <p className="mt-1 text-white/70">{data.doctor.specialization}</p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
              Available for consultations
            </span>
            {data?.stats?.totalCompleted > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                {data.stats.totalCompleted} patients served
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Emergency alert */}
      {data?.emergencyAlert && (
        <div className="mb-6 animate-fade-up rounded-xl border border-red-200 bg-red-50 px-5 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-red-100 text-red-500">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-red-600">Emergency request</p>
                <p className="mt-0.5 font-semibold text-red-800">
                  {data.emergencyAlert.patientName} · {fmtWhen(data.emergencyAlert.scheduledAt, data.emergencyAlert.startTime)}
                </p>
                {data.emergencyAlert.reason && (
                  <p className="text-sm text-red-500">{data.emergencyAlert.reason}</p>
                )}
              </div>
            </div>
            <span className="shrink-0 animate-pulse rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white shadow-sm">
              Urgent
            </span>
          </div>
        </div>
      )}

      {/* Earnings section */}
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
              <StatCard label="Earnings today" value={formatINR(data.earnings.today)} accent="blue" />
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
              title="Practice analytics"
              series={data.analytics.series}
              areas={[
                { key: 'completed', label: 'Completed', color: '#22d3ee' },
                { key: 'patients', label: 'Patients', color: '#0057ce' },
              ]}
              rightLine={{ key: 'rating', label: 'Rating', color: '#f59e0b', domain: [0, 5] }}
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
          <div className="h-5 w-1 rounded-full bg-primary" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-text-tertiary">Performance</h2>
        </div>
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {loading ? (
            <><SkeletonCard /><SkeletonCard /><SkeletonCard /></>
          ) : (
            <>
              <StatCard label="Completion rate" value={`${data.stats.completionRate}%`} hint={`${data.stats.totalCompleted} completed`} accent="primary" />
              <StatCard label="No-show rate" value={`${data.stats.noShowRate}%`} accent="amber" />
              <StatCard label="Avg consult time" value={data.stats.avgConsultMinutes ? `${data.stats.avgConsultMinutes} min` : '—'} />
            </>
          )}
        </section>
      </div>

      {/* Upcoming appointments */}
      <div>
        <div className="mb-4 flex items-center gap-2">
          <div className="h-5 w-1 rounded-full bg-primary" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-text-tertiary">Upcoming appointments</h2>
        </div>
        <div className="rounded-2xl bg-white p-5 ring-1 ring-border">
          {loading ? (
            <div className="space-y-3">
              <SkeletonCard className="h-14" /><SkeletonCard className="h-14" /><SkeletonCard className="h-14" />
            </div>
          ) : data.upcoming.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-text-tertiary">
              No upcoming appointments yet. New bookings will appear here.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {data.upcoming.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-navy">{a.patientName}</p>
                    <p className="text-sm text-text-tertiary">{fmtWhen(a.scheduledAt, a.startTime)}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                      a.consultationMode === 'emergency' ? 'bg-red-50 text-red-600' : 'bg-primary-lighter text-primary'
                    }`}
                  >
                    {MODE_LABEL[a.consultationMode] || a.consultationMode}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
