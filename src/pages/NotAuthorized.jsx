import PlaceholderShell from '../components/PlaceholderShell';

// Role that isn't part of the doctor/lab web app (e.g. admin, hospital).
// Explicit message — no silent fallback.
export default function NotAuthorized() {
  return (
    <PlaceholderShell
      eyebrow="Access"
      title="This account isn't authorized for the KnockMedic provider portal"
      subtitle="This app is for KnockMedic doctors and lab owners. If you believe this is a mistake, please contact support."
    />
  );
}
