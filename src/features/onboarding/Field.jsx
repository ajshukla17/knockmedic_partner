export function FieldWrap({ label, required, error, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-navy">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-text-tertiary">{hint}</span>}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

const baseInput =
  'w-full rounded-xl border px-4 py-2.5 text-navy outline-none transition placeholder:text-text-tertiary focus:ring-2';
const okBorder = 'border-border focus:border-primary focus:ring-primary/20';
const errBorder = 'border-red-400 focus:border-red-500 focus:ring-red-200';

export function TextField({ label, required, error, hint, list, ...props }) {
  return (
    <FieldWrap label={label} required={required} error={error} hint={hint}>
      <input
        list={list}
        className={`${baseInput} ${error ? errBorder : okBorder}`}
        {...props}
      />
    </FieldWrap>
  );
}

export function NumberField({ label, required, error, hint, ...props }) {
  return (
    <FieldWrap label={label} required={required} error={error} hint={hint}>
      <input
        type="number"
        className={`${baseInput} ${error ? errBorder : okBorder}`}
        {...props}
      />
    </FieldWrap>
  );
}

export function SelectField({ label, required, error, hint, options, placeholder, ...props }) {
  return (
    <FieldWrap label={label} required={required} error={error} hint={hint}>
      <select className={`${baseInput} ${error ? errBorder : okBorder}`} {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => {
          const value = typeof o === 'string' ? o : o.value;
          const text = typeof o === 'string' ? o : o.label;
          return (
            <option key={value} value={value}>
              {text}
            </option>
          );
        })}
      </select>
    </FieldWrap>
  );
}
