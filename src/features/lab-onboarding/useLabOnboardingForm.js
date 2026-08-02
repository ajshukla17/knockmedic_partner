import { useCallback, useEffect, useRef, useState } from 'react';
import { getLabDraft, saveLabDraft } from '../../lib/labApi';
import { LAB_TYPES, TEST_CATEGORIES } from './constants';

const INITIAL = {
  labName: '',
  labType: 'Diagnostic Lab',
  ownerName: '',
  registrationNumber: '',
  idProofUrl: '',
  logoUrl: '',
  phone: '',
  email: '',
  website: '',
  address: { line1: '', line2: '', city: '', state: '', pincode: '' },
  location: null,
  accreditationsText: '',
  homeCollectionAvailable: false,
  homeCollectionCharge: '',
  timings: { is24x7: false, open: '07:00', close: '21:00' },
  tests: [{ name: '', category: 'Blood', price: '' }],
  agreedToTerms: false,
};

const VALIDATORS = [
  // Step 0 — Lab Identity
  (f) => {
    const e = {};
    if (!f.labName || f.labName.trim().length < 2) e.labName = 'Enter your lab name';
    if (!LAB_TYPES.includes(f.labType)) e.labType = 'Select a lab type';
    if (!f.ownerName || f.ownerName.trim().length < 2) e.ownerName = 'Enter the owner name';
    if (!f.registrationNumber || f.registrationNumber.trim().length < 3)
      e.registrationNumber = 'Enter your registration/licence number';
    if (!f.idProofUrl) e.idProofUrl = 'Upload an owner government ID';
    return e;
  },
  // Step 1 — Details & Location
  (f) => {
    const e = {};
    const a = f.address || {};
    if (!a.line1 || !a.line1.trim()) e.line1 = 'Address line 1 is required';
    if (!a.city || !a.city.trim()) e.city = 'City is required';
    if (!a.state || !a.state.trim()) e.state = 'State is required';
    if (!a.pincode || !/^\d{6}$/.test(a.pincode)) e.pincode = 'Pincode must be 6 digits';
    if (!f.phone || f.phone.trim().length < 8) e.phone = 'Enter a valid phone number';
    if (f.homeCollectionAvailable) {
      const c = Number(f.homeCollectionCharge);
      if (f.homeCollectionCharge !== '' && (Number.isNaN(c) || c < 0))
        e.homeCollectionCharge = 'Enter a valid charge (0 or more)';
    }
    return e;
  },
  // Step 2 — Catalog & Agreement
  (f) => {
    const e = {};
    const valid = (f.tests || []).filter(
      (t) => t.name && t.name.trim().length >= 2 && TEST_CATEGORIES.includes(t.category) &&
        t.price !== '' && Number(t.price) >= 0
    );
    if (valid.length === 0) e.tests = 'Add at least one test with a name and price';
    if (!f.agreedToTerms) e.agreedToTerms = 'You must accept the terms to continue';
    return e;
  },
];

export function useLabOnboardingForm() {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [hydrated, setHydrated] = useState(false);
  const [initialStep, setInitialStep] = useState(0);
  const loadedRef = useRef(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const draft = await getLabDraft();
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

  const saveDraft = useCallback(
    async (step) => {
      if (!loadedRef.current) return;
      try {
        await saveLabDraft({ data: form, lastStep: step });
      } catch {
        /* best-effort */
      }
    },
    [form]
  );

  return { form, setField, errors, validateStep, saveDraft, hydrated, initialStep };
}
