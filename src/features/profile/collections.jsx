import { useState } from 'react';
import { FieldLabel } from './primitives';

// ── Repeatable object entries (e.g. qualifications) ──────────────────────────
// Each entry sits in its own subtle card with a Slate remove (x); "Add another"
// is an outlined ghost pill.
export function RepeatableCards({ label, hint, items, onChange, renderRow, blank, addLabel = 'Add another' }) {
  const update = (idx, next) => onChange(items.map((it, i) => (i === idx ? next : it)));
  const remove = (idx) => onChange(items.filter((_, i) => i !== idx));
  const add = () => onChange([...items, { ...blank }]);

  return (
    <div>
      {label && <FieldLabel>{label}</FieldLabel>}
      {hint && <p className="mb-2 text-[13px] text-slate">{hint}</p>}

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={idx} className="relative rounded-xl border border-border bg-cloud-gray/40 p-4">
            <button
              type="button"
              onClick={() => remove(idx)}
              className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-lg text-slate transition hover:bg-white hover:text-obsidian"
              aria-label="Remove"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
            {renderRow(item, (next) => update(idx, next))}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={add}
        className="mt-3 inline-flex items-center gap-1.5 rounded-pill border border-[#e1e9f0] px-4 py-1.5 text-sm font-medium text-charcoal transition hover:border-slate hover:text-obsidian"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
        {addLabel}
      </button>
    </div>
  );
}

// ── Free-text tag list (e.g. languages, accreditations) ──────────────────────
export function TagInput({ label, hint, values, onChange, placeholder = 'Type and press Enter' }) {
  const [draft, setDraft] = useState('');

  const commit = () => {
    const v = draft.trim();
    if (v && !values.includes(v)) onChange([...values, v]);
    setDraft('');
  };
  const remove = (v) => onChange(values.filter((x) => x !== v));

  return (
    <div>
      {label && <FieldLabel>{label}</FieldLabel>}
      <div className="flex flex-wrap gap-2 rounded-xl border border-[#e1e9f0] bg-white p-2 focus-within:border-[#0f77ff]">
        {values.map((v) => (
          <span key={v} className="inline-flex items-center gap-1.5 rounded-pill bg-cloud-gray px-3 py-1 text-sm text-obsidian">
            {v}
            <button type="button" onClick={() => remove(v)} className="text-slate transition hover:text-obsidian" aria-label={`Remove ${v}`}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commit(); }
            else if (e.key === 'Backspace' && !draft && values.length) remove(values[values.length - 1]);
          }}
          onBlur={commit}
          placeholder={values.length ? '' : placeholder}
          className="min-w-[8rem] flex-1 bg-transparent px-1.5 py-1 text-[15px] text-obsidian outline-none placeholder:text-slate"
        />
      </div>
      {hint && <p className="mt-1.5 text-[13px] text-slate">{hint}</p>}
    </div>
  );
}
