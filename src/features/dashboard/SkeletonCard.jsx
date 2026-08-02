export default function SkeletonCard({ className = 'h-28' }) {
  return (
    <div
      className={`animate-pulse rounded-2xl bg-gradient-to-r from-surface-secondary via-border-light to-surface-secondary bg-[length:200%_100%] ${className}`}
      style={{ animation: 'shimmer 1.5s ease-in-out infinite' }}
    />
  );
}

export function SkeletonLine({ className = 'h-4 w-24' }) {
  return (
    <div
      className={`animate-pulse rounded bg-border-light ${className}`}
      style={{ animation: 'shimmer 1.5s ease-in-out infinite' }}
    />
  );
}
