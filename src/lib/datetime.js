// Centralized India-Standard-Time formatting. Appointment instants are stored
// in UTC (standard for MongoDB/JS Date); everything the user sees must be shown
// in IST explicitly — never the browser's implicit timezone. All display code
// should import from here so this class of bug can't recur per-screen.
//
// Uses the built-in IANA timezone database via Intl (the same mechanism
// date-fns-tz / dayjs-tz wrap) with an explicit `timeZone: 'Asia/Kolkata'`,
// so results are correct regardless of the browser or server timezone.

export const IST = 'Asia/Kolkata';

const toDate = (value) => {
  if (value == null) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

/** "12:20 PM" — forced to IST. */
export const formatTimeIST = (value) => {
  const d = toDate(value);
  if (!d) return '';
  return d.toLocaleTimeString('en-IN', { timeZone: IST, hour: 'numeric', minute: '2-digit' });
};

/** "24 Jul 2026" — forced to IST. */
export const formatDayIST = (value) => {
  const d = toDate(value);
  if (!d) return '—';
  return d.toLocaleDateString('en-IN', { timeZone: IST, day: 'numeric', month: 'short', year: 'numeric' });
};

/** "24 Jul" — forced to IST (compact). */
export const formatDayShortIST = (value) => {
  const d = toDate(value);
  if (!d) return '—';
  return d.toLocaleDateString('en-IN', { timeZone: IST, day: 'numeric', month: 'short' });
};

/**
 * "24 Jul 2026 · 12:20 PM" from a stored instant, in IST.
 * If a wall-clock `time` string ("12:20") is supplied it's used verbatim for the
 * time portion (it's already IST); otherwise the time is derived from the instant.
 */
export const formatDateTimeIST = (value, time) => {
  const day = formatDayIST(value);
  const t = time || formatTimeIST(value);
  return t ? `${day} · ${t}` : day;
};
