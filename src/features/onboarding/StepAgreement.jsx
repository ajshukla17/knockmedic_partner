import { AVAILABILITY_PRESETS } from './constants';

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4 py-2">
      <span className="text-sm text-text-tertiary">{label}</span>
      <span className="text-right text-sm font-medium text-navy">{value || '—'}</span>
    </div>
  );
}

export default function StepAgreement({ form, setField, errors }) {
  const availabilityLabel =
    AVAILABILITY_PRESETS.find((p) => p.value === form.availabilityPreset)?.label || '—';
  const uploaded = (url) => (url ? 'Uploaded ✓' : 'Not provided');

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border bg-primary-lighter p-5">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-primary">Review</h3>
        <div className="divide-y divide-border">
          <Row label="Full name" value={form.fullName} />
          <Row label="Specialization" value={form.specialization} />
          <Row label="Experience" value={form.experienceYears ? `${form.experienceYears} years` : ''} />
          <Row label="Council reg. number" value={form.medicalRegistrationNumber} />
          <Row label="State council" value={form.issuingCouncil} />
          <Row label="Degree certificate" value={uploaded(form.registrationDocumentUrl)} />
          <Row label="Government ID" value={uploaded(form.idProofUrl)} />
          <Row label="Qualifications" value={form.qualificationsText} />
          <Row label="Clinic affiliation" value={form.clinicAffiliation} />
          <Row label="Consultation fee" value={form.consultationFee ? `₹${form.consultationFee}` : ''} />
          <Row label="Availability" value={availabilityLabel} />
          <Row label="Profile photo" value={uploaded(form.profilePhotoUrl)} />
          <Row
            label="Clinic location"
            value={form.location ? `${form.location.lat.toFixed(4)}, ${form.location.lng.toFixed(4)}` : ''}
          />
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 transition hover:bg-surface-secondary">
        <input
          type="checkbox"
          checked={!!form.agreedToTerms}
          onChange={(e) => setField('agreedToTerms', e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-primary"
        />
        <span className="text-sm text-navy">
          I confirm the information above is accurate and I agree to the KnockMedic{' '}
          <span className="font-medium text-primary">Doctor Terms of Service</span> and platform
          agreement.
        </span>
      </label>
      {errors.agreedToTerms && <p className="-mt-4 text-xs text-red-600">{errors.agreedToTerms}</p>}
    </div>
  );
}
