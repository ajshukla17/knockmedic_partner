import { useCallback, useEffect, useRef, useState } from 'react';
import { getOnboardingDraft, saveOnboardingDraft } from '../../lib/doctorApi';
import { SPECIALIZATIONS } from './constants';

const INITIAL = {
  fullName: '',
  registrationDocumentUrl: '',
  degreeCertificateStatus: 'not_submitted', // 'uploaded' | 'skipped' | 'not_submitted'
  medicalRegistrationNumber: '',
  issuingCouncil: '',
  idProofUrl: '',
  governmentIdStatus: 'not_submitted', // 'uploaded' | 'skipped' | 'not_submitted'
  specialization: '',
  experienceYears: '',
  qualificationsText: '',
  clinicAffiliation: '',
  consultationFee: '',
  availabilityPreset: 'weekdays_9_6',
  profilePhotoUrl: '',
  clinicAddress: { line1: '', line2: '', city: '', state: '', pincode: '' },
  location: null,
  agreedToTerms: false,
};

// Per-step validators → return an { field: message } map (empty = valid).
const VALIDATORS = [
  // Step 0 — Identity & Credentials
  (f) => {
    const e = {};
    if (!f.fullName || f.fullName.trim().length < 2) e.fullName = 'Enter your full name';
    if (!f.medicalRegistrationNumber || f.medicalRegistrationNumber.trim().length < 3)
      e.medicalRegistrationNumber = 'Enter your registration number';
    if (!f.issuingCouncil || f.issuingCouncil.trim().length < 2)
      e.issuingCouncil = 'Enter your state council';
    if (!SPECIALIZATIONS.includes(f.specialization)) e.specialization = 'Select a specialization';
    const yrs = Number(f.experienceYears);
    if (f.experienceYears === '' || Number.isNaN(yrs) || yrs < 0 || yrs > 60)
      e.experienceYears = 'Enter valid years (0–60)';
    return e;
  },
  // Step 1 — Practice Details
  (f) => {
    const e = {};
    const fee = Number(f.consultationFee);
    if (f.consultationFee === '' || Number.isNaN(fee) || fee < 0)
      e.consultationFee = 'Enter a valid fee (0 or more)';
    const pin = f.clinicAddress?.pincode;
    if (pin && !/^\d{6}$/.test(pin)) e.pincode = 'Pincode must be 6 digits';
    return e;
  },
  // Step 2 — Agreement
  (f) => {
    const e = {};
    if (!f.agreedToTerms) e.agreedToTerms = 'You must accept the terms to continue';
    return e;
  },
];

export function useOnboardingForm() {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [hydrated, setHydrated] = useState(false);
  const [initialStep, setInitialStep] = useState(0);
  const loadedRef = useRef(false);

  // Prefill from any saved draft (resume-later).
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const draft = await getOnboardingDraft();
        if (active && draft?.data) {
          setForm((prev) => ({ ...prev, ...draft.data }));
          setInitialStep(Math.min(draft.lastStep ?? 0, VALIDATORS.length - 1));
        }
      } catch {
        /* no draft / offline — start fresh */
      } finally {
        if (active) {
          setHydrated(true);
          loadedRef.current = true;
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const setField = useCallback((name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  }, []);

  const validateStep = useCallback(
    (step) => {
      const e = VALIDATORS[step]?.(form) ?? {};
      setErrors(e);
      return Object.keys(e).length === 0;
    },
    [form]
  );

  // Debounced autosave of the whole form to the backend draft.
  const saveDraft = useCallback(
    async (step) => {
      if (!loadedRef.current) return;
      try {
        await saveOnboardingDraft({ data: form, lastStep: step });
      } catch {
        /* non-fatal — autosave is best-effort */
      }
    },
    [form]
  );

  return { form, setField, errors, setErrors, validateStep, saveDraft, hydrated, initialStep };
}
