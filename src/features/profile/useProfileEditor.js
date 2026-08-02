import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/**
 * Shared Edit-Profile state engine for both panels.
 *
 *  load()            -> fetch the current record (doctor|lab) or null
 *  toForm(record)    -> initial editable form object
 *  toPayload(form)   -> API payload for the PATCH
 *  save(payload)     -> resolves { …, reverificationTriggered }
 *  validate(form)    -> { field: message } map (optional)
 *
 * Tracks a JSON snapshot to derive `dirty`, exposes inline `errors`, a transient
 * `success` banner, and `reverif` when a verified field change re-triggered
 * verification. Explicit Save (no autosave) — drafts are onboarding-only.
 */
export function useProfileEditor({ load, toForm, toPayload, save, validate }) {
  const [record, setRecord] = useState(null);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [success, setSuccess] = useState('');
  const [reverif, setReverif] = useState(false);
  const [errors, setErrors] = useState({});
  const snapshotRef = useRef('');
  const successTimer = useRef(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const rec = await load();
        if (!active) return;
        setRecord(rec);
        const initial = toForm(rec);
        setForm(initial);
        snapshotRef.current = JSON.stringify(initial);
      } catch (err) {
        if (active) setLoadError(err?.response?.data?.message || 'Could not load your profile.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => clearTimeout(successTimer.current), []);

  const dirty = useMemo(
    () => (form ? JSON.stringify(form) !== snapshotRef.current : false),
    [form]
  );

  const setField = useCallback((key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
    setSuccess('');
  }, []);

  const discard = useCallback(() => {
    setForm(JSON.parse(snapshotRef.current));
    setErrors({});
    setSaveError('');
  }, []);

  const doSave = useCallback(async () => {
    setSaveError('');
    const v = validate ? validate(form) : {};
    if (v && Object.keys(v).length) {
      setErrors(v);
      setSaveError('Please fix the highlighted fields.');
      return;
    }
    setSaving(true);
    try {
      const res = await save(toPayload(form));
      const nextRec = res?.doctor || res?.lab || record;
      setRecord(nextRec);
      const fresh = toForm(nextRec);
      setForm(fresh);
      snapshotRef.current = JSON.stringify(fresh);
      setReverif(!!res?.reverificationTriggered);
      setSuccess(res?.reverificationTriggered
        ? 'Saved. Your registration number changed, so your profile is now pending re-verification.'
        : 'Your changes have been saved.');
      clearTimeout(successTimer.current);
      successTimer.current = setTimeout(() => setSuccess(''), 6000);
    } catch (err) {
      setSaveError(err?.response?.data?.message || 'Could not save your changes. Please try again.');
    } finally {
      setSaving(false);
    }
  }, [form, validate, save, toForm, toPayload, record]);

  return {
    record, form, setForm, setField, loading, loadError,
    saving, saveError, success, reverif, errors, setErrors,
    dirty, discard, save: doSave,
  };
}
