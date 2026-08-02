import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROUTES } from '../lib/routing';
import { getMyDoctor, updateDoctorProfile, uploadDoctorDoc } from '../lib/doctorApi';
import DashboardShell from '../features/dashboard/DashboardShell';
import { SPECIALIZATIONS } from '../features/onboarding/constants';
import ImageUpload from '../features/profile/ImageUpload';
import SaveBar from '../features/profile/SaveBar';
import UnsavedChangesModal from '../features/profile/UnsavedChangesModal';
import { useUnsavedChanges } from '../features/profile/useUnsavedChanges';
import { useProfileEditor } from '../features/profile/useProfileEditor';
import {
  SectionCard, TextInput, TextArea, Select, VerificationPill, VerifiedCheck, Skeleton,
} from '../features/profile/primitives';
import { RepeatableCards, TagInput } from '../features/profile/collections';

const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

const NAV = [
  { label: 'Dashboard', to: ROUTES.DASHBOARD },
  { label: 'Appointments', to: ROUTES.APPOINTMENTS },
  { label: 'Referrals', to: ROUTES.REFERRALS },
  { label: 'Support', to: ROUTES.SUPPORT },
  { label: 'Availability', to: ROUTES.AVAILABILITY },
  { label: 'Vault', to: ROUTES.VAULT },
  { label: 'Profile', to: ROUTES.PROFILE },
];

// Fields that count toward the completeness nudge.
const COMPLETE_KEYS = ['name', 'gender', 'specialization', 'about', 'phone', 'profilePhoto'];

const toDateInput = (d) => (d ? String(d).slice(0, 10) : '');
const normQuals = (list) =>
  (Array.isArray(list) ? list : []).map((q) =>
    typeof q === 'string'
      ? { degree: q, institution: '', year: '' }
      : { degree: q.degree || '', institution: q.institution || '', year: q.year ?? '' }
  );

const toForm = (d) => ({
  name: d?.name || '',
  gender: d?.gender || '',
  dateOfBirth: toDateInput(d?.dateOfBirth),
  specialization: d?.specialization || '',
  experience: d?.experience ?? '',
  about: d?.about || '',
  clinicName: d?.clinicName || '',
  medicalRegistrationNumber: d?.medicalRegistrationNumber || '',
  issuingCouncil: d?.issuingCouncil || '',
  phone: d?.phone || '',
  email: d?.email || '',
  profilePhoto: d?.profilePhoto || '',
  qualifications: normQuals(d?.qualifications),
  languages: Array.isArray(d?.languages) ? d.languages : [],
  fees: {
    clinic: d?.fees?.clinic ?? '',
    video: d?.fees?.video ?? '',
    emergency: d?.fees?.emergency ?? '',
  },
  clinicAddress: {
    line1: d?.clinicAddress?.line1 || '',
    line2: d?.clinicAddress?.line2 || '',
    city: d?.clinicAddress?.city || '',
    state: d?.clinicAddress?.state || '',
    pincode: d?.clinicAddress?.pincode || '',
  },
  location:
    d?.location?.coordinates && (d.location.coordinates[0] || d.location.coordinates[1])
      ? { lng: d.location.coordinates[0], lat: d.location.coordinates[1] }
      : null,
  verificationStatus: d?.verificationStatus || 'not_submitted',
});

const num = (v) => (v === '' || v === null || v === undefined ? undefined : Number(v));

const toPayload = (f) => ({
  name: f.name.trim(),
  gender: f.gender || null,
  dateOfBirth: f.dateOfBirth || null,
  specialization: f.specialization,
  experience: num(f.experience) ?? 0,
  about: f.about,
  clinicName: f.clinicName,
  issuingCouncil: f.issuingCouncil,
  phone: f.phone,
  profilePhoto: f.profilePhoto || null,
  medicalRegistrationNumber: f.medicalRegistrationNumber.trim(),
  qualifications: f.qualifications
    .filter((q) => q.degree && q.degree.trim())
    .map((q) => ({ degree: q.degree.trim(), institution: q.institution || null, year: num(q.year) ?? null })),
  languages: f.languages,
  fees: { clinic: num(f.fees.clinic) ?? 0, video: num(f.fees.video) ?? 0, emergency: num(f.fees.emergency) ?? 0 },
  clinicAddress: f.clinicAddress,
  ...(f.location ? { location: f.location } : {}),
});

const validate = (f) => {
  const e = {};
  if (!f.name || f.name.trim().length < 2) e.name = 'Enter your full name';
  const yrs = Number(f.experience);
  if (f.experience === '' || Number.isNaN(yrs) || yrs < 0 || yrs > 60) e.experience = 'Enter valid years (0–60)';
  if (!f.medicalRegistrationNumber || f.medicalRegistrationNumber.trim().length < 3)
    e.medicalRegistrationNumber = 'Registration number is required';
  ['clinic', 'video', 'emergency'].forEach((k) => {
    const v = f.fees[k];
    if (v !== '' && (Number.isNaN(Number(v)) || Number(v) < 0)) e[`fee_${k}`] = 'Enter a valid amount';
  });
  if (f.clinicAddress.pincode && !/^\d{6}$/.test(f.clinicAddress.pincode)) e.pincode = 'Pincode must be 6 digits';
  return e;
};

// Location picker (Leaflet) is loaded lazily so the map bundle only ships here.
const ClinicMap = lazy(() => import('../features/onboarding/ClinicMap'));

export default function DoctorProfile() {
  const { backendUser } = useAuth();
  const ed = useProfileEditor({ load: getMyDoctor, toForm, toPayload, save: updateDoctorProfile, validate });
  const guard = useUnsavedChanges(ed.dirty);

  if (ed.loading) return <DashboardShell title="Edit Profile" subtitle="" nav={NAV}><LoadingSkeleton /></DashboardShell>;

  if (!ed.record) {
    return (
      <DashboardShell title="Edit Profile" nav={NAV}>
        <FirstTimeNudge to={ROUTES.ONBOARDING} label="Complete doctor onboarding" />
      </DashboardShell>
    );
  }

  const { form, setField, errors } = ed;
  const setFee = (k, v) => setField('fees', { ...form.fees, [k]: v });
  const setAddr = (k, v) => setField('clinicAddress', { ...form.clinicAddress, [k]: v });
  const filled = COMPLETE_KEYS.filter((k) => form[k] && String(form[k]).trim()).length;
  const completeness = Math.round((filled / COMPLETE_KEYS.length) * 100);

  return (
    <DashboardShell title="Edit Profile" subtitle="Keep your public profile and credentials up to date." nav={NAV}>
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
                value={form.profilePhoto}
                onUploaded={(url) => setField('profilePhoto', url)}
                uploadFn={uploadDoctorDoc}
                docType="photo"
                shape="circle"
                label="photo"
              />
              <h3 className="mt-4 font-display text-lg font-semibold tracking-[0.01em] text-obsidian">
                {form.name || 'Your name'}
              </h3>
              <p className="text-sm text-charcoal">{form.specialization || 'Specialization'}</p>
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
          <SectionCard title="Basic Info" description="How you appear to patients.">
            <TextInput label="Full name" required value={form.name} error={errors.name}
              onChange={(e) => setField('name', e.target.value)} />
            <div className="grid gap-5 sm:grid-cols-2">
              <Select label="Gender" placeholder="Select…" options={GENDER_OPTIONS} value={form.gender}
                onChange={(e) => setField('gender', e.target.value)} />
              <TextInput label="Date of birth" type="date" value={form.dateOfBirth}
                onChange={(e) => setField('dateOfBirth', e.target.value)} />
            </div>
            <TagInput label="Languages spoken" values={form.languages}
              onChange={(v) => setField('languages', v)} placeholder="e.g. English, Hindi — press Enter" />
            <TextArea label="About / bio" value={form.about} rows={4}
              hint="A short introduction shown on your public profile."
              onChange={(e) => setField('about', e.target.value)} />
          </SectionCard>

          <SectionCard title="Professional Details" description="Your specialty, experience, and fees.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Select label="Specialization" required placeholder="Select…" options={SPECIALIZATIONS}
                value={form.specialization} onChange={(e) => setField('specialization', e.target.value)} />
              <TextInput label="Years of experience" required type="number" min="0" max="60"
                value={form.experience} error={errors.experience}
                onChange={(e) => setField('experience', e.target.value)} />
            </div>

            <RepeatableCards
              label="Qualifications"
              hint="Add each degree with the institution and year."
              items={form.qualifications}
              onChange={(v) => setField('qualifications', v)}
              blank={{ degree: '', institution: '', year: '' }}
              addLabel="Add qualification"
              renderRow={(q, update) => (
                <div className="grid gap-3 pr-8 sm:grid-cols-[1fr_1fr_100px]">
                  <TextInput label="Degree" value={q.degree} placeholder="MBBS"
                    onChange={(e) => update({ ...q, degree: e.target.value })} />
                  <TextInput label="Institution" value={q.institution} placeholder="AIIMS Delhi"
                    onChange={(e) => update({ ...q, institution: e.target.value })} />
                  <TextInput label="Year" type="number" min="1930" max={new Date().getFullYear()} value={q.year}
                    onChange={(e) => update({ ...q, year: e.target.value })} />
                </div>
              )}
            />

            <div>
              <p className="mb-2 text-sm font-medium text-charcoal">Consultation fees (₹)</p>
              <div className="grid gap-5 sm:grid-cols-3">
                <TextInput label="Clinic" type="number" min="0" value={form.fees.clinic} error={errors.fee_clinic}
                  onChange={(e) => setFee('clinic', e.target.value)} />
                <TextInput label="Video" type="number" min="0" value={form.fees.video} error={errors.fee_video}
                  onChange={(e) => setFee('video', e.target.value)} />
                <TextInput label="Emergency" type="number" min="0" value={form.fees.emergency} error={errors.fee_emergency}
                  onChange={(e) => setFee('emergency', e.target.value)} />
              </div>
            </div>

            <TextInput label="Clinic / hospital affiliation" value={form.clinicName}
              onChange={(e) => setField('clinicName', e.target.value)} />
          </SectionCard>

          <SectionCard
            title="Verification"
            description="Your registration credentials."
            aside={<VerificationPill status={form.verificationStatus} />}
          >
            <TextInput
              label="Medical registration number"
              required
              verified={form.verificationStatus === 'verified'}
              value={form.medicalRegistrationNumber}
              error={errors.medicalRegistrationNumber}
              hint="Changing this will send your profile for re-verification."
              onChange={(e) => setField('medicalRegistrationNumber', e.target.value)}
            />
            <TextInput label="Issuing council" value={form.issuingCouncil}
              onChange={(e) => setField('issuingCouncil', e.target.value)} />
          </SectionCard>

          <SectionCard title="Contact" description="How patients and KnockMedic reach you.">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="Contact number" value={form.phone}
                onChange={(e) => setField('phone', e.target.value)} />
              <TextInput label="Email" value={form.email} disabled
                hint="Email is linked to your account and can't be changed here." />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="Address line 1" value={form.clinicAddress.line1}
                onChange={(e) => setAddr('line1', e.target.value)} />
              <TextInput label="Address line 2" value={form.clinicAddress.line2}
                onChange={(e) => setAddr('line2', e.target.value)} />
              <TextInput label="City" value={form.clinicAddress.city}
                onChange={(e) => setAddr('city', e.target.value)} />
              <TextInput label="State" value={form.clinicAddress.state}
                onChange={(e) => setAddr('state', e.target.value)} />
              <TextInput label="Pincode" value={form.clinicAddress.pincode} error={errors.pincode}
                onChange={(e) => setAddr('pincode', e.target.value)} />
            </div>
            <Suspense fallback={<Skeleton className="h-56 w-full" />}>
              <ClinicMap value={form.location} onChange={(loc) => setField('location', loc)} />
            </Suspense>
          </SectionCard>

          <LinkCard
            title="Availability & schedule"
            body="Manage your working hours, consultation modes, and leave dates."
            to={ROUTES.AVAILABILITY}
            cta="Manage availability"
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
      <h2 className="font-display text-xl font-semibold tracking-[0.01em] text-obsidian">Finish setting up your profile</h2>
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
        <Skeleton className="h-80 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    </div>
  );
}
