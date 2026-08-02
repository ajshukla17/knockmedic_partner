export default function FilterTabs({ tabs, value, onChange }) {
  return (
    <div className="mb-5 inline-flex flex-wrap gap-1 rounded-lg bg-cloud-gray p-1 ring-1 ring-border">
      {tabs.map((t) => (
        <button
          key={t.value}
          type="button"
          onClick={() => onChange(t.value)}
          className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition focus-visible:outline-none ${
            value === t.value
              ? 'bg-primary text-white shadow-sm'
              : 'text-text-secondary hover:bg-white hover:text-navy'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
