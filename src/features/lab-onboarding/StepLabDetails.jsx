import { lazy, Suspense } from 'react';
import { TextField, NumberField } from '../onboarding/Field';

const ClinicMap = lazy(() => import('../onboarding/ClinicMap'));

export default function StepLabDetails({ form, setField, errors }) {
  const addr = form.address || {};
  const setAddr = (key, val) => setField('address', { ...addr, [key]: val });
  const timings = form.timings || { is24x7: false, open: '07:00', close: '21:00' };
  const setTiming = (key, val) => setField('timings', { ...timings, [key]: val });

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Address line 1" required value={addr.line1 || ''} onChange={(e) => setAddr('line1', e.target.value)} error={errors.line1} placeholder="Street / building" />
        <TextField label="Line 2" value={addr.line2 || ''} onChange={(e) => setAddr('line2', e.target.value)} placeholder="Area / landmark" />
        <TextField label="City" required value={addr.city || ''} onChange={(e) => setAddr('city', e.target.value)} error={errors.city} />
        <TextField label="State" required value={addr.state || ''} onChange={(e) => setAddr('state', e.target.value)} error={errors.state} />
        <TextField label="Pincode" required value={addr.pincode || ''} onChange={(e) => setAddr('pincode', e.target.value)} error={errors.pincode} inputMode="numeric" placeholder="6-digit" />
        <TextField label="Phone" required value={form.phone} onChange={(e) => setField('phone', e.target.value)} error={errors.phone} inputMode="tel" placeholder="+91 98765 43210" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Email (optional)" type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} placeholder="lab@example.com" />
        <TextField label="Website (optional)" value={form.website} onChange={(e) => setField('website', e.target.value)} placeholder="https://..." />
      </div>

      <TextField
        label="Accreditations (optional)"
        value={form.accreditationsText}
        onChange={(e) => setField('accreditationsText', e.target.value)}
        hint="Comma-separated, e.g. NABL, ISO, CAP"
        placeholder="NABL, ISO"
      />

      <div className="rounded-xl border border-border bg-surface-secondary p-4">
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={!!form.homeCollectionAvailable}
            onChange={(e) => setField('homeCollectionAvailable', e.target.checked)}
            className="h-5 w-5 accent-primary"
          />
          <span className="text-sm font-medium text-navy">Offer home sample collection</span>
        </label>
        {form.homeCollectionAvailable && (
          <div className="mt-3">
            <NumberField
              label="Home collection charge (₹)"
              min={0}
              value={form.homeCollectionCharge}
              onChange={(e) => setField('homeCollectionCharge', e.target.value)}
              error={errors.homeCollectionCharge}
              placeholder="e.g. 100 (0 for free)"
            />
          </div>
        )}
      </div>

      <div className="rounded-xl border border-border bg-surface-secondary p-4">
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={!!timings.is24x7}
            onChange={(e) => setTiming('is24x7', e.target.checked)}
            className="h-5 w-5 accent-primary"
          />
          <span className="text-sm font-medium text-navy">Open 24x7</span>
        </label>
        {!timings.is24x7 && (
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-navy">Opens</span>
              <input type="time" value={timings.open} onChange={(e) => setTiming('open', e.target.value)} className="w-full rounded-xl border border-border px-4 py-2.5 text-navy outline-none transition placeholder:text-text-tertiary focus:border-primary focus:ring-2 focus:ring-primary/20" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-navy">Closes</span>
              <input type="time" value={timings.close} onChange={(e) => setTiming('close', e.target.value)} className="w-full rounded-xl border border-border px-4 py-2.5 text-navy outline-none transition placeholder:text-text-tertiary focus:border-primary focus:ring-2 focus:ring-primary/20" />
            </label>
          </div>
        )}
      </div>

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-surface-secondary ring-1 ring-border" />}>
        <ClinicMap value={form.location} onChange={(loc) => setField('location', loc)} />
      </Suspense>
    </div>
  );
}
