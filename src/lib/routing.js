/**
 * Single source of truth for post-auth routing, derived from the backend
 * record returned by /auth/firebase (role + verificationStatus) and the portal
 * the user chose on the login screen (doctor vs lab).
 *
 * Re-evaluated on EVERY login/cold-start from the backend's real state -- never
 * a local "already onboarded" flag -- so it stays correct across devices.
 *
 * Role model (backend user.model.js): a brand-new sign-in is 'patient'. Role
 * only upgrades to 'doctor'/'lab' after the matching onboarding completes. So
 * for a fresh 'patient' account we use the chosen portal to decide WHICH
 * onboarding to show. Once the role is set, the role always wins (a returning
 * doctor/lab can't be sent to the wrong portal).
 *
 * verificationStatus lifecycle: not_submitted -> pending -> verified | rejected.
 * 'not_submitted' means no provider profile exists yet = first login.
 */
export const ROUTES = {
  LOGIN: '/login',
  ONBOARDING: '/onboarding',
  DASHBOARD: '/dashboard',
  LAB_ONBOARDING: '/lab-onboarding',
  LAB_DASHBOARD: '/lab-dashboard',
  NOT_AUTHORIZED: '/not-authorized',
  APPOINTMENTS: '/appointments',
  WALLET: '/wallet',
  AVAILABILITY: '/availability',
  VAULT: '/vault',
  LAB_BOOKINGS: '/bookings',
  TEST_CATALOG: '/test-catalog',
  PROFILE: '/profile',
  LAB_PROFILE: '/lab-profile',
  LAB_AVAILABILITY: '/lab-availability',
  VIDEO_CONSULT: '/consult',
  REFERRALS: '/referrals',
  SUPPORT: '/support',
  ADMIN_SUPPORT: '/admin/support',
  FEATURES: '/features',
  SECURITY: '/security',
  HELP: '/help',
  PRIVACY: '/privacy',
  TERMS: '/terms',
};

export const PORTALS = { DOCTOR: 'doctor', LAB: 'lab' };

const isFirstProviderLogin = (verificationStatus) =>
  !verificationStatus || verificationStatus === 'not_submitted';

export function computeRoute(backendUser, portalIntent) {
  if (!backendUser) return ROUTES.LOGIN;

  const { role, verificationStatus } = backendUser;

  switch (role) {
    case 'lab':
      return isFirstProviderLogin(verificationStatus)
        ? ROUTES.LAB_ONBOARDING
        : ROUTES.LAB_DASHBOARD;

    case 'doctor':
      return isFirstProviderLogin(verificationStatus)
        ? ROUTES.ONBOARDING
        : ROUTES.DASHBOARD;

    // Fresh account not yet upgraded -- the chosen portal decides which
    // onboarding to show. Defaults to the doctor portal if nothing was picked.
    case 'patient':
      return portalIntent === PORTALS.LAB ? ROUTES.LAB_ONBOARDING : ROUTES.ONBOARDING;

    // Admins get the support inbox hosted inside this app.
    case 'admin':
      return ROUTES.ADMIN_SUPPORT;

    // hospital / ambulance_driver etc. -- not part of this app.
    default:
      return ROUTES.NOT_AUTHORIZED;
  }
}
