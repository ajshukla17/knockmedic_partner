import { useEffect, useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogoMark } from '../components/Logo';
import { ROUTES } from '../lib/routing';
import { completeLabOnboarding } from '../lib/labApi';
import Spinner from '../components/Spinner';
import Stepper from '../features/onboarding/Stepper';
import StepLabIdentity from '../features/lab-onboarding/StepLabIdentity';
import StepLabDetails from '../features/lab-onboarding/StepLabDetails';
import StepLabCatalog from '../features/lab-onboarding/StepLabCatalog';
import { useLabOnboardingForm } from '../features/lab-onboarding/useLabOnboardingForm';
import { LAB_STEPS } from '../features/lab-onboarding/constants';

const LAST_STEP = 2;

export default function LabOnboarding() {
  const navigate = useNavigate();
  const { backendUser, refreshBackendUser, signOut } = useAuth();
  const { form, setField, errors, validateStep, saveDraft, hydrated, initialStep } =
    useLabOnboardingForm();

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
    if (hydrated && !form.ownerName && backendUser?.name && backendUser.name !== 'KnockMedic User') {
      setField('ownerName', backendUser.name);
    }
  }, [hydrated]);

  if (backendUser?.role === 'lab') return <Navigate to={ROUTES.LAB_DASHBOARD} replace />;
  if (!hydrated) return <Spinner label="Loading your onboarding..." />;

  const goNext = () => {
    if (!validateStep(step)) return;
    const next = Math.min(step + 1, LAST_STEP);
    setStep(next);
    saveDraft(next);
  };
  const goBack = () => setStep((s) => Math.max(s - 1, 0));

  const buildPayload = () => {
    const validTests = (form.tests || [])
      .filter((t) => t.name && t.name.trim() && t.price !== '')
      .map((t) => ({ name: t.name.trim(), category: t.category, price: Number(t.price) || 0 }));
    return {
      labName: form.labName.trim(),
      ownerName: form.ownerName.trim(),
      labType: form.labType,
      registrationNumber: form.registrationNumber.trim(),
      accreditations: (form.accreditationsText || '')
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      idProofUrl: form.idProofUrl || '',
      logoUrl: form.logoUrl || '',
      phone: form.phone.trim(),
      email: form.email || '',
      website: form.website || '',
      address: form.address,
      ...(form.location ? { location: form.location } : {}),
      homeCollectionAvailable: !!form.homeCollectionAvailable,
      homeCollectionCharge: Number(form.homeCollectionCharge) || 0,
      timings: form.timings,
      tests: validTests,
      agreedToTerms: !!form.agreedToTerms,
    };
  };

  const handleSubmit = async () => {
    if (!validateStep(LAST_STEP)) return;
    setSubmitError('');
    setSubmitting(true);
    try {
      await completeLabOnboarding(buildPayload());
      await refreshBackendUser();
      navigate(ROUTES.LAB_DASHBOARD, { replace: true });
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
          <h1 className="text-2xl font-bold tracking-[0.012em] text-navy sm:text-3xl">Complete your lab's profile</h1>
          <p className="mt-1 text-sm text-text-tertiary">
            Set up your lab and test catalog to start receiving bookings.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-xl ring-1 ring-border sm:p-8">
          <Stepper current={step} steps={LAB_STEPS} />

          {step === 0 && <StepLabIdentity form={form} setField={setField} errors={errors} />}
          {step === 1 && <StepLabDetails form={form} setField={setField} errors={errors} />}
          {step === 2 && <StepLabCatalog form={form} setField={setField} errors={errors} />}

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
