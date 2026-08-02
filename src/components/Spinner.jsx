export default function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-surface-secondary">
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 rounded-full border-4 border-primary-light" />
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-primary" />
      </div>
      <p className="text-sm font-medium text-text-tertiary">{label}</p>
    </div>
  );
}
