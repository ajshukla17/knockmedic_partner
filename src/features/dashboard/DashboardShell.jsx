import Sidebar from '../../components/Sidebar';
import NotificationBell from '../notifications/NotificationBell';

export default function DashboardShell({ title, subtitle, actions, nav = [], children }) {
  return (
    <div className="flex min-h-screen bg-surface-secondary">
      <Sidebar nav={nav} />

      <main className="flex-1 overflow-x-auto">
        <div className="mx-auto max-w-7xl animate-fade-up px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-start justify-between gap-4">
            <div className="min-w-0 pl-10 sm:pl-0">
              {title && <h1 className="text-2xl font-bold tracking-[0.012em] text-navy sm:text-3xl">{title}</h1>}
              {subtitle && <p className="mt-1 text-sm text-text-tertiary">{subtitle}</p>}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {actions}
              <NotificationBell light />
            </div>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
