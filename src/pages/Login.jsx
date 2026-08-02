import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { computeRoute, PORTALS } from '../lib/routing';
import Spinner from '../components/Spinner';
import { LogoMark } from '../components/Logo';
import MarketingLayout from '../features/marketing/MarketingLayout';

/*
 * Login / landing page — brand-forward marketing welcome screen.
 * SCOPED to this page: teal/coral palette lives here as local constants and does
 * NOT touch the app's ink-blue design tokens used by the internal panels.
 * Auth logic (choosePortal / Google / phone-OTP) is unchanged — only the UI.
 */
const TEAL = '#159f7c';
const TEAL_HOVER = '#0f8568';
const TEAL_TINT = '#e8f6f0';
const NAVY = '#0b1220';
const NAVY_HOVER = '#1b2436';
const CORAL = '#e8593c';
const CORAL_TINT = '#fdece7';

export default function Login() {
  const {
    user, backendUser, loading, authError, retrySync,
    portalIntent, setPortalIntent,
    signInWithGoogle, sendPhoneOtp, confirmPhoneOtp,
  } = useAuth();

  const [mode, setMode] = useState(portalIntent ? 'choose' : 'portal');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (loading) return <Spinner label="Loading..." />;
  if (user && backendUser) return <Navigate to={computeRoute(backendUser, portalIntent)} replace />;

  const run = async (fn) => {
    setError('');
    setBusy(true);
    try { await fn(); }
    catch (err) { setError(err?.message || 'Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  };

  const choosePortal = (portal) => { setPortalIntent(portal); setError(''); setMode('choose'); };
  const handleGoogle = () => run(signInWithGoogle);
  const handleSendOtp = () => run(async () => { await sendPhoneOtp(phone); setMode('phone-otp'); });
  const handleConfirmOtp = () => run(() => confirmPhoneOtp(otp));
  const handleRetry = () => run(retrySync);

  const isLab = portalIntent === PORTALS.LAB;
  const portalLabel = isLab ? 'Lab Portal' : 'Doctor Portal';

  return (
    <MarketingLayout>
      {mode === 'portal' ? (
        <Landing choosePortal={choosePortal} />
      ) : (
        <AuthStep
          mode={mode} setMode={setMode} portalLabel={portalLabel}
          error={error} authError={authError} user={user} busy={busy}
          phone={phone} setPhone={setPhone} otp={otp} setOtp={setOtp}
          handleGoogle={handleGoogle} handleSendOtp={handleSendOtp}
          handleConfirmOtp={handleConfirmOtp} handleRetry={handleRetry}
        />
      )}
    </MarketingLayout>
  );
}

// ── Landing (portal chooser) ────────────────────────────────────────────────
function Landing({ choosePortal }) {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-10">
      {/* Status pill */}
      <div className="flex justify-center">
        <span
          className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold"
          style={{ background: TEAL_TINT, color: TEAL_HOVER }}
        >
          <span className="h-2 w-2 rounded-full" style={{ background: TEAL }} />
          All systems operational
        </span>
      </div>

      {/* Hero */}
      <div className="mx-auto mt-7 max-w-3xl text-center">
        <h1 className="text-4xl font-bold leading-[1.12] tracking-[-0.01em] sm:text-5xl">
          <span style={{ color: NAVY }}>Welcome to KnockMedic.</span>
          <br />
          <span style={{ color: TEAL }}>Choose how you sign in.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-gray-500">
          One platform for clinics and diagnostic labs — appointments, reports, patients
          and billing, working together in real time.
        </p>
      </div>

      {/* Portal cards */}
      <div className="mx-auto mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
        <PortalCard
          onSelect={() => choosePortal(PORTALS.DOCTOR)}
          iconBg={TEAL} icon={<Stethoscope />}
          tag="FOR CLINICIANS" tagBg={TEAL_TINT} tagColor={TEAL_HOVER}
          title="Doctor Portal"
          desc="Manage your consultations, patient records and daily schedule from one clean workspace."
          items={['Appointments & rescheduling', 'Digital prescriptions', 'Patient history & notes']}
          ctaLabel="Continue as Doctor" ctaBg={TEAL} ctaHover={TEAL_HOVER}
        />
        <PortalCard
          onSelect={() => choosePortal(PORTALS.LAB)}
          iconBg={NAVY} icon={<Flask />}
          tag="FOR DIAGNOSTICS" tagBg={CORAL_TINT} tagColor={CORAL}
          title="Lab Portal"
          desc="Handle test bookings, sample tracking and result delivery with lab-grade tooling."
          items={['Test catalogue & pricing', 'Sample & report tracking', 'Instant result dispatch']}
          ctaLabel="Continue as Lab" ctaBg={NAVY} ctaHover={NAVY_HOVER}
        />
      </div>

      {/* Stats */}
      <div className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-3 md:grid-cols-4">
        <Stat icon={<UsersIcon />} label="Clinicians" value="12k+" />
        <Stat icon={<BeakerIcon />} label="Labs onboarded" value="480+" />
        <Stat icon={<PulseIcon />} label="Uptime" value="99.98%" />
        <Stat icon={<StarIcon />} label="User rating" value="4.9/5" />
      </div>
    </main>
  );
}

function PortalCard({ onSelect, iconBg, icon, tag, tagBg, tagColor, title, desc, items, ctaLabel, ctaBg, ctaHover }) {
  return (
    <div className="flex flex-col rounded-2xl border border-gray-100 bg-white p-8 shadow-[0_2px_12px_rgba(11,18,32,0.05)] transition hover:shadow-[0_8px_28px_rgba(11,18,32,0.09)]">
      <div className="flex items-start justify-between">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl text-white" style={{ background: iconBg }}>
          {icon}
        </span>
        <span className="rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider" style={{ background: tagBg, color: tagColor }}>
          {tag}
        </span>
      </div>

      <h3 className="mt-5 text-xl font-bold" style={{ color: NAVY }}>{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-gray-500">{desc}</p>

      <ul className="mt-5 space-y-2.5">
        {items.map((it) => (
          <li key={it} className="flex items-center gap-2.5 text-sm text-gray-700">
            <CheckCircle color={TEAL} /> {it}
          </li>
        ))}
      </ul>

      <div className="my-6 border-t border-gray-100" />

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onSelect}
          className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition"
          style={{ background: ctaBg }}
          onMouseEnter={(e) => (e.currentTarget.style.background = ctaHover)}
          onMouseLeave={(e) => (e.currentTarget.style.background = ctaBg)}
        >
          {ctaLabel} <span aria-hidden>→</span>
        </button>
        <span className="text-xs text-gray-400">Single sign-on ready</span>
      </div>
    </div>
  );
}

function Stat({ icon, label, value }) {
  return (
    <div className="rounded-xl border border-gray-200/80 bg-white/70 px-4 py-3.5">
      <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
        {icon} {label}
      </div>
      <p className="mt-1 text-2xl font-bold" style={{ color: NAVY }}>{value}</p>
    </div>
  );
}

// ── Auth step (Google / phone / OTP) — re-skinned, same handlers ─────────────
function AuthStep({
  mode, setMode, portalLabel, error, authError, user, busy,
  phone, setPhone, otp, setOtp, handleGoogle, handleSendOtp, handleConfirmOtp, handleRetry,
}) {
  const inputCls =
    'w-full rounded-lg border border-gray-200 px-4 py-3 text-[#0b1220] outline-none transition placeholder:text-gray-400 focus:border-[#159f7c] focus:ring-2 focus:ring-[#159f7c]/20';
  const tealBtn =
    'w-full rounded-lg px-4 py-3 font-semibold text-white shadow-sm transition disabled:opacity-60';

  return (
    <main className="mx-auto flex max-w-6xl items-center justify-center px-5 pb-16 pt-6">
      <div className="w-full max-w-sm animate-fade-up">
        <div className="mb-6 text-center">
          <LogoMark className="mx-auto mb-3 h-11 w-11" />
          <h2 className="text-lg font-bold" style={{ color: NAVY }}>{portalLabel}</h2>
          <p className="mt-1 text-sm text-gray-500">Sign in to continue</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-[0_2px_12px_rgba(11,18,32,0.05)]">
          {error && <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">{error}</div>}
          {authError && !error && (
            <div className="mb-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-700 ring-1 ring-amber-100">
              <p>{authError}</p>
              {user && (
                <button type="button" onClick={handleRetry} disabled={busy}
                  className="mt-2 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-600 disabled:opacity-60">
                  {busy ? 'Retrying...' : 'Retry'}
                </button>
              )}
            </div>
          )}

          {mode === 'choose' && (
            <div className="space-y-3">
              <button type="button" onClick={handleGoogle} disabled={busy}
                className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 font-medium text-[#0b1220] transition hover:bg-gray-50 disabled:opacity-60">
                <GoogleGlyph /> Continue with Google
              </button>
              <button type="button" onClick={() => setMode('phone-number')} disabled={busy}
                className={tealBtn} style={{ background: TEAL }}>
                Continue with phone
              </button>
              <button type="button" onClick={() => setMode('portal')}
                className="w-full pt-1 text-sm text-gray-400 transition hover:text-[#0b1220]">
                ← Back to portals
              </button>
            </div>
          )}

          {mode === 'phone-number' && (
            <div className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-[#0b1220]">Phone number</span>
                <input type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210" className={inputCls} />
              </label>
              <button type="button" onClick={handleSendOtp} disabled={busy || !phone} className={tealBtn} style={{ background: TEAL }}>
                {busy ? 'Sending...' : 'Send OTP'}
              </button>
              <button type="button" onClick={() => setMode('choose')} className="w-full text-sm text-gray-400 transition hover:text-[#0b1220]">Back</button>
            </div>
          )}

          {mode === 'phone-otp' && (
            <div className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-[#0b1220]">Enter OTP</span>
                <input type="text" inputMode="numeric" value={otp} onChange={(e) => setOtp(e.target.value)}
                  placeholder="6-digit code" className={`${inputCls} tracking-[0.5em] placeholder:tracking-normal`} />
              </label>
              <button type="button" onClick={handleConfirmOtp} disabled={busy || !otp} className={tealBtn} style={{ background: TEAL }}>
                {busy ? 'Verifying...' : 'Verify & continue'}
              </button>
              <button type="button" onClick={() => setMode('phone-number')} className="w-full text-sm text-gray-400 transition hover:text-[#0b1220]">Use a different number</button>
            </div>
          )}
        </div>

        <p className="mt-4 text-center text-xs text-gray-400">Secure sign-in powered by KnockMedic</p>
      </div>
    </main>
  );
}

// ── Icons ───────────────────────────────────────────────────────────────────
function HelpCircle() {
  return (<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" /><path d="M12 17h.01" /></svg>);
}
function Stethoscope() {
  return (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 3v5a4 4 0 0 0 8 0V3" /><path d="M4 3H2m2 0h2M12 3h-2m2 0h2" /><path d="M8 15a6 6 0 0 0 12 0v-3" /><circle cx="20" cy="10" r="2" /></svg>);
}
function Flask() {
  return (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 3h6M10 3v6l-4.5 8A2 2 0 0 0 7.3 20h9.4a2 2 0 0 0 1.8-3L14 9V3" /><path d="M7.5 15h9" /></svg>);
}
function CheckCircle({ color }) {
  return (<svg width="17" height="17" viewBox="0 0 24 24" fill="none" className="shrink-0" aria-hidden><circle cx="12" cy="12" r="10" fill={color} opacity="0.14" /><path d="M8 12.5l2.5 2.5L16 9.5" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>);
}
function Shield() {
  return (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2 4 5v6c0 5 3.5 8.5 8 11 4.5-2.5 8-6 8-11V5z" /></svg>);
}
function UsersIcon() {
  return (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /></svg>);
}
function BeakerIcon() {
  return (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 3h6M10 3v5l-4 9a2 2 0 0 0 1.8 3h8.4a2 2 0 0 0 1.8-3l-4-9V3" /></svg>);
}
function PulseIcon() {
  return (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12h4l2-6 4 12 2-6h6" /></svg>);
}
function StarIcon() {
  return (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8L6.6 19.6l1-6L3.3 9.4l6-.9z" /></svg>);
}
function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.02-3.7H.96v2.34A9 9 0 0 0 9 18z" />
      <path fill="#FBBC05" d="M3.98 10.72a5.4 5.4 0 0 1 0-3.44V4.94H.96a9 9 0 0 0 0 8.12l3.02-2.34z" />
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.47.9 11.43 0 9 0A9 9 0 0 0 .96 4.94l3.02 2.34C4.68 5.16 6.66 3.58 9 3.58z" />
    </svg>
  );
}
