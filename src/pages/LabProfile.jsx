import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../lib/routing';
import { getMyLab, updateLabProfile, uploadLabDoc } from '../lib/labApi';
import DashboardShell from '../features/dashboard/DashboardShell';
import ImageUpload from '../features/profile/ImageUpload';
import SaveBar from '../features/profile/SaveBar';
import UnsavedChangesModal from '../features/profile/UnsavedChangesModal';
import { useUnsavedChanges } from '../features/profile/useUnsavedChanges';
import { useProfileEditor } from '../features/profile/useProfileEditor';
import {
  SectionCard, TextInput, TextArea, Select, VerificationPill, VerifiedCheck, Skeleton, FieldLabel,
} from '../features/profile/primitives';
import { TagInput } from '../features/profile/collections';

const ClinicMap = lazy(() => import('../features/onboarding/ClinicMap'));

// Mirrors backend LAB_TYPES enum.
const LAB_TYPES = ['Diagnostic Lab', 'Pathology', 'Radiology', 'Collection Center', 'Multi-Modality'];

const NAV = [
  { label: 'Dashboard', to: ROUTES.LAB_DASHBOARD },
  { label: 'Bookings', to: ROUTES.LAB_BOOKINGS },
  { label: 'Test Catalog', to: ROUTES.TEST_CATALOG },
  { label: 'Availability', to: ROUTES.LAB_AVAILABILITY },
  { label: 'Wallet', to: ROUTES.WALLET },
  { label: 'Profile', to: ROUTES.LAB_PROFILE },
];

const COMPLETE_KEYS = ['name', 'type', 'description', 'phone', 'logo', 'registrationNumber'];

const toForm = (l) => ({
  name: l?.name || '',
  type: l?.type || 'Diagnostic Lab',
  description: l?.description || '',
  ownerName: l?.ownerName || '',
  registrationNumber: l?.registrationNumber || '',
  accreditations: Array.isArray(l?.accreditations) ? l.accreditations : [],
  logo: l?.logo || '',
  phone: l?.phone || '',
  email: l?.email || '',
  website: l?.website || '',
  homeCollectionAvailable: !!l?.homeCollectionAvailable,
  homeCollectionCharge: l?.homeCollectionCharge ?? '',
  timings: {
    is24x7: !!l?.timings?.is24x7,
    open: l?.timings?.open || '07:00',
    close: l?.timings?.close || '21:00',
  },
  address: {
    line1: l?.address?.line1 || '',
    line2: l?.address?.line2 || '',
    city: l?.address?.city || '',
    state: l?.address?.state || '',
    pincode: l?.address?.pincode || '',
  },
  location:
    l?.location?.coordinates && (l.location.coordinates[0] || l.location.coordinates[1])
      ? { lng: l.location.coordinates[0], lat: l.location.coordinates[1] }
      : null,
  verificationStatus: l?.verificationStatus || 'not_submitted',
});

const num = (v) => (v === '' || v === null || v === undefined ? undefined : Number(v));

const toPayload = (f) => ({
  name: f.name.trim(),
  type: f.type,
  description: f.description,
  ownerName: f.ownerName,
  registrationNumber: f.registrationNumber.trim(),
  accreditations: f.accreditations,
  logo: f.logo || null,
  phone: f.phone.trim(),
  email: f.email || null,
  website: f.website || null,
  homeCollectionAvailable: f.homeCollectionAvailable,
  homeCollectionCharge: num(f.homeCollectionCharge) ?? 0,
  timings: { is24x7: f.timings.is24x7, open: f.timings.open, close: f.timings.close },
  address: f.address,
  ...(f.location ? { location: f.location } : {}),
});

const validate = (f) => {
  const e = {};
  if (!f.name || f.name.trim().length < 2) e.name = 'Enter your lab name';
  if (!f.registrationNumber || f.registrationNumber.trim().length < 3) e.registrationNumber = 'Registration number is required';
  if (!f.phone || f.phone.trim().length < 6) e.phone = 'Enter a contact number';
  if (f.homeCollectionCharge !== '' && (Number.isNaN(Number(f.homeCollectionCharge)) || Number(f.homeCollectionCharge) < 0))
    e.homeCollectionCharge = 'Enter a valid amount';
  if (f.address.pincode && !/^\d{6}$/.test(f.address.pincode)) e.pincode = 'Pincode must be 6 digits';
  return e;
};

export default function LabProfile() {
  const ed = useProfileEditor({ load: getMyLab, toForm, toPayload, save: updateLabProfile, validate });
  const guard = useUnsavedChanges(ed.dirty);

  if (ed.loading) return <DashboardShell title="Edit Profile" nav={NAV}><LoadingSkeleton /></DashboardShell>;

  if (!ed.record) {
    return (
      <DashboardShell title="Edit Profile" nav={NAV}>
        <FirstTimeNudge to={ROUTES.LAB_ONBOARDING} label="Complete lab onboarding" />
      </DashboardShell>
    );
  }

  const { form, setField, errors } = ed;
  const setAddr = (k, v) => setField('address', { ...form.address, [k]: v });
  const setTiming = (k, v) => setField('timings', { ...form.timings, [k]: v });
  const filled = COMPLETE_KEYS.filter((k) => form[k] && String(form[k]).trim()).length;
  const completeness = Math.round((filled / COMPLETE_KEYS.length) * 100);

  return (
    <DashboardShell title="Edit Profile" subtitle="Keep your lab’s details and credentials current." nav={NAV}>
      {ed.success && (
        <div className="mb-5 flex items-center gap-2 rounded-2xl bg-sky-tint/60 px-4 py-3 text-sm text-obsidian ring-1 ring-sky-tint">
          <VerifiedCheck /> {ed.success}
        </div>
      )}
      {ed.saveError && (
        <div className="mb-5 rounded-2xl bg-[#f6e9e6] px-4 py-3 text-sm text-[#8a3d30]">{ed.saveError}</div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[320px_1fr]">
        {/* ── Left: identity summary ── */}
        <aside className="xl:sticky xl:top-8 xl:self-start">
          <div className="rounded-2xl bg-white p-6 shadow-xl ring-1 ring-border/60">
            <div className="flex flex-col items-center text-center">
              <ImageUpload
                value={form.logo}
                onUploaded={(url) => setField('logo', url)}
                uploadFn={uploadLabDoc}
                docType="logo"
                shape="square"
                label="logo"
              />
              <h3 className="mt-4 font-display text-lg font-semibold tracking-[0.01em] text-obsidian">
                {form.name || 'Your lab'}
              </h3>
              <p className="text-sm text-charcoal">{form.type}</p>
              <div className="mt-3"><VerificationPill status={form.verificationStatus} /></div>
            </div>

            {completeness < 100 && (
              <div className="mt-6">
                <div className="mb-1.5 flex items-center justify-between text-xs text-charcoal">
                  <span>Profile completeness</span><span>{completeness}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-pill bg-cloud-gray">
                  <div className="h-full rounded-pill bg-surgical-blue transition-all" style={{ width: `${completeness}%` }} />
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* ── Right: form sections ── */}
        <div className="space-y-6">
          <SectionCard title="Basic Info" description="How your lab appears to patients.">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="Lab name" required value={form.name} error={errors.name}
                onChange={(e) => setField('name', e.target.value)} />
              <Select label="Lab type" options={LAB_TYPES} value={form.type}
                onChange={(e) => setField('type', e.target.value)} />
            </div>
            <TextInput label="Owner / contact person" value={form.ownerName}
              onChange={(e) => setField('ownerName', e.target.value)} />
            <TextArea label="About / bio" value={form.description} rows={4}
              hint="A short description shown on your public listing."
              onChange={(e) => setField('description', e.target.value)} />
          </SectionCard>

          <SectionCard
            title="Verification"
            description="Your registration and accreditations."
            aside={<VerificationPill status={form.verificationStatus} />}
          >
            <TextInput
              label="Registration / license number"
              required
              verified={form.verificationStatus === 'verified'}
              value={form.registrationNumber}
              error={errors.registrationNumber}
              hint="Changing this will send your lab for re-verification."
              onChange={(e) => setField('registrationNumber', e.target.value)}
            />
            <TagInput label="Accreditations" values={form.accreditations}
              onChange={(v) => setField('accreditations', v)} placeholder="e.g. NABL, ISO, CAP — press Enter" />
          </SectionCard>

          <SectionCard title="Operations" description="Operating hours and home collection.">
            <div>
              <FieldLabel>Operating hours</FieldLabel>
              <label className="mb-3 flex items-center gap-2.5 text-sm text-obsidian">
                <input type="checkbox" checked={form.timings.is24x7}
                  onChange={(e) => setTiming('is24x7', e.target.checked)}
                  className="h-4 w-4 rounded border-[#e1e9f0] accent-obsidian" />
                Open 24×7
              </label>
              {!form.timings.is24x7 && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <TextInput label="Opens" type="time" value={form.timings.open}
                    onChange={(e) => setTiming('open', e.target.value)} />
                  <TextInput label="Closes" type="time" value={form.timings.close}
                    onChange={(e) => setTiming('close', e.target.value)} />
                </div>
              )}
            </div>
            <label className="flex items-center gap-2.5 text-sm text-obsidian">
              <input type="checkbox" checked={form.homeCollectionAvailable}
                onChange={(e) => setField('homeCollectionAvailable', e.target.checked)}
                className="h-4 w-4 rounded border-[#e1e9f0] accent-obsidian" />
              Home sample collection available
            </label>
            {form.homeCollectionAvailable && (
              <TextInput label="Home collection charge (₹)" type="number" min="0"
                value={form.homeCollectionCharge} error={errors.homeCollectionCharge}
                onChange={(e) => setField('homeCollectionCharge', e.target.value)} />
            )}
          </SectionCard>

          <SectionCard title="Contact" description="How patients and KnockMedic reach your lab.">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="Contact number" required value={form.phone} error={errors.phone}
                onChange={(e) => setField('phone', e.target.value)} />
              <TextInput label="Email" type="email" value={form.email}
                onChange={(e) => setField('email', e.target.value)} />
            </div>
            <TextInput label="Website" value={form.website} placeholder="https://…"
              onChange={(e) => setField('website', e.target.value)} />
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="Address line 1" value={form.address.line1}
                onChange={(e) => setAddr('line1', e.target.value)} />
              <TextInput label="Address line 2" value={form.address.line2}
                onChange={(e) => setAddr('line2', e.target.value)} />
              <TextInput label="City" value={form.address.city}
                onChange={(e) => setAddr('city', e.target.value)} />
              <TextInput label="State" value={form.address.state}
                onChange={(e) => setAddr('state', e.target.value)} />
              <TextInput label="Pincode" value={form.address.pincode} error={errors.pincode}
                onChange={(e) => setAddr('pincode', e.target.value)} />
            </div>
            <Suspense fallback={<Skeleton className="h-56 w-full" />}>
              <ClinicMap value={form.location} onChange={(loc) => setField('location', loc)} />
            </Suspense>
          </SectionCard>

          <LinkCard
            title="Tests offered"
            body="Add, price, and manage the tests your lab offers."
            to={ROUTES.TEST_CATALOG}
            cta="Manage test catalog"
          />
        </div>
      </div>

      <SaveBar dirty={ed.dirty} saving={ed.saving} onSave={ed.save} onDiscard={ed.discard} />
      {guard.pending && <UnsavedChangesModal onLeave={guard.confirm} onStay={guard.cancel} />}
    </DashboardShell>
  );
}

// ── local helpers ─────────────────────────────────────────────────────────────
function LinkCard({ title, body, to, cta }) {
  return (
    <section className="flex flex-col items-start justify-between gap-3 rounded-2xl bg-white p-6 shadow-xl ring-1 ring-border/60 sm:flex-row sm:items-center sm:p-8">
      <div>
        <h2 className="font-display text-lg font-semibold tracking-[0.01em] text-obsidian">{title}</h2>
        <p className="mt-1 text-sm text-charcoal">{body}</p>
      </div>
      <Link to={to} className="rounded-pill border border-[#e1e9f0] px-4 py-2 text-sm font-medium text-obsidian transition hover:border-slate">
        {cta}
      </Link>
    </section>
  );
}

function FirstTimeNudge({ to, label }) {
  return (
    <div className="rounded-2xl bg-white p-10 text-center shadow-xl ring-1 ring-border/60">
      <h2 className="font-display text-xl font-semibold tracking-[0.01em] text-obsidian">Finish setting up your lab</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-charcoal">
        You haven’t completed onboarding yet. Complete the required details first, then you can edit your profile any time.
      </p>
      <Link to={to} className="mt-5 inline-block rounded-pill px-5 py-2.5 text-sm font-semibold text-white" style={{ backgroundColor: '#091135' }}>
        {label}
      </Link>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[320px_1fr]">
      <Skeleton className="h-72 w-full" />
      <div className="space-y-6">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-52 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    </div>
  );
}
