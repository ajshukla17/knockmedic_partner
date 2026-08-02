import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import RootRedirect from './components/RootRedirect';
import Spinner from './components/Spinner';
import { ROUTES } from './lib/routing';

// Route-based code splitting — every page is lazy.
const Login = lazy(() => import('./pages/Login'));
const Onboarding = lazy(() => import('./pages/Onboarding'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Appointments = lazy(() => import('./pages/Appointments'));
const Wallet = lazy(() => import('./pages/Wallet'));
const Vault = lazy(() => import('./pages/Vault'));
const LabWallet = lazy(() => import('./pages/LabWallet'));
const Availability = lazy(() => import('./pages/Availability'));
const LabOnboarding = lazy(() => import('./pages/LabOnboarding'));
const LabDashboard = lazy(() => import('./pages/LabDashboard'));
const LabBookings = lazy(() => import('./pages/LabBookings'));
const TestCatalog = lazy(() => import('./pages/TestCatalog'));
const DoctorProfile = lazy(() => import('./pages/DoctorProfile'));
const VideoConsult = lazy(() => import('./pages/VideoConsult'));
const Referrals = lazy(() => import('./pages/Referrals'));
const Support = lazy(() => import('./pages/Support'));
const AdminSupport = lazy(() => import('./pages/AdminSupport'));
const LabProfile = lazy(() => import('./pages/LabProfile'));
const LabAvailability = lazy(() => import('./pages/LabAvailability'));
const Features = lazy(() => import('./pages/marketing/Features'));
const Security = lazy(() => import('./pages/marketing/Security'));
const Help = lazy(() => import('./pages/marketing/Help'));
const Privacy = lazy(() => import('./pages/marketing/Privacy'));
const Terms = lazy(() => import('./pages/marketing/Terms'));
const NotAuthorized = lazy(() => import('./pages/NotAuthorized'));

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<Spinner />}>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path={ROUTES.LOGIN} element={<Login />} />

            {/* Public marketing pages (no auth) */}
            <Route path={ROUTES.FEATURES} element={<Features />} />
            <Route path={ROUTES.SECURITY} element={<Security />} />
            <Route path={ROUTES.HELP} element={<Help />} />
            <Route path={ROUTES.PRIVACY} element={<Privacy />} />
            <Route path={ROUTES.TERMS} element={<Terms />} />

            <Route
              path={ROUTES.ONBOARDING}
              element={<ProtectedRoute allow={[ROUTES.ONBOARDING]}><Onboarding /></ProtectedRoute>}
            />
            <Route
              path={ROUTES.DASHBOARD}
              element={<ProtectedRoute allow={[ROUTES.DASHBOARD]}><Dashboard /></ProtectedRoute>}
            />
            <Route
              path={ROUTES.APPOINTMENTS}
              element={<ProtectedRoute allow={[ROUTES.DASHBOARD]}><Appointments /></ProtectedRoute>}
            />
            <Route
              path={ROUTES.WALLET}
              element={<ProtectedRoute allow={[ROUTES.LAB_DASHBOARD]}><LabWallet /></ProtectedRoute>}
            />
            <Route
              path={ROUTES.AVAILABILITY}
              element={<ProtectedRoute allow={[ROUTES.DASHBOARD]}><Availability /></ProtectedRoute>}
            />
            <Route
              path={ROUTES.VAULT}
              element={<ProtectedRoute allow={[ROUTES.DASHBOARD]}><Vault /></ProtectedRoute>}
            />
            <Route
              path={ROUTES.PROFILE}
              element={<ProtectedRoute allow={[ROUTES.DASHBOARD]}><DoctorProfile /></ProtectedRoute>}
            />
            <Route
              path={`${ROUTES.VIDEO_CONSULT}/:appointmentId`}
              element={<ProtectedRoute allow={[ROUTES.DASHBOARD]}><VideoConsult /></ProtectedRoute>}
            />
            <Route
              path={ROUTES.REFERRALS}
              element={<ProtectedRoute allow={[ROUTES.DASHBOARD]}><Referrals /></ProtectedRoute>}
            />
            <Route
              path={ROUTES.SUPPORT}
              element={<ProtectedRoute allow={[ROUTES.DASHBOARD]}><Support /></ProtectedRoute>}
            />
            <Route
              path={ROUTES.ADMIN_SUPPORT}
              element={<ProtectedRoute allow={[ROUTES.ADMIN_SUPPORT]}><AdminSupport /></ProtectedRoute>}
            />
            <Route
              path={ROUTES.LAB_PROFILE}
              element={<ProtectedRoute allow={[ROUTES.LAB_DASHBOARD]}><LabProfile /></ProtectedRoute>}
            />
            <Route
              path={ROUTES.LAB_AVAILABILITY}
              element={<ProtectedRoute allow={[ROUTES.LAB_DASHBOARD]}><LabAvailability /></ProtectedRoute>}
            />
            <Route
              path={ROUTES.LAB_ONBOARDING}
              element={<ProtectedRoute allow={[ROUTES.LAB_ONBOARDING]}><LabOnboarding /></ProtectedRoute>}
            />
            <Route
              path={ROUTES.LAB_DASHBOARD}
              element={<ProtectedRoute allow={[ROUTES.LAB_DASHBOARD]}><LabDashboard /></ProtectedRoute>}
            />
            <Route
              path={ROUTES.LAB_BOOKINGS}
              element={<ProtectedRoute allow={[ROUTES.LAB_DASHBOARD]}><LabBookings /></ProtectedRoute>}
            />
            <Route
              path={ROUTES.TEST_CATALOG}
              element={<ProtectedRoute allow={[ROUTES.LAB_DASHBOARD]}><TestCatalog /></ProtectedRoute>}
            />
            <Route
              path={ROUTES.NOT_AUTHORIZED}
              element={<ProtectedRoute allow={[ROUTES.NOT_AUTHORIZED]}><NotAuthorized /></ProtectedRoute>}
            />

            <Route path="*" element={<RootRedirect />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
