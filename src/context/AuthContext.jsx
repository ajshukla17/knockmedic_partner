import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithPhoneNumber,
  signOut as fbSignOut,
} from 'firebase/auth';
import { auth, googleProvider, getRecaptchaVerifier, resetRecaptcha } from '../lib/firebase';
import apiClient, { setOnSessionExpired } from '../lib/apiClient';
import { tokenStore } from '../lib/tokenStore';

const AuthContext = createContext(null);

// Non-sensitive UI preference (which portal the user picked at login). Stored in
// sessionStorage so it survives the OAuth popup and a refresh; NOT an auth token.
const PORTAL_KEY = 'drlab.portal';
const readPortal = () => {
  try {
    return sessionStorage.getItem(PORTAL_KEY);
  } catch {
    return null;
  }
};

// Turn a sync failure into something the user can act on.
const friendlySyncError = (err) => {
  if (err?.response) {
    return err.response.data?.message || `Server error (${err.response.status}).`;
  }
  // No response = never reached the server (server down, wrong URL, or CORS).
  return 'Could not reach the KnockMedic server. Check that the backend is running ' +
    'and that this app’s origin is allowed by the backend CORS/ALLOWED_ORIGINS setting.';
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);            // Firebase user
  const [firebaseToken, setFirebaseToken] = useState(null);
  const [backendUser, setBackendUser] = useState(null); // record from /auth/firebase
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);  // surfaced backend-sync failure
  const [portalIntent, setPortalIntentState] = useState(readPortal); // 'doctor' | 'lab' | null

  const confirmationRef = useRef(null); // holds phone-auth confirmation result

  const clearAuthError = useCallback(() => setAuthError(null), []);

  // Persist the chosen portal so it survives popup + refresh.
  const setPortalIntent = useCallback((value) => {
    setPortalIntentState(value);
    try {
      if (value) sessionStorage.setItem(PORTAL_KEY, value);
      else sessionStorage.removeItem(PORTAL_KEY);
    } catch {
      /* ignore storage errors */
    }
  }, []);

  // Exchange a Firebase user for backend tokens + record via /auth/firebase.
  const syncWithBackend = useCallback(async (firebaseUser) => {
    const idToken = await firebaseUser.getIdToken(true);
    setFirebaseToken(idToken);

    const res = await apiClient.post('/auth/firebase', { idToken });
    const { accessToken, refreshToken, user: dbUser } = res.data?.data ?? {};

    // Tokens held in memory ONLY (see tokenStore).
    tokenStore.set({ accessToken, refreshToken });
    setBackendUser(dbUser ?? null);
    setAuthError(null);
    return dbUser ?? null;
  }, []);

  // Clean local session (used by sign-out and on refresh-token expiry).
  const clearSession = useCallback(async () => {
    tokenStore.clear();
    setBackendUser(null);
    setFirebaseToken(null);
    setUser(null);
    try {
      await fbSignOut(auth);
    } catch {
      /* ignore */
    }
  }, []);

  // Re-fetch the backend user record (role + verificationStatus may have changed,
  // e.g. right after completing onboarding) without a full re-auth.
  const refreshBackendUser = useCallback(async () => {
    const res = await apiClient.get('/auth/me');
    const dbUser = res.data?.data?.user ?? null;
    setBackendUser(dbUser);
    return dbUser;
  }, []);

  // Retry the backend handshake for the currently signed-in Firebase user.
  const retrySync = useCallback(async () => {
    if (!auth.currentUser) return null;
    setAuthError(null);
    try {
      return await syncWithBackend(auth.currentUser);
    } catch (err) {
      setAuthError(friendlySyncError(err));
      return null;
    }
  }, [syncWithBackend]);

  // Wire the apiClient's "refresh failed" path into React state.
  useEffect(() => {
    setOnSessionExpired(async () => {
      await clearSession();
    });
    return () => setOnSessionExpired(null);
  }, [clearSession]);

  // Firebase auth-state listener: on sign-in, sync with backend; on sign-out, clear.
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          setUser(firebaseUser);
          await syncWithBackend(firebaseUser);
        } else {
          tokenStore.clear();
          setBackendUser(null);
          setFirebaseToken(null);
          setUser(null);
        }
      } catch (err) {
        // Backend sync failed -- keep the Firebase user, surface the reason so the
        // user isn't stuck on a login screen with no feedback.
        // eslint-disable-next-line no-console
        console.error('[AuthContext] backend sync failed:', err?.message, err);
        setBackendUser(null);
        setAuthError(friendlySyncError(err));
      } finally {
        setLoading(false);
      }
    });
    return unsub;
  }, [syncWithBackend]);

  // -- Sign-in methods --
  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    await signInWithPopup(auth, googleProvider);
  }, []);

  const sendPhoneOtp = useCallback(async (rawPhone) => {
    const phone = rawPhone.startsWith('+') ? rawPhone : `+91${rawPhone.replace(/\s/g, '')}`;
    const verifier = getRecaptchaVerifier();
    confirmationRef.current = await signInWithPhoneNumber(auth, phone, verifier);
  }, []);

  const confirmPhoneOtp = useCallback(async (code) => {
    if (!confirmationRef.current) throw new Error('Request an OTP first');
    await confirmationRef.current.confirm(code); // triggers onAuthStateChanged
    confirmationRef.current = null;
    resetRecaptcha();
  }, []);

  const signOut = useCallback(async () => {
    const refreshToken = tokenStore.getRefreshToken();
    try {
      await apiClient.post('/auth/logout', refreshToken ? { refreshToken } : {});
    } catch {
      /* best-effort -- local clear happens regardless */
    }
    await clearSession();
    setAuthError(null);
    setPortalIntent(null);
  }, [clearSession, setPortalIntent]);

  const value = {
    user,
    firebaseToken,
    backendUser,
    loading,
    authError,
    clearAuthError,
    retrySync,
    portalIntent,
    setPortalIntent,
    signInWithGoogle,
    sendPhoneOtp,
    confirmPhoneOtp,
    signOut,
    refreshBackendUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
};
