import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { computeRoute, ROUTES } from '../lib/routing';
import Spinner from './Spinner';

/**
 * Root ("/") dispatcher: sends the user to the right place based on live
 * backend state (role + verificationStatus) and the chosen portal.
 */
export default function RootRedirect() {
  const { user, backendUser, loading, portalIntent } = useAuth();

  if (loading) return <Spinner label="Loading your account..." />;
  if (!user || !backendUser) return <Navigate to={ROUTES.LOGIN} replace />;

  return <Navigate to={computeRoute(backendUser, portalIntent)} replace />;
}
