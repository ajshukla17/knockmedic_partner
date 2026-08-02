import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROUTES } from '../lib/routing';
import { completeOnboarding } from '../lib/doctorApi';
import Spinner from '../components/Spinner';
import Stepper from '../features/onboarding/Stepper';
import StepIdentity from '../features/onboarding/StepIdentity';
import StepPractice from '../features/onboarding/StepPractice';
import StepAgreement from '../features/onboarding/StepAgreement';
import { useOnboardingForm } from '../features/onboarding/useOnboardingForm';
import { LogoMark } from '../components/Logo';

const LAST_STEP = 2;

export default function Onboarding() {
  const navigate = useNavigate();
  const { backendUser, refreshBackendUser, signOut } = useAuth();
  const { form, setField, errors, validateStep, saveDraft, hydrated, initialStep } =
    useOnboardingForm();

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [stepInit, setStepInit] = useState(false);

  useEffect(() => {
    if (hydrated && !stepInit) {
      setStep(initialStep);
      setStepInit(true);
    }
  }, [hydrated, initialStep, stepInit]);

  useEffect(() => {
    if (hydrated && !form.fullName && backendUser?.name && backendUser.name !== 'KnockMedic User') {
      setField('fullName', backendUser.name);
    }
  }, [hydrated]);

  // NOTE: routing is owned solely by ProtectedRoute + computeRoute (single source
  // of truth, from backend state). We must NOT re-decide the route here — a doctor
  // with verificationStatus 'not_submitted' legitimately belongs on this page, and
  // redirecting them to /dashboard caused an /onboarding <-> /dashboard ping-pong
  // (each remount re-fired GET /doctors/onboarding/draft, dozens/sec). A verified
  // doctor never reaches this component because ProtectedRoute redirects first.
  if (!hydrated) return <Spinner label="Loading your onboarding..." />;

  const goNext = async () => {
    if (!validateStep(step)) return;
    const next = Math.min(step + 1, LAST_STEP);
    setStep(next);
    saveDraft(next);
  };

  const goBack = () => setStep((s) => Math.max(s - 1, 0));

  const buildPayload = () => {
    const addr = form.clinicAddress || {};
    const hasAddr = Object.values(addr).some((v) => v && v.trim());
    return {
      fullName: form.fullName.trim(),
      specialization: form.specialization,
      medicalRegistrationNumber: form.medicalRegistrationNumber.trim(),
      issuingCouncil: form.issuingCouncil.trim(),
      experienceYears: Number(form.experienceYears),
      qualifications: (form.qualificationsText || '')
        .split(',')
        .map((q) => q.trim())
        .filter(Boolean),
      registrationDocumentUrl: form.registrationDocumentUrl || '',
      degreeCertificateStatus: form.degreeCertificateStatus || (form.registrationDocumentUrl ? 'uploaded' : 'skipped'),
      idProofUrl: form.idProofUrl || '',
      governmentIdStatus: form.governmentIdStatus || (form.idProofUrl ? 'uploaded' : 'skipped'),
      profilePhotoUrl: form.profilePhotoUrl || '',
      clinicAffiliation: form.clinicAffiliation || '',
      consultationFee: Number(form.consultationFee) || 0,
      ...(hasAddr ? { clinicAddress: addr } : {}),
      ...(form.location ? { location: form.location } : {}),
      availabilityPreset: form.availabilityPreset,
      agreedToTerms: !!form.agreedToTerms,
    };
  };

  const handleSubmit = async () => {
    if (!validateStep(LAST_STEP)) return;
    setSubmitError('');
    setSubmitting(true);
    try {
      await completeOnboarding(buildPayload());
      await refreshBackendUser();
      navigate(ROUTES.DASHBOARD, { replace: true });
    } catch (err) {
      setSubmitError(
        err?.response?.data?.message || 'Could not submit onboarding. Please try again.'
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-secondary">
      <header className="sticky top-0 z-30 border-b border-border bg-white/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <LogoMark className="h-9 w-9" />
            <span className="font-semibold text-navy">KnockMedic</span>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-text-secondary transition hover:border-primary/30 hover:bg-primary-lighter hover:text-primary"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-[0.012em] text-navy sm:text-3xl">Complete your profile</h1>
          <p className="mt-1 text-sm text-text-tertiary">
            A few details to set up your KnockMedic doctor account.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-xl ring-1 ring-border sm:p-8">
          <Stepper current={step} />

          {step === 0 && <StepIdentity form={form} setField={setField} errors={errors} />}
          {step === 1 && <StepPractice form={form} setField={setField} errors={errors} />}
          {step === 2 && <StepAgreement form={form} setField={setField} errors={errors} />}

          {submitError && (
            <div className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">
              {submitError}
            </div>
          )}

          <div className="mt-8 flex items-center justify-between">
            <button
              type="button"
              onClick={goBack}
              disabled={step === 0 || submitting}
              className="rounded-xl px-4 py-2.5 font-medium text-text-secondary transition hover:bg-surface-secondary disabled:opacity-40"
            >
              Back
            </button>

            {step < LAST_STEP ? (
              <button
                type="button"
                onClick={goNext}
                className="rounded-xl bg-primary px-6 py-2.5 font-medium text-white shadow-sm transition hover:bg-primary-hover"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="rounded-xl bg-primary px-6 py-2.5 font-medium text-white shadow-sm transition hover:bg-primary-hover disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit & continue'}
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
