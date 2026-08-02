import { useEffect, useState } from 'react';
import { ROUTES } from '../lib/routing';
import { getAvailability, updateAvailability } from '../lib/doctorApi';
import DashboardShell from '../features/dashboard/DashboardShell';
import SkeletonCard from '../features/dashboard/SkeletonCard';

const NAV = [
  { label: 'Dashboard', to: ROUTES.DASHBOARD },
  { label: 'Appointments', to: ROUTES.APPOINTMENTS },
  { label: 'Referrals', to: ROUTES.REFERRALS },
  { label: 'Support', to: ROUTES.SUPPORT },
  { label: 'Availability', to: ROUTES.AVAILABILITY },
  { label: 'Vault', to: ROUTES.VAULT },
  { label: 'Profile', to: ROUTES.PROFILE },
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SLOTS = [10, 15, 20, 30, 45, 60];
const defaultDay = (day) => ({ day, isAvailable: day !== 'Saturday' && day !== 'Sunday', startTime: '09:00', endTime: '17:00', slotDurationMinutes: 30 });
const normalize = (schedule) => DAYS.map((d) => {
  const found = (schedule || []).find((s) => s.day === d);
  return found ? { ...defaultDay(d), ...found } : defaultDay(d);
});

const MODES = [
  { key: 'clinic', label: 'In-clinic visits', desc: 'Patients visit your clinic in person.',
    icon: <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" /> },
  { key: 'video', label: 'Video consultations', desc: 'Patients consult you online over video.',
    icon: <><rect x="2" y="6" width="14" height="12" rx="2" /><path d="m22 8-6 4 6 4V8z" /></> },
  { key: 'emergency', label: 'Emergency consults', desc: 'Accept urgent, on-demand requests.',
    icon: <path d="M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /> },
];

function Toggle({ checked, onChange, disabled }) {
  return (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition disabled:opacity-40 ${checked ? 'bg-primary' : 'bg-border'}`}>
      <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
    </button>
  );
}

function ScheduleEditor({ schedule, setDay }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-border">
      <ul className="divide-y divide-border">
        {schedule.map((d, i) => (
          <li key={d.day} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Toggle checked={d.isAvailable} onChange={(v) => setDay(i, 'isAvailable', v)} />
              <span className={`w-24 font-medium ${d.isAvailable ? 'text-navy' : 'text-text-tertiary'}`}>{d.day}</span>
            </div>
            {d.isAvailable ? (
              <div className="flex flex-wrap items-center gap-2">
                <input type="time" value={d.startTime} onChange={(e) => setDay(i, 'startTime', e.target.value)}
                  className="rounded-lg border border-border px-3 py-1.5 text-sm text-navy outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                <span className="text-text-tertiary">to</span>
                <input type="time" value={d.endTime} onChange={(e) => setDay(i, 'endTime', e.target.value)}
                  className="rounded-lg border border-border px-3 py-1.5 text-sm text-navy outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                <select value={d.slotDurationMinutes} onChange={(e) => setDay(i, 'slotDurationMinutes', Number(e.target.value))}
                  className="rounded-lg border border-border px-2 py-1.5 text-sm text-navy outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
                  {SLOTS.map((mn) => <option key={mn} value={mn}>{mn} min slots</option>)}
                </select>
              </div>
            ) : (
              <span className="text-sm text-text-tertiary">Unavailable</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

const SectionHeader = ({ children }) => (
  <div className="mb-4 flex items-center gap-2">
    <div className="h-5 w-1 rounded-full bg-primary" />
    <h2 className="text-sm font-semibold uppercase tracking-wider text-text-tertiary">{children}</h2>
  </div>
);

export default function Availability() {
  const [accepting, setAccepting] = useState(true);
  const [modes, setModes] = useState({ clinic: true, video: false, emergency: false });
  const [schedule, setSchedule] = useState(null); // null = loading
  const [videoSchedule, setVideoSchedule] = useState(normalize([]));
  const [separateVideo, setSeparateVideo] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getAvailability()
      .then((d) => {
        setAccepting(!!d?.acceptingAppointments);
        setModes({
          clinic: d?.consultationModes?.clinic ?? true,
          video: d?.consultationModes?.video ?? false,
          emergency: d?.consultationModes?.emergency ?? false,
        });
        setSchedule(normalize(d?.weeklySchedule));
        const hasVideo = Array.isArray(d?.videoSchedule) && d.videoSchedule.length > 0;
        setSeparateVideo(hasVideo);
        setVideoSchedule(normalize(hasVideo ? d.videoSchedule : d?.weeklySchedule));
      })
      .catch((e) => { setError(e?.response?.data?.message || 'Could not load availability.'); setSchedule(normalize([])); });
  }, []);

  const setDay = (i, key, val) => setSchedule((s) => s.map((d, idx) => (idx === i ? { ...d, [key]: val } : d)));
  const setVideoDay = (i, key, val) => setVideoSchedule((s) => s.map((d, idx) => (idx === i ? { ...d, [key]: val } : d)));
  const setMode = (key, val) => setModes((m) => ({ ...m, [key]: val }));

  const save = async () => {
    setError(''); setSaved(false);
    for (const d of schedule) {
      if (d.isAvailable && d.endTime <= d.startTime) { setError(`${d.day}: end time must be after start time.`); return; }
    }
    if (!modes.clinic && !modes.video && !modes.emergency) { setError('Enable at least one consultation type.'); return; }
    if (modes.video && separateVideo) {
      for (const d of videoSchedule) {
        if (d.isAvailable && d.endTime <= d.startTime) { setError(`Video · ${d.day}: end time must be after start time.`); return; }
      }
    }
    setSaving(true);
    try {
      await updateAvailability({
        acceptingAppointments: accepting,
        consultationModes: modes,
        weeklySchedule: schedule,
        videoSchedule: modes.video && separateVideo ? videoSchedule : [],
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not save availability.');
    } finally {
      setSaving(false);
    }
  };

  const loading = schedule === null;

  return (
    <DashboardShell title="Availability" subtitle="Control whether you're accepting appointments, which consultation types you offer, and your hours" nav={NAV}>
      {error && <div className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">{error}</div>}

      {/* Accepting toggle */}
      <div className="mb-8 flex items-center justify-between gap-4 rounded-2xl bg-white p-6 ring-1 ring-border">
        <div className="flex items-center gap-4">
          <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${accepting ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M9 12l2 2 4-4" /></svg>
          </span>
          <div>
            <p className="font-semibold text-navy">Accepting appointments</p>
            <p className="text-sm text-text-tertiary">
              {accepting ? 'Patients can book you within your hours below.' : 'You are hidden from new bookings.'}
            </p>
          </div>
        </div>
        <Toggle checked={accepting} onChange={setAccepting} />
      </div>

      {/* Consultation types */}
      <SectionHeader>Consultation types</SectionHeader>
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {MODES.map((m) => {
          const on = modes[m.key];
          return (
            <div key={m.key} className={`flex flex-col justify-between rounded-2xl border p-5 transition ${on ? 'border-primary/30 bg-primary-lighter' : 'border-border bg-white'}`}>
              <div className="flex items-start justify-between gap-3">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${on ? 'bg-primary/10 text-primary' : 'bg-surface-secondary text-text-tertiary'}`}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{m.icon}</svg>
                </span>
                <Toggle checked={on} onChange={(v) => setMode(m.key, v)} />
              </div>
              <div className="mt-3">
                <p className="font-semibold text-navy">{m.label}</p>
                <p className="mt-0.5 text-sm text-text-tertiary">{m.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* General / clinic hours */}
      <SectionHeader>Weekly hours</SectionHeader>
      {loading ? (
        <div className="space-y-3">{DAYS.map((d) => <SkeletonCard key={d} className="h-16" />)}</div>
      ) : (
        <ScheduleEditor schedule={schedule} setDay={setDay} />
      )}

      {/* Video-specific hours */}
      {modes.video && !loading && (
        <div className="mt-8">
          <SectionHeader>Video consultation hours</SectionHeader>
          <div className="mb-4 flex items-center justify-between gap-4 rounded-2xl bg-white p-5 ring-1 ring-border">
            <div>
              <p className="font-semibold text-navy">Use separate hours for video</p>
              <p className="text-sm text-text-tertiary">
                {separateVideo ? 'Video consults use the schedule below.' : 'Video consults use your general weekly hours above.'}
              </p>
            </div>
            <Toggle checked={separateVideo} onChange={setSeparateVideo} />
          </div>
          {separateVideo && <ScheduleEditor schedule={videoSchedule} setDay={setVideoDay} />}
        </div>
      )}

      <div className="mt-6 flex items-center justify-end gap-3">
        {saved && <span className="text-sm font-medium text-emerald-600">Saved ✓</span>}
        <button type="button" onClick={save} disabled={saving || loading}
          className="rounded-xl bg-primary px-6 py-2.5 font-medium text-white shadow-sm transition hover:bg-primary-hover disabled:opacity-60">
          {saving ? 'Saving…' : 'Save availability'}
        </button>
      </div>
    </DashboardShell>
  );
}
