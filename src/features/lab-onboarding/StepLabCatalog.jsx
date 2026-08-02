import { TEST_CATEGORIES } from './constants';

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4 py-2">
      <span className="text-sm text-text-tertiary">{label}</span>
      <span className="text-right text-sm font-medium text-navy">{value || '—'}</span>
    </div>
  );
}

export default function StepLabCatalog({ form, setField, errors }) {
  const tests = form.tests || [];

  const updateTest = (i, key, val) => {
    const next = tests.map((t, idx) => (idx === i ? { ...t, [key]: val } : t));
    setField('tests', next);
  };
  const addTest = () => setField('tests', [...tests, { name: '', category: 'Blood', price: '' }]);
  const removeTest = (i) => setField('tests', tests.filter((_, idx) => idx !== i));

  const validCount = tests.filter(
    (t) => t.name && t.name.trim() && t.price !== '' && Number(t.price) >= 0
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-medium text-navy">
            Initial test catalog <span className="text-red-500">*</span>
          </span>
          <button
            type="button"
            onClick={addTest}
            className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-primary transition hover:bg-primary-lighter"
          >
            + Add test
          </button>
        </div>

        <div className="space-y-3">
          {tests.map((t, i) => (
            <div key={i} className="grid grid-cols-12 items-center gap-2">
              <input
                className="col-span-5 rounded-lg border border-border px-3 py-2 text-sm text-navy outline-none transition placeholder:text-text-tertiary focus:border-primary focus:ring-2 focus:ring-primary/20"
                placeholder="Test name"
                value={t.name}
                onChange={(e) => updateTest(i, 'name', e.target.value)}
              />
              <select
                className="col-span-4 rounded-lg border border-border px-2 py-2 text-sm text-navy outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                value={t.category}
                onChange={(e) => updateTest(i, 'category', e.target.value)}
              >
                {TEST_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                type="number"
                min={0}
                className="col-span-2 rounded-lg border border-border px-2 py-2 text-sm text-navy outline-none transition placeholder:text-text-tertiary focus:border-primary focus:ring-2 focus:ring-primary/20"
                placeholder="₹"
                value={t.price}
                onChange={(e) => updateTest(i, 'price', e.target.value)}
              />
              <button
                type="button"
                onClick={() => removeTest(i)}
                disabled={tests.length === 1}
                className="col-span-1 text-text-tertiary transition hover:text-red-500 disabled:opacity-30"
                aria-label="Remove test"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        {errors.tests && <p className="mt-1 text-xs text-red-600">{errors.tests}</p>}
      </div>

      <div className="rounded-xl border border-border bg-primary-lighter p-5">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-primary">Review</h3>
        <div className="divide-y divide-border">
          <Row label="Lab name" value={form.labName} />
          <Row label="Type" value={form.labType} />
          <Row label="Owner" value={form.ownerName} />
          <Row label="Registration no." value={form.registrationNumber} />
          <Row label="Owner ID" value={form.idProofUrl ? 'Uploaded ✓' : 'Not provided'} />
          <Row label="City" value={form.address?.city} />
          <Row label="Phone" value={form.phone} />
          <Row label="Home collection" value={form.homeCollectionAvailable ? 'Yes' : 'No'} />
          <Row label="Timings" value={form.timings?.is24x7 ? '24x7' : `${form.timings?.open}–${form.timings?.close}`} />
          <Row label="Tests added" value={String(validCount)} />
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
          <span className="font-medium text-primary">Lab Partner Terms of Service</span> and platform
          agreement.
        </span>
      </label>
      {errors.agreedToTerms && <p className="-mt-4 text-xs text-red-600">{errors.agreedToTerms}</p>}
    </div>
  );
}
