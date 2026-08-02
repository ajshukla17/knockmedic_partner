import { useEffect, useState } from 'react';
import {
  createDoctorPrescription, getAppointmentPrescriptions, generatePrescriptionPdf,
} from '../../lib/doctorApi';

// Flow-agnostic prescription form. Takes an `appointment` ({ _id, patient })
// and links every save to appointmentId — so it works identically whether it's
// opened from a clinic visit, a video call drawer, or the appointment detail.
// Renders content only (no title bar); the host (modal/drawer) supplies chrome.

const input =
  'w-full rounded-xl border border-[#e1e9f0] bg-white px-3.5 py-2.5 text-[15px] text-obsidian ' +
  'outline-none transition-colors placeholder:text-slate focus:border-[#0f77ff]';
const emptyMed = () => ({ name: '', dosage: '', frequency: '', duration: '', instructions: '' });

export default function PrescriptionForm({ appointment, onSaved }) {
  const [past, setPast] = useState([]);
  const [medicines, setMedicines] = useState([emptyMed()]);
  const [diagnosis, setDiagnosis] = useState('');
  const [advice, setAdvice] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pdfBusy, setPdfBusy] = useState(null);

  useEffect(() => {
    if (appointment?._id) getAppointmentPrescriptions(appointment._id).then(setPast).catch(() => {});
  }, [appointment?._id]);

  const setMed = (i, key, val) => setMedicines((m) => m.map((x, idx) => (idx === i ? { ...x, [key]: val } : x)));
  const addMed = () => setMedicines((m) => [...m, emptyMed()]);
  const removeMed = (i) => setMedicines((m) => (m.length === 1 ? m : m.filter((_, idx) => idx !== i)));

  const save = async () => {
    const meds = medicines.filter((m) => m.name.trim());
    if (meds.length === 0) { setError('Add at least one medicine with a name.'); return; }
    setError(''); setSuccess(''); setSaving(true);
    try {
      const rx = await createDoctorPrescription({
        appointmentId: appointment._id,
        diagnosis: diagnosis.trim(),
        medicines: meds,
        advice: advice.trim(),
        followUpDate: followUpDate || null,
      });
      if (rx) setPast((p) => [rx, ...p]);
      setMedicines([emptyMed()]);
      setDiagnosis(''); setAdvice(''); setFollowUpDate('');
      setSuccess('Prescription saved and sent to the patient.');
      onSaved?.(rx);
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not save the prescription.');
    } finally {
      setSaving(false);
    }
  };

  const downloadPdf = async (rx) => {
    setPdfBusy(rx._id);
    try {
      const url = rx.file?.url && rx.file?.format === 'pdf' ? rx.file.url : await generatePrescriptionPdf(rx._id);
      if (url) window.open(url, '_blank', 'noopener');
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not generate the PDF.');
    } finally {
      setPdfBusy(null);
    }
  };

  return (
    <div>
      <p className="mb-4 text-sm text-charcoal">
        For <span className="font-medium text-obsidian">{appointment?.patient?.name || 'Patient'}</span>
      </p>

      {past.length > 0 && (
        <div className="mb-5 rounded-2xl border border-border bg-cloud-gray/50 p-3.5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-surgical-blue">Past prescriptions</p>
          <ul className="space-y-1.5">
            {past.map((rx) => (
              <li key={rx._id} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-charcoal">
                  {new Date(rx.date || rx.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  {' · '}{(rx.medicines || []).length} medicine{(rx.medicines || []).length === 1 ? '' : 's'}
                </span>
                <button type="button" onClick={() => downloadPdf(rx)} disabled={pdfBusy === rx._id}
                  className="rounded-pill border border-[#e1e9f0] bg-white px-3 py-1 text-xs font-medium text-obsidian transition hover:border-slate disabled:opacity-50">
                  {pdfBusy === rx._id ? 'Preparing…' : 'PDF'}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-charcoal">Diagnosis</span>
          <input className={input} value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="e.g. Acute pharyngitis" />
        </label>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-charcoal">Medicines <span className="text-slate">*</span></span>
            <button type="button" onClick={addMed}
              className="inline-flex items-center gap-1.5 rounded-pill border border-[#e1e9f0] px-3 py-1 text-xs font-medium text-charcoal transition hover:border-slate hover:text-obsidian">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
              Add another medicine
            </button>
          </div>
          <div className="space-y-2.5">
            {medicines.map((m, i) => (
              <div key={i} className="rounded-2xl border border-border bg-cloud-gray/40 p-3.5">
                <div className="flex items-center gap-2">
                  <input className={input} value={m.name} onChange={(e) => setMed(i, 'name', e.target.value)} placeholder="Medicine name" />
                  <button type="button" onClick={() => removeMed(i)} disabled={medicines.length === 1}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate transition hover:bg-white hover:text-obsidian disabled:opacity-30" aria-label="Remove">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
                  </button>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <input className={input} value={m.dosage} onChange={(e) => setMed(i, 'dosage', e.target.value)} placeholder="Dosage (500mg)" />
                  <input className={input} value={m.frequency} onChange={(e) => setMed(i, 'frequency', e.target.value)} placeholder="Freq (1-0-1)" />
                  <input className={input} value={m.duration} onChange={(e) => setMed(i, 'duration', e.target.value)} placeholder="Duration (5 days)" />
                  <input className={input} value={m.instructions} onChange={(e) => setMed(i, 'instructions', e.target.value)} placeholder="After food" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-charcoal">Advice / instructions</span>
          <textarea className={`${input} min-h-20 resize-y`} value={advice} onChange={(e) => setAdvice(e.target.value)} placeholder="General advice" />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-charcoal">Follow-up date (optional)</span>
          <input type="date" className={input} value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
        </label>
      </div>

      {error && <div className="mt-4 rounded-xl bg-[#f6e9e6] px-4 py-3 text-sm text-[#8a3d30]">{error}</div>}
      {success && <div className="mt-4 rounded-xl bg-sky-tint/50 px-4 py-3 text-sm text-obsidian ring-1 ring-sky-tint">{success}</div>}

      <div className="mt-6 flex justify-end">
        <button type="button" onClick={save} disabled={saving}
          className="rounded-pill px-6 py-2.5 text-sm font-semibold text-white shadow-md transition disabled:opacity-60"
          style={{ backgroundColor: '#091135' }}>
          {saving ? 'Saving…' : 'Save & Send Prescription'}
        </button>
      </div>
    </div>
  );
}
