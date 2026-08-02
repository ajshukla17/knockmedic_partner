import { useEffect, useMemo, useState } from 'react';
import { ROUTES } from '../lib/routing';
import { getLabAvailability, updateLabAvailability } from '../lib/labApi';
import DashboardShell from '../features/dashboard/DashboardShell';
import { Skeleton } from '../features/profile/primitives';

const NAV = [
  { label: 'Dashboard', to: ROUTES.LAB_DASHBOARD },
  { label: 'Bookings', to: ROUTES.LAB_BOOKINGS },
  { label: 'Test Catalog', to: ROUTES.TEST_CATALOG },
  { label: 'Availability', to: ROUTES.LAB_AVAILABILITY },
  { label: 'Wallet', to: ROUTES.WALLET },
  { label: 'Profile', to: ROUTES.LAB_PROFILE },
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const JS_DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const input = 'w-full rounded-lg border border-[#e1e9f0] bg-white px-3 py-2 text-sm text-navy outline-none transition-colors focus:border-[#0f77ff] disabled:bg-cloud-gray disabled:text-slate';
const toMin = (s) => { const [h, m] = String(s).split(':').map(Number); return h * 60 + m; };
const pad = (n) => String(n).padStart(2, '0');
const fromMin = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const genSlots = (open, close, dur) => {
  const s = toMin(open), e = toMin(close), d = Number(dur) || 60;
  if (!(e > s) || d <= 0) return [];
  const out = [];
  for (let c = s; c + d <= e; c += d) out.push(`${fromMin(c)}-${fromMin(c + d)}`);
  return out;
};
const isoAddDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const fmtDay = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

const defaultAvailability = () => ({
  weeklySchedule: DAYS.map((d, i) => ({ day: d, isOpen: i < 6, openTime: '09:00', closeTime: '18:00' })),
  slotDurationMinutes: 60,
  maxBookingsPerSlot: 5,
  advanceBookingDays: 7,
  blockedDates: [],
});

export default function LabAvailability() {
  const [av, setAv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newReason, setNewReason] = useState('');
  const [previewDate, setPreviewDate] = useState(null);

  useEffect(() => {
    getLabAvailability()
      .then((a) => setAv(a && a.weeklySchedule?.length ? a : defaultAvailability()))
      .catch(() => setAv(defaultAvailability()))
      .finally(() => setLoading(false));
  }, []);

  const setDay = (i, patch) => setAv((s) => ({ ...s, weeklySchedule: s.weeklySchedule.map((d, idx) => (idx === i ? { ...d, ...patch } : d)) }));
  const setField = (k, v) => { setAv((s) => ({ ...s, [k]: v })); setSuccess(''); };

  const addBlocked = () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate)) return;
    if (av.blockedDates.some((b) => b.date === newDate)) { setNewDate(''); setNewReason(''); return; }
    setAv((s) => ({ ...s, blockedDates: [...s.blockedDates, { date: newDate, reason: newReason.trim() }].sort((a, b) => a.date.localeCompare(b.date)) }));
    setNewDate(''); setNewReason('');
  };
  const removeBlocked = (date) => setAv((s) => ({ ...s, blockedDates: s.blockedDates.filter((b) => b.date !== date) }));

  const validate = () => {
    for (const d of av.weeklySchedule) {
      if (d.isOpen && !(toMin(d.closeTime) > toMin(d.openTime))) return `${d.day}: close time must be after open time.`;
    }
    if (!(av.slotDurationMinutes >= 15)) return 'Slot duration must be at least 15 minutes.';
    if (!(av.maxBookingsPerSlot >= 1)) return 'Max bookings per slot must be at least 1.';
    if (!(av.advanceBookingDays >= 1)) return 'Advance booking window must be at least 1 day.';
    return '';
  };

  const save = async () => {
    const err = validate();
    if (err) { setError(err); setSuccess(''); return; }
    setError(''); setSaving(true);
    try {
      const payload = {
        weeklySchedule: av.weeklySchedule.map((d) => ({ day: d.day, isOpen: !!d.isOpen, openTime: d.openTime, closeTime: d.closeTime })),
        slotDurationMinutes: Number(av.slotDurationMinutes),
        maxBookingsPerSlot: Number(av.maxBookingsPerSlot),
        advanceBookingDays: Number(av.advanceBookingDays),
        blockedDates: av.blockedDates.map((b) => ({ date: b.date, reason: b.reason || '' })),
      };
      const saved = await updateLabAvailability(payload);
      if (saved) setAv(saved);
      setSuccess('Availability saved.');
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not save availability.');
    } finally {
      setSaving(false);
    }
  };

  // ── Live preview: next up-to-14 days within the advance window ──
  const previewDays = useMemo(() => {
    if (!av) return [];
    const n = Math.min(Number(av.advanceBookingDays) || 7, 14);
    return Array.from({ length: n + 1 }, (_, i) => {
      const iso = isoAddDays(i);
      const dayName = JS_DAY[new Date(`${iso}T00:00:00`).getDay()];
      const sched = av.weeklySchedule.find((d) => d.day === dayName);
      const blocked = av.blockedDates.find((b) => b.date === iso);
      const open = !!sched?.isOpen && !blocked;
      return { iso, dayName, open, blocked };
    });
  }, [av]);

  const previewSlots = useMemo(() => {
    if (!av || !previewDate) return [];
    const dayName = JS_DAY[new Date(`${previewDate}T00:00:00`).getDay()];
    const sched = av.weeklySchedule.find((d) => d.day === dayName);
    if (!sched?.isOpen) return [];
    return genSlots(sched.openTime, sched.closeTime, av.slotDurationMinutes);
  }, [av, previewDate]);

  return (
    <DashboardShell title="Availability" subtitle="Set your operating hours and booking slots — this drives what patients can pick." nav={NAV}>
      {loading ? (
        <div className="grid gap-6 xl:grid-cols-[1fr_360px]"><Skeleton className="h-96" /><Skeleton className="h-96" /></div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          {/* Editor */}
          <div className="space-y-6">
            {error && <div className="rounded-xl bg-[#f6e9e6] px-4 py-3 text-sm text-[#8a3d30]">{error}</div>}
            {success && <div className="rounded-xl bg-sky-tint/50 px-4 py-3 text-sm text-obsidian ring-1 ring-sky-tint">{success}</div>}

            {/* Weekly schedule */}
            <section className="rounded-2xl bg-white p-6 shadow-xl ring-1 ring-border/60">
              <h2 className="mb-4 font-display text-lg font-semibold tracking-[0.01em] text-navy">Weekly hours</h2>
              <div className="space-y-2.5">
                {av.weeklySchedule.map((d, i) => (
                  <div key={d.day} className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-3">
                    <label className="flex w-32 items-center gap-2 text-sm font-medium text-navy">
                      <input type="checkbox" className="h-4 w-4 accent-primary" checked={d.isOpen} onChange={(e) => setDay(i, { isOpen: e.target.checked })} />
                      {d.day}
                    </label>
                    {d.isOpen ? (
                      <div className="flex items-center gap-2">
                        <input type="time" className={`${input} w-32`} value={d.openTime} onChange={(e) => setDay(i, { openTime: e.target.value })} />
                        <span className="text-slate">–</span>
                        <input type="time" className={`${input} w-32`} value={d.closeTime} onChange={(e) => setDay(i, { closeTime: e.target.value })} />
                      </div>
                    ) : (
                      <span className="text-sm text-slate">Closed</span>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Slot settings */}
            <section className="rounded-2xl bg-white p-6 shadow-xl ring-1 ring-border/60">
              <h2 className="mb-4 font-display text-lg font-semibold tracking-[0.01em] text-navy">Slots & capacity</h2>
              <div className="grid gap-5 sm:grid-cols-3">
                <NumField label="Slot duration (min)" value={av.slotDurationMinutes} onChange={(v) => setField('slotDurationMinutes', v)} min="15" step="15" hint="How long each booking slot is." />
                <NumField label="Max bookings / slot" value={av.maxBookingsPerSlot} onChange={(v) => setField('maxBookingsPerSlot', v)} min="1" hint="Capacity per slot (e.g. phlebotomist limit)." />
                <NumField label="Book up to (days ahead)" value={av.advanceBookingDays} onChange={(v) => setField('advanceBookingDays', v)} min="1" max="90" hint="How far ahead patients can book." />
              </div>
            </section>

            {/* Blocked dates */}
            <section className="rounded-2xl bg-white p-6 shadow-xl ring-1 ring-border/60">
              <h2 className="mb-1 font-display text-lg font-semibold tracking-[0.01em] text-navy">Blocked dates</h2>
              <p className="mb-4 text-sm text-charcoal">Mark specific dates as fully closed (holidays, staff shortage).</p>
              <div className="flex flex-wrap items-end gap-2">
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-charcoal">Date</span>
                  <input type="date" className={`${input} w-44`} value={newDate} min={isoAddDays(0)} onChange={(e) => setNewDate(e.target.value)} />
                </label>
                <label className="block flex-1">
                  <span className="mb-1 block text-xs font-medium text-charcoal">Reason (optional)</span>
                  <input className={input} value={newReason} onChange={(e) => setNewReason(e.target.value)} placeholder="e.g. Diwali holiday" />
                </label>
                <button type="button" onClick={addBlocked} disabled={!newDate}
                  className="rounded-lg border border-[#e1e9f0] px-4 py-2 text-sm font-medium text-navy transition hover:border-slate disabled:opacity-40">Add</button>
              </div>
              {av.blockedDates.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {av.blockedDates.map((b) => (
                    <span key={b.date} className="inline-flex items-center gap-2 rounded-lg bg-cloud-gray px-3 py-1.5 text-xs font-medium text-obsidian">
                      {fmtDay(b.date)}{b.reason ? ` — ${b.reason}` : ''}
                      <button type="button" onClick={() => removeBlocked(b.date)} className="text-slate transition hover:text-obsidian" aria-label={`Remove ${b.date}`}>✕</button>
                    </span>
                  ))}
                </div>
              )}
            </section>

            <div className="flex items-center gap-3">
              <button type="button" onClick={save} disabled={saving}
                className="rounded-lg px-6 py-2.5 text-sm font-semibold text-white shadow-md transition disabled:opacity-60"
                style={{ backgroundColor: '#091135' }}>
                {saving ? 'Saving…' : 'Save availability'}
              </button>
            </div>
          </div>

          {/* Live preview */}
          <aside className="xl:sticky xl:top-8 xl:self-start">
            <div className="rounded-2xl bg-white p-5 shadow-xl ring-1 ring-border/60">
              <h3 className="font-display text-sm font-semibold tracking-[0.01em] text-navy">What patients will see</h3>
              <p className="mb-3 mt-0.5 text-xs text-charcoal">Preview of the date & slot picker for your current settings.</p>

              <div className="flex flex-wrap gap-1.5">
                {previewDays.map((d) => (
                  <button key={d.iso} type="button" disabled={!d.open}
                    onClick={() => setPreviewDate(d.iso)}
                    className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition ${
                      previewDate === d.iso ? 'bg-primary text-white'
                      : d.open ? 'bg-cloud-gray text-navy hover:bg-sky-tint/50'
                      : 'cursor-not-allowed bg-cloud-gray/50 text-slate line-through'
                    }`}
                    title={d.blocked ? (d.blocked.reason || 'Blocked') : d.open ? '' : 'Closed'}>
                    {fmtDay(d.iso)}
                  </button>
                ))}
              </div>

              <div className="mt-4 border-t border-border pt-3">
                {!previewDate ? (
                  <p className="text-xs text-slate">Pick a date above to preview its slots.</p>
                ) : previewSlots.length === 0 ? (
                  <p className="text-xs text-slate">No slots on this day.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {previewSlots.map((s) => (
                      <span key={s} className="rounded-lg border border-border bg-white px-2 py-1 text-[11px] font-medium text-navy">{s}</span>
                    ))}
                  </div>
                )}
                {previewDate && previewSlots.length > 0 && (
                  <p className="mt-2 text-[11px] text-slate">{previewSlots.length} slots · up to {av.maxBookingsPerSlot} booking{av.maxBookingsPerSlot === 1 ? '' : 's'} each</p>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </DashboardShell>
  );
}

function NumField({ label, value, onChange, hint, ...props }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-charcoal">{label}</span>
      <input type="number" className={input} value={value} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} {...props} />
      {hint && <span className="mt-1 block text-xs text-slate">{hint}</span>}
    </label>
  );
}
