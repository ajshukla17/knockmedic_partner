import { useEffect, useState } from 'react';
import { ROUTES } from '../lib/routing';
import { getCatalog, addTest, updateTest, toggleTest, deleteTest } from '../lib/labApi';
import { TEST_CATEGORIES } from '../features/lab-onboarding/constants';
import DashboardShell from '../features/dashboard/DashboardShell';
import TestForm from '../features/catalog/TestForm';
import { formatINR } from '../features/dashboard/money';

const NAV = [
  { label: 'Dashboard', to: ROUTES.LAB_DASHBOARD },
  { label: 'Bookings', to: ROUTES.LAB_BOOKINGS },
  { label: 'Test Catalog', to: ROUTES.TEST_CATALOG },
  { label: 'Availability', to: ROUTES.LAB_AVAILABILITY },
  { label: 'Wallet', to: ROUTES.WALLET },
  { label: 'Profile', to: ROUTES.LAB_PROFILE },
];

export default function TestCatalog() {
  const [tests, setTests] = useState(null); // null = loading
  const [error, setError] = useState('');
  const [category, setCategory] = useState('all');
  const [editing, setEditing] = useState(null); // {} = new, {test} = edit, null = closed
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    try { setTests(await getCatalog()); setError(''); }
    catch (e) { setError(e?.response?.data?.message || 'Could not load your catalog.'); setTests([]); }
  };
  useEffect(() => { load(); }, []);

  const onSubmit = async (payload) => {
    if (editing?._id) await updateTest(editing._id, payload);
    else await addTest(payload);
    setEditing(null);
    await load();
  };

  const onToggle = async (t) => {
    setBusyId(t._id);
    try { await toggleTest(t._id); await load(); } finally { setBusyId(null); }
  };
  const onDelete = async (t) => {
    if (!window.confirm(`Delete "${t.name}" permanently? This cannot be undone.`)) return;
    setBusyId(t._id);
    try { await deleteTest(t._id); await load(); } finally { setBusyId(null); }
  };

  const shown = (tests || []).filter((t) => category === 'all' || t.category === category);
  const activeCount = (tests || []).filter((t) => t.isActive !== false).length;

  return (
    <DashboardShell
      title="Test Catalog"
      subtitle={tests ? `${tests.length} tests · ${activeCount} active` : 'Your test menu'}
      nav={NAV}
      actions={
        <button type="button" onClick={() => setEditing({})}
          className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover">
          + Add test
        </button>
      }
    >
      {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">{error}</div>}

      {/* Category filter */}
      <div className="mb-5 flex flex-wrap gap-1.5">
        {['all', ...TEST_CATEGORIES].map((c) => (
          <button key={c} type="button" onClick={() => setCategory(c)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${category === c ? 'bg-primary text-white' : 'bg-white text-text-secondary ring-1 ring-border hover:text-navy'}`}>
            {c === 'all' ? 'All' : c}
          </button>
        ))}
      </div>

      {tests === null ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-40 animate-pulse rounded-2xl bg-white ring-1 ring-border" />)}
        </div>
      ) : shown.length === 0 ? (
        <div className="rounded-2xl bg-white px-4 py-16 text-center text-sm text-text-tertiary ring-1 ring-border">
          {tests.length === 0 ? 'No tests yet. Add your first test to build your catalog.' : 'No tests in this category.'}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((t) => {
            const disabled = t.isActive === false;
            return (
              <div key={t._id} className={`flex flex-col rounded-2xl bg-white p-5 ring-1 transition ${disabled ? 'opacity-60 ring-border' : 'ring-border hover:shadow-md'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-navy">{t.name}</p>
                    <p className="text-xs text-text-tertiary">{t.category}{t.code ? ` · ${t.code}` : ''}</p>
                  </div>
                  {disabled && <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-500">Hidden</span>}
                </div>

                <div className="mt-3 flex items-baseline gap-2">
                  {t.discountedPrice != null ? (
                    <>
                      <span className="text-lg font-bold text-navy">{formatINR(t.discountedPrice)}</span>
                      <span className="text-sm text-text-tertiary line-through">{formatINR(t.price)}</span>
                    </>
                  ) : (
                    <span className="text-lg font-bold text-navy">{formatINR(t.price)}</span>
                  )}
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-text-secondary">
                  <span className="rounded-full bg-surface-secondary px-2 py-0.5">{t.sampleType || 'Blood'}</span>
                  <span className="rounded-full bg-surface-secondary px-2 py-0.5">{t.reportTimeHours ?? 24}h report</span>
                  {t.homeCollectionAvailable && (
                    <span className="rounded-full bg-primary-lighter px-2 py-0.5 text-primary">
                      Home collection{t.homeCollectionFee > 0 ? ` · +${formatINR(t.homeCollectionFee)}` : ''}
                    </span>
                  )}
                  {t.fastingRequired && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-amber-700">Fasting</span>}
                </div>

                <div className="mt-4 flex gap-2 border-t border-border pt-3">
                  <button type="button" onClick={() => setEditing(t)} className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-navy hover:bg-surface-secondary">Edit</button>
                  <button type="button" onClick={() => onToggle(t)} disabled={busyId === t._id} className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-secondary hover:bg-surface-secondary disabled:opacity-50">
                    {disabled ? 'Enable' : 'Hide'}
                  </button>
                  <button type="button" onClick={() => onDelete(t)} disabled={busyId === t._id} className="ml-auto rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50">Delete</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && <TestForm initial={editing} onClose={() => setEditing(null)} onSubmit={onSubmit} />}
    </DashboardShell>
  );
}
