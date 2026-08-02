const icons = {
  cyan: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  ),
  primary: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  ),
  amber: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  default: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" />
    </svg>
  ),
  // Rupee glyph for revenue/earnings cards — crisp and unambiguous.
  blue: <span className="text-lg font-bold leading-none">₹</span>,
};

const accentStyles = {
  cyan: { text: 'text-cyan', bg: 'bg-cyan-50', icon: 'text-cyan' },
  primary: { text: 'text-primary', bg: 'bg-primary-lighter', icon: 'text-primary' },
  amber: { text: 'text-amber-500', bg: 'bg-amber-50', icon: 'text-amber-500' },
  // Brand-blue revenue treatment: #2563EB amount, #EFF6FF badge.
  blue: { text: 'text-[#2563EB]', bg: 'bg-[#EFF6FF]', icon: 'text-[#2563EB]' },
  default: { text: 'text-navy', bg: 'bg-surface-tertiary', icon: 'text-text-tertiary' },
};

export default function StatCard({ label, value, hint, accent = 'default' }) {
  const s = accentStyles[accent] || accentStyles.default;
  const radius = accent === 'blue' ? '!rounded-3xl' : '';
  return (
    <div className={`group card card-hoverable p-5 ${radius}`}>
      <div className="flex items-start justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-text-tertiary">{label}</p>
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${s.bg} ${s.icon} transition group-hover:scale-110`}>
          {icons[accent] || icons.default}
        </div>
      </div>
      <p className={`mt-3 text-3xl font-bold tracking-[0.012em] sm:text-4xl ${s.text}`}>
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-text-tertiary">{hint}</p>}
    </div>
  );
}
