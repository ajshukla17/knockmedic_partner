import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { computeRoute, ROUTES } from '../lib/routing';
import Spinner from './Spinner';

/**
 * Guards a page. Redirects unauthenticated users to /login.
 *
 * Optional `allow` list restricts which computed destinations may view this
 * page -- if the user's real backend state (+ chosen portal) routes elsewhere,
 * we bounce them there. Keeps a returning doctor out of /onboarding, a lab user
 * out of the doctor flow, etc., every render, from backend state (no local flags).
 */
export default function ProtectedRoute({ children, allow }) {
  const { user, backendUser, loading, portalIntent } = useAuth();

  if (loading) return <Spinner label="Checking your session..." />;

  if (!user || !backendUser) return <Navigate to={ROUTES.LOGIN} replace />;

  const destination = computeRoute(backendUser, portalIntent);
  if (allow && !allow.includes(destination)) {
    return <Navigate to={destination} replace />;
  }

  return children;
}
