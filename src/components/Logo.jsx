// KnockMedic logo — transparent SVG so it sits cleanly on both light (sidebar)
// and dark (login navy panel) surfaces with no white-box artifact, and scales
// crisply at any size.
//
// This is a faithful vector rendition of the brand: a teal heartbeat/pulse that
// forms a "K" arrow, the "KnockMedic" wordmark in Midnight Ink, and an orange
// plus. If you later drop the exact raster into /public (e.g. knockmedic-logo.png),
// swap LogoMark's <svg> for <img src="/knockmedic-logo.png" alt="KnockMedic logo" />
// — nothing else needs to change.

const TEAL = '#159f7c';
const ORANGE = '#f2603f';

/** The pulse-K mark only (no wordmark). Transparent background. */
export function LogoMark({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label="KnockMedic logo" fill="none">
      {/* Heartbeat pulse flowing into the K's stem */}
      <path
        d="M3 28 H11 L14 28 L17 19 L20.5 35 L23 12"
        stroke={TEAL} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
      />
      {/* K upper diagonal — arrow pointing up-right */}
      <path d="M20 25 L33 12" stroke={TEAL} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M27.5 12 H33 V17.5" stroke={TEAL} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {/* K lower diagonal — arrow pointing down-right */}
      <path d="M20 23 L34 40" stroke={TEAL} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M28.5 40 H34 V34.5" stroke={TEAL} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Full lockup: mark + "KnockMedic" wordmark + orange plus.
 * tone="dark" (default) → Midnight-Ink wordmark for light surfaces.
 * tone="light" → white wordmark for dark surfaces (login navy panel).
 */
export default function Logo({ markClassName = 'h-9 w-9', tone = 'dark', className = '' }) {
  const ink = tone === 'light' ? 'text-white' : 'text-navy';
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className={markClassName} />
      <span className={`text-lg font-bold leading-none tracking-[0.006em] ${ink}`}>
        KnockMedic<sup className="ml-0.5 text-xs font-bold" style={{ color: ORANGE }}>+</sup>
      </span>
    </span>
  );
}
