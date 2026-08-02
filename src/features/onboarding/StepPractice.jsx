import { lazy, Suspense } from 'react';
import { TextField, NumberField, SelectField } from './Field';
import FileUpload from './FileUpload';
import { AVAILABILITY_PRESETS } from './constants';

const ClinicMap = lazy(() => import('./ClinicMap'));

export default function StepPractice({ form, setField, errors }) {
  const addr = form.clinicAddress || {};
  const setAddr = (key, val) => setField('clinicAddress', { ...addr, [key]: val });

  return (
    <div className="space-y-5">
      <TextField
        label="Hospital / clinic affiliation (optional)"
        value={form.clinicAffiliation}
        onChange={(e) => setField('clinicAffiliation', e.target.value)}
        hint="You can edit this later from your profile."
        placeholder="e.g. Apollo Clinic, Bandra"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <NumberField
          label="Consultation fee (₹)"
          required
          min={0}
          value={form.consultationFee}
          onChange={(e) => setField('consultationFee', e.target.value)}
          error={errors.consultationFee}
          hint="Base fee. Per-mode fees come later."
          placeholder="e.g. 500"
        />
        <SelectField
          label="General availability"
          required
          options={AVAILABILITY_PRESETS}
          value={form.availabilityPreset}
          onChange={(e) => setField('availabilityPreset', e.target.value)}
          error={errors.availabilityPreset}
          hint="A detailed weekly editor comes later."
        />
      </div>

      <FileUpload
        label="Profile photo"
        docType="photo"
        value={form.profilePhotoUrl}
        onUploaded={(url) => setField('profilePhotoUrl', url)}
        error={errors.profilePhotoUrl}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Clinic address line 1" value={addr.line1 || ''} onChange={(e) => setAddr('line1', e.target.value)} placeholder="Street / building" />
        <TextField label="Line 2" value={addr.line2 || ''} onChange={(e) => setAddr('line2', e.target.value)} placeholder="Area / landmark" />
        <TextField label="City" value={addr.city || ''} onChange={(e) => setAddr('city', e.target.value)} />
        <TextField label="State" value={addr.state || ''} onChange={(e) => setAddr('state', e.target.value)} />
        <TextField
          label="Pincode"
          value={addr.pincode || ''}
          onChange={(e) => setAddr('pincode', e.target.value)}
          error={errors.pincode}
          placeholder="6-digit"
          inputMode="numeric"
        />
      </div>

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-surface-secondary ring-1 ring-border" />}>
        <ClinicMap value={form.location} onChange={(loc) => setField('location', loc)} />
      </Suspense>
    </div>
  );
}
