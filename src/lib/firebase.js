// Scoped Firebase imports only — firebase/app + firebase/auth (NOT the full
// `firebase` package) to keep the bundle small.
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  GoogleAuthProvider,
  RecaptchaVerifier,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);

// Let the Firebase SDK own session persistence (IndexedDB). On refresh it
// restores the Firebase user, and we re-mint backend tokens from that — so we
// never have to put raw auth tokens in localStorage ourselves.
setPersistence(auth, browserLocalPersistence).catch(() => {
  /* non-fatal — falls back to in-memory persistence */
});

// Google provider configured against the Web OAuth client.
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

/**
 * Lazily create a single invisible reCAPTCHA verifier for phone auth.
 * Firebase Web phone sign-in requires it (mobile did not).
 */
let recaptchaVerifier = null;
export const getRecaptchaVerifier = () => {
  if (!recaptchaVerifier) {
    recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
      size: 'invisible',
    });
  }
  return recaptchaVerifier;
};

export const resetRecaptcha = () => {
  try {
    recaptchaVerifier?.clear();
  } catch {
    /* ignore */
  }
  recaptchaVerifier = null;
};
