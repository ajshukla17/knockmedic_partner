import { useAuth } from '../context/AuthContext';

export default function PlaceholderShell({ eyebrow, title, subtitle, children }) {
  const { signOut } = useAuth();
  return (
    <div className="flex min-h-screen flex-col bg-surface-secondary">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-white/80 px-6 py-3 backdrop-blur-lg">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-hover text-sm font-bold text-white shadow-sm">
            K
          </div>
          <span className="font-semibold text-navy">KnockMedic</span>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-text-secondary transition hover:border-primary/30 hover:bg-primary-lighter hover:text-primary"
        >
          Sign out
        </button>
      </header>

      <main className="flex flex-1 items-center justify-center px-4">
        <div className="w-full max-w-lg rounded-2xl bg-white p-10 text-center shadow-xl ring-1 ring-border">
          {eyebrow && (
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary">{eyebrow}</p>
          )}
          <h1 className="text-2xl font-bold tracking-[0.012em] text-navy">{title}</h1>
          {subtitle && <p className="mt-2 text-text-tertiary">{subtitle}</p>}
          {children}
        </div>
      </main>
    </div>
  );
}
