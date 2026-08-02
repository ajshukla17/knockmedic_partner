import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from '../notifications/NotificationBell';

const linkCls = ({ isActive }) =>
  `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
    isActive ? 'bg-primary-light text-primary' : 'text-text-secondary hover:text-navy'
  }`;

/** White/blue app shell with top nav (Phase 4 design direction). */
export default function LightShell({ title, subtitle, nav = [], actions, children }) {
  const { signOut } = useAuth();
  return (
    <div className="min-h-screen bg-surface-secondary text-navy">
      <header className="sticky top-0 z-30 border-b border-border bg-white/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-hover text-sm font-bold text-white shadow-sm">
                K
              </div>
              <span className="font-semibold text-navy">KnockMedic</span>
            </div>
            {nav.length > 0 && (
              <nav className="hidden items-center gap-1 sm:flex">
                {nav.map((n) => (
                  <NavLink key={n.to} to={n.to} end className={linkCls}>{n.label}</NavLink>
                ))}
              </nav>
            )}
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell light />
            <button
              type="button"
              onClick={signOut}
              className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-text-secondary transition hover:border-primary/30 hover:bg-primary-lighter hover:text-primary"
            >
              Sign out
            </button>
          </div>
        </div>
        {nav.length > 0 && (
          <nav className="flex items-center gap-1 border-t border-border px-4 py-2 sm:hidden">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} end className={linkCls}>{n.label}</NavLink>
            ))}
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-[0.012em] text-navy">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-text-tertiary">{subtitle}</p>}
          </div>
          {actions}
        </div>
        {children}
      </main>
    </div>
  );
}
