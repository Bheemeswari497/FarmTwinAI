/**
 * Firebase initialization for Phone OTP Authentication.
 *
 * All values come from Vite env vars (VITE_FIREBASE_*) so no secrets are
 * hardcoded — see .env.example for where to get each one from the
 * Firebase console (Project Settings -> General -> Your apps -> Web app).
 */
import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';

export function getMissingFirebaseVars() {
  const missing = [];
  if (!import.meta.env.VITE_FIREBASE_API_KEY?.trim()) missing.push('VITE_FIREBASE_API_KEY');
  if (!import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim()) missing.push('VITE_FIREBASE_AUTH_DOMAIN');
  if (!import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim()) missing.push('VITE_FIREBASE_PROJECT_ID');
  if (!import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim()) missing.push('VITE_FIREBASE_STORAGE_BUCKET');
  if (!import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim()) missing.push('VITE_FIREBASE_MESSAGING_SENDER_ID');
  if (!import.meta.env.VITE_FIREBASE_APP_ID?.trim()) missing.push('VITE_FIREBASE_APP_ID');
  return missing;
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

const missingVars = getMissingFirebaseVars();
export const isFirebaseConfigured = missingVars.length === 0;

if (!isFirebaseConfigured) {
  console.warn(
    `[Firebase Auth] Firebase environment variables are missing (${missingVars.join(', ')}). Phone OTP will be disabled until frontend/.env is configured.`
  );
}

let app = null;
let authInstance = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    authInstance = getAuth(app);
  } catch (err) {
    console.warn('[Firebase Auth] Could not initialize Firebase:', err.message);
    app = null;
    authInstance = null;
  }
}

export const auth = authInstance;


