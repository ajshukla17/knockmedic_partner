import { formatDateTimeIST, formatTimeIST } from '../../lib/datetime';

// Restrained ink-blue status palette: Lavender/Mist tints with Midnight-Ink or
// Slate text; a single Electric-Blue outline marks the one "active" state per
// flow; emerald for success, red only for critical/error.
export const APPT_STATUS = {
  pending_payment: { label: 'Awaiting payment', cls: 'bg-cloud-gray text-slate ring-border' },
  booked:    { label: 'Booked',    cls: 'bg-lavender-wash text-navy ring-[#e4defb]' },
  confirmed: { label: 'Confirmed', cls: 'bg-white text-cyan ring-cyan/40' },              /* active highlight */
  completed: { label: 'Completed', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  cancelled: { label: 'Cancelled', cls: 'bg-cloud-gray text-text-tertiary ring-border' },
  'no-show': { label: 'No-show',   cls: 'bg-amber-50 text-amber-700 ring-amber-200' },
  expired:   { label: 'Expired',   cls: 'bg-cloud-gray text-text-tertiary ring-border' },
};

export const BOOKING_STATUS = {
  pending:            { label: 'Pending',          cls: 'bg-cloud-gray text-slate ring-border' },
  confirmed:          { label: 'Confirmed',        cls: 'bg-lavender-wash text-navy ring-[#e4defb]' },
  'sample-collected': { label: 'Sample collected', cls: 'bg-lavender-wash text-navy ring-[#e4defb]' },
  processing:         { label: 'Processing',       cls: 'bg-lavender-wash text-navy ring-[#e4defb]' },
  'report-ready':     { label: 'Report ready',     cls: 'bg-white text-cyan ring-cyan/40' },   /* active highlight */
  completed:          { label: 'Completed',        cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  cancelled:          { label: 'Cancelled',        cls: 'bg-cloud-gray text-text-tertiary ring-border' },
};

export const APPT_ACTIONS = {
  booked:    [['confirm', 'Confirm', 'primary'], ['complete', 'Complete', 'ghost'], ['no-show', 'No-show', 'ghost'], ['cancel', 'Cancel', 'danger']],
  confirmed: [['complete', 'Complete', 'primary'], ['no-show', 'No-show', 'ghost'], ['cancel', 'Cancel', 'danger']],
};

export const BOOKING_ACTIONS = {
  pending:            [['confirm', 'Confirm', 'primary'], ['cancel', 'Cancel', 'danger']],
  confirmed:          [['collect', 'Mark collected', 'primary'], ['cancel', 'Cancel', 'danger']],
  'sample-collected': [['process', 'Start processing', 'primary'], ['cancel', 'Cancel', 'danger']],
  processing:         [['ready', 'Report ready', 'primary'], ['complete', 'Complete', 'ghost'], ['cancel', 'Cancel', 'danger']],
  'report-ready':     [['complete', 'Complete', 'primary'], ['cancel', 'Cancel', 'danger']],
};

// Date/time display is centralized in lib/datetime.js and always rendered in IST.
export const fmtDateTime = (iso, time) => {
  if (!iso) return '—';
  return formatDateTimeIST(iso, time);
};

const toMin = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/**
 * When a video appointment's "Join Video Call" button is active: from 10 min
 * before the scheduled start through the appointment's end time (+15 min grace).
 *
 * All math is done on absolute instants (getTime), so it's timezone-independent;
 * only the label is formatted, and that goes through the IST formatter. The
 * duration is derived from the IST wall-clock start/end strings (their difference
 * is offset-independent) rather than browser-local setHours.
 */
export const videoJoinWindow = (appt, now = Date.now()) => {
  const start = appt?.scheduledAt ? new Date(appt.scheduledAt) : null;
  if (!start || Number.isNaN(start.getTime())) return { open: false, label: 'No scheduled time' };

  const opensAt = new Date(start.getTime() - 10 * 60 * 1000);

  const startMin = toMin(appt.startTime);
  const endMin = toMin(appt.endTime);
  let durationMs = 30 * 60 * 1000; // sensible default
  if (startMin != null && endMin != null && endMin > startMin) {
    durationMs = (endMin - startMin) * 60 * 1000;
  }
  const closesAt = new Date(start.getTime() + durationMs + 15 * 60 * 1000); // + grace

  const before = now < opensAt.getTime();
  const after = now > closesAt.getTime();
  const open = !before && !after;
  const label = open
    ? 'Video call is open — tap to join'
    : before
      ? `Opens at ${formatTimeIST(opensAt)}`
      : 'This consultation window has passed';
  return { open, before, after, opensAt, closesAt, label };
};
