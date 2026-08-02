const DOCTOR_STEPS = ['Identity & Credentials', 'Practice Details', 'Agreement'];

export default function Stepper({ current, steps = DOCTOR_STEPS }) {
  return (
    <ol className="mb-8 flex items-center gap-2">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex flex-1 items-center gap-2">
            <span
              className={[
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition',
                active ? 'bg-primary text-white shadow-sm' : done ? 'bg-primary/80 text-white' : 'bg-surface-secondary text-text-tertiary ring-1 ring-border',
              ].join(' ')}
            >
              {done ? '✓' : i + 1}
            </span>
            <span className={`hidden text-sm sm:block ${active ? 'font-semibold text-navy' : 'text-text-tertiary'}`}>
              {label}
            </span>
            {i < steps.length - 1 && (
              <span className={`mx-1 hidden h-px flex-1 sm:block ${done ? 'bg-primary/60' : 'bg-border'}`} />
            )}
          </li>
        );
      })}
    </ol>
  );
}
