import { useEffect, useRef, useState } from 'react';
import Modal from '../ui/Modal';
import { searchReferralTargets, createReferral, getAppointmentReferrals } from '../../lib/doctorApi';

const inputCls = 'w-full rounded-lg border border-border px-3 py-2 text-sm text-navy outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20';
const STATUS_CLS = {
  pending: 'bg-amber-50 text-amber-700',
  accepted: 'bg-blue-50 text-blue-700',
  completed: 'bg-emerald-50 text-emerald-700',
  declined: 'bg-slate-100 text-slate-500',
};

export default function ReferralModal({ appointment, onClose }) {
  const [type, setType] = useState('doctor');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState(null);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [past, setPast] = useState([]);
  const timer = useRef(null);

  useEffect(() => {
    getAppointmentReferrals(appointment._id).then(setPast).catch(() => {});
  }, [appointment._id]);

  // Debounced search whenever query/type changes.
  useEffect(() => {
    clearTimeout(timer.current);
    if (!query.trim() || query.trim().length < 2) { setResults([]); return undefined; }
    setSearching(true);
    timer.current = setTimeout(async () => {
      try {
        const r = await searchReferralTargets(query.trim(), type === 'doctor' ? 'doctors' : 'hospitals');
        setResults(type === 'doctor' ? r.doctors : r.hospitals);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);
    return () => clearTimeout(timer.current);
  }, [query, type]);

  const submit = async () => {
    if (!selected) { setError('Select a doctor or hospital to refer to.'); return; }
    setError('');
    setSaving(true);
    try {
      const ref = await createReferral({
        appointmentId: appointment._id,
        targetType: type,
        targetId: selected._id,
        targetName: selected.name,
        reason: reason.trim(),
      });
      if (ref) setPast((p) => [ref, ...p]);
      setSelected(null); setQuery(''); setResults([]); setReason('');
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not create the referral.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Refer Patient" onClose={onClose} maxWidth="max-w-lg">
      <p className="mb-4 text-sm text-text-tertiary">
        Refer <span className="font-medium text-navy">{appointment.patient?.name || 'Patient'}</span> to another provider
      </p>

      {past.length > 0 && (
        <div className="mb-5 rounded-xl border border-border bg-primary-lighter p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-primary">Referrals</p>
          <ul className="space-y-1.5">
            {past.map((r) => (
              <li key={r._id} className="flex items-center justify-between gap-3 text-sm">
                <span className="min-w-0 truncate text-text-secondary">
                  {r.targetName} <span className="text-text-tertiary">({r.targetType})</span>
                </span>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_CLS[r.status] || STATUS_CLS.pending}`}>{r.status}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mb-3 flex rounded-lg bg-surface-secondary p-1 ring-1 ring-border">
        {['doctor', 'hospital'].map((t) => (
          <button key={t} type="button" onClick={() => { setType(t); setSelected(null); setResults([]); }}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium capitalize transition ${type === t ? 'bg-white text-primary shadow-sm' : 'text-text-secondary'}`}>
            {t}
          </button>
        ))}
      </div>

      <input className={inputCls} value={query} onChange={(e) => { setQuery(e.target.value); setSelected(null); }} placeholder={`Search ${type}s by name…`} />

      {selected ? (
        <div className="mt-2 flex items-center justify-between rounded-lg border border-primary/30 bg-primary-lighter px-3 py-2">
          <span className="text-sm font-medium text-navy">{selected.name}</span>
          <button type="button" onClick={() => setSelected(null)} className="text-xs text-primary hover:underline">Change</button>
        </div>
      ) : (
        (searching || results.length > 0) && (
          <ul className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-border">
            {searching && <li className="px-3 py-2 text-sm text-text-tertiary">Searching…</li>}
            {!searching && results.map((r) => (
              <li key={r._id}>
                <button type="button" onClick={() => setSelected(r)} className="flex w-full flex-col items-start px-3 py-2 text-left hover:bg-surface-secondary">
                  <span className="text-sm font-medium text-navy">{r.name}</span>
                  <span className="text-xs text-text-tertiary">{r.specialization || r.type || ''}{r.address?.city ? ` · ${r.address.city}` : ''}</span>
                </button>
              </li>
            ))}
            {!searching && results.length === 0 && query.trim().length >= 2 && (
              <li className="px-3 py-2 text-sm text-text-tertiary">No {type}s found</li>
            )}
          </ul>
        )
      )}

      <label className="mt-4 block">
        <span className="mb-1 block text-sm font-medium text-navy">Reason / note</span>
        <textarea className={`${inputCls} min-h-20`} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for referral" />
      </label>

      {error && <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">{error}</div>}

      <div className="mt-6 flex justify-end gap-2">
        <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 font-medium text-text-secondary hover:bg-surface-secondary">Close</button>
        <button type="button" onClick={submit} disabled={saving || !selected}
          className="rounded-xl bg-primary px-6 py-2.5 font-medium text-white shadow-sm transition hover:bg-primary-hover disabled:opacity-60">
          {saving ? 'Referring…' : 'Refer patient'}
        </button>
      </div>
    </Modal>
  );
}
