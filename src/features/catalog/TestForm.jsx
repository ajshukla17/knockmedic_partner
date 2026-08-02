import { useState } from 'react';
import Modal from '../ui/Modal';
import { TEST_CATEGORIES } from '../lab-onboarding/constants';

const inputCls = 'w-full rounded-lg border border-border px-3 py-2 text-sm text-navy outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20';

const toForm = (t) => ({
  name: t?.name || '', code: t?.code || '', category: t?.category || 'Blood',
  description: t?.description || '', price: t?.price ?? '', discountedPrice: t?.discountedPrice ?? '',
  sampleType: t?.sampleType || 'Blood', fastingRequired: !!t?.fastingRequired,
  reportTimeHours: t?.reportTimeHours ?? 24, homeCollectionAvailable: t?.homeCollectionAvailable ?? true,
  homeCollectionFee: t?.homeCollectionFee ? String(t.homeCollectionFee) : '',
  isActive: t?.isActive ?? true,
});

export default function TestForm({ initial, onClose, onSubmit }) {
  const [f, setF] = useState(toForm(initial));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));

  const submit = async () => {
    if (!f.name.trim()) { setError('Test name is required.'); return; }
    const price = Number(f.price);
    if (f.price === '' || Number.isNaN(price) || price < 0) { setError('Price must be 0 or more.'); return; }
    const disc = f.discountedPrice === '' || f.discountedPrice == null ? null : Number(f.discountedPrice);
    if (disc != null && (Number.isNaN(disc) || disc < 0 || disc >= price)) {
      setError('Discounted price must be less than price.'); return;
    }
    // Home collection fee only applies when the toggle is on; blank/0 = free.
    let hcFee = 0;
    if (f.homeCollectionAvailable && f.homeCollectionFee !== '') {
      hcFee = Number(f.homeCollectionFee);
      if (Number.isNaN(hcFee) || hcFee < 0) { setError('Home collection fee must be 0 or more.'); return; }
    }
    setError('');
    setSaving(true);
    try {
      await onSubmit({
        name: f.name.trim(), code: f.code.trim(), category: f.category,
        description: f.description.trim(), price, discountedPrice: disc,
        sampleType: f.sampleType.trim() || 'Blood', fastingRequired: !!f.fastingRequired,
        reportTimeHours: Number(f.reportTimeHours) || 24,
        homeCollectionAvailable: !!f.homeCollectionAvailable,
        homeCollectionFee: f.homeCollectionAvailable ? hcFee : 0,
        isActive: f.isActive,
      });
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not save the test.');
      setSaving(false);
    }
  };

  return (
    <Modal title={initial?._id ? 'Edit test' : 'Add test'} onClose={onClose} maxWidth="max-w-lg">
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-sm font-medium text-navy">Name <span className="text-red-500">*</span></span>
            <input className={inputCls} value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Complete Blood Count" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-navy">Code (optional)</span>
            <input className={inputCls} value={f.code} onChange={(e) => set('code', e.target.value)} placeholder="e.g. CBC" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-navy">Category</span>
            <select className={inputCls} value={f.category} onChange={(e) => set('category', e.target.value)}>
              {TEST_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-navy">Description</span>
          <textarea className={`${inputCls} min-h-16`} value={f.description} onChange={(e) => set('description', e.target.value)} />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-navy">Price (₹) <span className="text-red-500">*</span></span>
            <input type="number" min="0" className={inputCls} value={f.price} onChange={(e) => set('price', e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-navy">Discounted price (₹)</span>
            <input type="number" min="0" className={inputCls} value={f.discountedPrice} onChange={(e) => set('discountedPrice', e.target.value)} placeholder="optional" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-navy">Sample type</span>
            <input className={inputCls} value={f.sampleType} onChange={(e) => set('sampleType', e.target.value)} placeholder="Blood" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-navy">Report time (hours)</span>
            <input type="number" min="0" className={inputCls} value={f.reportTimeHours} onChange={(e) => set('reportTimeHours', e.target.value)} />
          </label>
        </div>

        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-sm text-navy">
            <input type="checkbox" className="h-4 w-4 accent-primary" checked={f.fastingRequired} onChange={(e) => set('fastingRequired', e.target.checked)} />
            Fasting required
          </label>
          <label className="flex items-center gap-2 text-sm text-navy">
            <input type="checkbox" className="h-4 w-4 accent-primary" checked={f.homeCollectionAvailable} onChange={(e) => set('homeCollectionAvailable', e.target.checked)} />
            Home collection available
          </label>
        </div>

        {f.homeCollectionAvailable && (
          <label className="block rounded-lg bg-surface-secondary p-3">
            <span className="mb-1 block text-sm font-medium text-navy">Home collection fee (₹)</span>
            <input type="number" min="0" className={inputCls} value={f.homeCollectionFee}
              onChange={(e) => set('homeCollectionFee', e.target.value)} placeholder="0 (free)" />
            <span className="mt-1 block text-xs text-text-tertiary">Added on top of the test price when the patient chooses home collection. Leave blank or 0 for free. Applied once per booking (highest across selected tests).</span>
          </label>
        )}
      </div>

      {error && <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">{error}</div>}

      <div className="mt-6 flex justify-end gap-2">
        <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 font-medium text-text-secondary hover:bg-surface-secondary">Cancel</button>
        <button type="button" onClick={submit} disabled={saving}
          className="rounded-xl bg-primary px-6 py-2.5 font-medium text-white shadow-sm transition hover:bg-primary-hover disabled:opacity-60">
          {saving ? 'Saving…' : initial?._id ? 'Save changes' : 'Add test'}
        </button>
      </div>
    </Modal>
  );
}
