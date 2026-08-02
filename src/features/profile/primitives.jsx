// Shared Edit-Profile primitives — Letters design system.
// Inputs: 12px radius, 1px border #e1e9f0, darken to #0f77ff on focus, no red
// borders on error (restrained muted-red text only). Section cards: white
// surface, 18px radius, generous padding, --shadow-xl.

const inputBase =
  'w-full rounded-xl border border-[#e1e9f0] bg-white px-3.5 py-2.5 text-[15px] text-obsidian ' +
  'outline-none transition-colors placeholder:text-slate focus:border-[#0f77ff] disabled:cursor-not-allowed ' +
  'disabled:bg-cloud-gray disabled:text-charcoal';

export function SectionCard({ title, description, aside, children }) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-xl ring-1 ring-border/60 sm:p-10">
      {(title || aside) && (
        <div className="mb-6 flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-[0.014em] text-obsidian sm:text-2xl">
              {title}
            </h2>
            {description && <p className="mt-1 text-sm text-charcoal">{description}</p>}
          </div>
          {aside}
        </div>
      )}
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export function FieldLabel({ children, required, verified }) {
  return (
    <span className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-charcoal">
      {children}
      {required && <span className="text-slate">*</span>}
      {verified && <VerifiedCheck />}
    </span>
  );
}

function ErrorText({ children }) {
  if (!children) return null;
  return <span className="mt-1.5 block text-[13px] text-[#c0533f]">{children}</span>;
}

export function Field({ label, required, verified, error, hint, children }) {
  return (
    <label className="block">
      {label && <FieldLabel required={required} verified={verified}>{label}</FieldLabel>}
      {children}
      {hint && !error && <span className="mt-1.5 block text-[13px] text-slate">{hint}</span>}
      <ErrorText>{error}</ErrorText>
    </label>
  );
}

export function TextInput({ label, required, verified, error, hint, className = '', ...props }) {
  return (
    <Field label={label} required={required} verified={verified} error={error} hint={hint}>
      <input className={`${inputBase} ${className}`} {...props} />
    </Field>
  );
}

export function TextArea({ label, required, error, hint, rows = 4, className = '', ...props }) {
  return (
    <Field label={label} required={required} error={error} hint={hint}>
      <textarea rows={rows} className={`${inputBase} resize-y ${className}`} {...props} />
    </Field>
  );
}

export function Select({ label, required, verified, error, hint, options, placeholder, className = '', ...props }) {
  return (
    <Field label={label} required={required} verified={verified} error={error} hint={hint}>
      <select className={`${inputBase} ${className}`} {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => {
          const value = typeof o === 'string' ? o : o.value;
          const text = typeof o === 'string' ? o : o.label;
          return <option key={value} value={value}>{text}</option>;
        })}
      </select>
    </Field>
  );
}

// Small Surgical-Blue check next to a verified field's label.
export function VerifiedCheck() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="text-surgical-blue" aria-label="Verified">
      <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.12" />
      <path d="M8 12.5l2.5 2.5L16 9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// "Pending re-verification" / "Verified" pill placed next to the affected field.
export function VerificationPill({ status }) {
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-pill bg-sky-tint px-3 py-1 text-xs font-medium text-obsidian">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
        </svg>
        Pending re-verification
      </span>
    );
  }
  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-pill bg-[#f3e0dc] px-3 py-1 text-xs font-medium text-obsidian">
        Verification rejected
      </span>
    );
  }
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-pill bg-cloud-gray px-3 py-1 text-xs font-medium text-charcoal">
        <VerifiedCheck /> Verified
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-pill bg-cloud-gray px-3 py-1 text-xs font-medium text-charcoal">
      Not submitted
    </span>
  );
}

// Loading skeleton block.
export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-xl bg-cloud-gray ${className}`} />;
}
