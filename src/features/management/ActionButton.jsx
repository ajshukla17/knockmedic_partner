// Ink-blue action buttons. Primary = filled Midnight Ink; ghost = Frost-Border
// outline; danger = restrained red. All carry hover / active / disabled states.
const STYLES = {
  primary: 'bg-primary text-white hover:bg-primary-hover active:translate-y-px shadow-sm',
  ghost: 'border border-border text-navy hover:bg-lavender-wash hover:border-mist active:translate-y-px',
  danger: 'border border-red-200 text-red-600 hover:bg-red-50 active:translate-y-px',
};

export default function ActionButton({ tone = 'ghost', disabled, onClick, children }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${STYLES[tone] || STYLES.ghost}`}
    >
      {children}
    </button>
  );
}
