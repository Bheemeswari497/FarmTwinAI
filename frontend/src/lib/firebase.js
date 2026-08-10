/**
 * Firebase initialization for Phone OTP Authentication.
 *
 * All values come from Vite env vars (VITE_FIREBASE_*) so no secrets are
 * hardcoded — see .env.example for where to get each one from the
 * Firebase console (Project Settings -> General -> Your apps -> Web app).
 */
import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';

function cleanEnv(val) {
  if (!val) return '';
  let str = String(val).trim();
  if ((str.startsWith('"') && str.endsWith('"')) || (str.startsWith("'") && str.endsWith("'"))) {
    str = str.slice(1, -1).trim();
  }
  return str;
}

export function getMissingFirebaseVars() {
  const missing = [];
  if (!cleanEnv(import.meta.env.VITE_FIREBASE_API_KEY)) missing.push('VITE_FIREBASE_API_KEY');
  if (!cleanEnv(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN)) missing.push('VITE_FIREBASE_AUTH_DOMAIN');
  if (!cleanEnv(import.meta.env.VITE_FIREBASE_PROJECT_ID)) missing.push('VITE_FIREBASE_PROJECT_ID');
  if (!cleanEnv(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET)) missing.push('VITE_FIREBASE_STORAGE_BUCKET');
  if (!cleanEnv(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID)) missing.push('VITE_FIREBASE_MESSAGING_SENDER_ID');
  if (!cleanEnv(import.meta.env.VITE_FIREBASE_APP_ID)) missing.push('VITE_FIREBASE_APP_ID');
  return missing;
}

const firebaseConfig = {
  apiKey: cleanEnv(import.meta.env.VITE_FIREBASE_API_KEY),
  authDomain: cleanEnv(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN),
  projectId: cleanEnv(import.meta.env.VITE_FIREBASE_PROJECT_ID),
  storageBucket: cleanEnv(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET),
  messagingSenderId: cleanEnv(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID),
  appId: cleanEnv(import.meta.env.VITE_FIREBASE_APP_ID),
  measurementId: cleanEnv(import.meta.env.VITE_FIREBASE_MEASUREMENT_ID),
};

const missingVars = getMissingFirebaseVars();
export const isFirebaseConfigured = missingVars.length === 0;

if (!isFirebaseConfigured) {
  console.warn(
    `[Firebase Auth] Firebase environment variables are missing (${missingVars.join(', ')}). Phone OTP will be disabled until frontend environment variables are configured.`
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
