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
  return missing;
}

const firebaseConfig = {
  apiKey: cleanEnv(import.meta.env.VITE_FIREBASE_API_KEY),
  authDomain: cleanEnv(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN) || 'farmtwin-ai.firebaseapp.com',
  projectId: cleanEnv(import.meta.env.VITE_FIREBASE_PROJECT_ID) || 'farmtwin-ai',
  storageBucket: cleanEnv(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET) || 'farmtwin-ai.firebasestorage.app',
  messagingSenderId: cleanEnv(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID) || '404871827577',
  appId: cleanEnv(import.meta.env.VITE_FIREBASE_APP_ID) || '1:404871827577:web:01794a8ba0320672a344a8',
  measurementId: cleanEnv(import.meta.env.VITE_FIREBASE_MEASUREMENT_ID) || 'G-SFHZD0GGQV',
};

const missingVars = getMissingFirebaseVars();
export const isFirebaseConfigured = missingVars.length === 0;

if (!isFirebaseConfigured) {
  console.warn(
    `[Firebase Auth] Firebase API key is missing (${missingVars.join(', ')}). Phone OTP will be disabled until VITE_FIREBASE_API_KEY environment variable is set.`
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
