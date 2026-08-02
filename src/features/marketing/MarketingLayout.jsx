import { Link } from 'react-router-dom';
import Logo, { LogoMark } from '../../components/Logo';
import { ROUTES } from '../../lib/routing';

/*
 * Shared marketing shell for the public pages (landing, Features, Security,
 * Help, Privacy, Terms). Teal/navy brand palette lives here as local constants
 * — SCOPED to marketing; it never touches the app's ink-blue design tokens.
 */
export const TEAL = '#159f7c';
export const TEAL_HOVER = '#0f8568';
export const TEAL_TINT = '#e8f6f0';
export const NAVY = '#0b1220';
export const NAVY_HOVER = '#1b2436';
export const CORAL = '#e8593c';
export const CORAL_TINT = '#fdece7';

const NAV_LINKS = [
  { label: 'Features', to: ROUTES.FEATURES },
  { label: 'Security', to: ROUTES.SECURITY },
  { label: 'Help', to: ROUTES.HELP },
];

export function TopNav() {
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
      <Link to={ROUTES.LOGIN} aria-label="KnockMedic home"><Logo markClassName="h-8 w-8" /></Link>
      <nav className="hidden items-center gap-7 md:flex">
        {NAV_LINKS.map((l) => (
          <Link key={l.to} to={l.to} className="text-sm font-medium text-gray-500 transition hover:text-[#0b1220]">
            {l.label}
          </Link>
        ))}
      </nav>
      <Link
        to={ROUTES.HELP}
        className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-[#0b1220] shadow-sm transition hover:border-gray-300 hover:shadow"
      >
        <HelpCircle /> Contact support
      </Link>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-10 flex max-w-4xl flex-col items-center justify-between gap-3 border-t border-gray-200/70 px-5 pb-10 pt-6 text-xs text-gray-500 sm:flex-row">
      <span className="inline-flex items-center gap-1.5">
        <Shield /> Secure sign-in · HIPAA &amp; ISO 27001 aligned
      </span>
      <span className="flex items-center gap-4">
        <Link to={ROUTES.PRIVACY} className="transition hover:text-[#0b1220]">Privacy</Link>
        <Link to={ROUTES.TERMS} className="transition hover:text-[#0b1220]">Terms</Link>
        <span>© 2026 KnockMedic</span>
      </span>
    </footer>
  );
}

/** Full public-page shell: soft gradient bg + shared nav + content + footer. */
export default function MarketingLayout({ children }) {
  return (
    <div
      className="min-h-screen font-sans text-[#0b1220]"
      style={{ background: 'linear-gradient(180deg,#f7faf9 0%,#eef3f6 60%,#e9eef2 100%)' }}
    >
      <TopNav />
      {children}
      <SiteFooter />
    </div>
  );
}

/** Two-tone marketing heading (dark line + teal line). */
export function TwoTone({ dark, teal, className = '' }) {
  return (
    <h1 className={`text-4xl font-bold leading-[1.12] tracking-[-0.01em] sm:text-5xl ${className}`}>
      <span style={{ color: NAVY }}>{dark}</span>
      <br />
      <span style={{ color: TEAL }}>{teal}</span>
    </h1>
  );
}

/** Status pill used on landing + reusable on marketing heroes. */
export function StatusPill({ children = 'All systems operational' }) {
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold"
      style={{ background: TEAL_TINT, color: TEAL_HOVER }}
    >
      <span className="h-2 w-2 rounded-full" style={{ background: TEAL }} />
      {children}
    </span>
  );
}

/** "Continue as Doctor / Lab" pills that route back to the portal chooser. */
export function PortalCTAs() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Link
        to={ROUTES.LOGIN}
        className="inline-flex items-center gap-1.5 rounded-full px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
        style={{ background: TEAL }}
      >
        Continue as Doctor <span aria-hidden>→</span>
      </Link>
      <Link
        to={ROUTES.LOGIN}
        className="inline-flex items-center gap-1.5 rounded-full px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
        style={{ background: NAVY }}
      >
        Continue as Lab <span aria-hidden>→</span>
      </Link>
    </div>
  );
}

/** Icon badge for feature/security cards. */
export function IconBadge({ bg = TEAL, children }) {
  return (
    <span className="flex h-11 w-11 items-center justify-center rounded-xl text-white" style={{ background: bg }}>
      {children}
    </span>
  );
}

// ── shared icons ─────────────────────────────────────────────────────────────
export function HelpCircle() {
  return (<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" /><path d="M12 17h.01" /></svg>);
}
export function Shield() {
  return (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2 4 5v6c0 5 3.5 8.5 8 11 4.5-2.5 8-6 8-11V5z" /></svg>);
}
export { LogoMark };
