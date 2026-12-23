import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import type { UserProfile } from '../types/resume';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId
);

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;

function getFirebaseAuth(): Auth {
  if (!isFirebaseConfigured) {
    throw new Error(
      'Firebase authentication is not configured. Please check VITE_FIREBASE_* environment variables.'
    );
  }
  if (!cachedApp) {
    cachedApp = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  }
  if (!cachedAuth) {
    cachedAuth = getAuth(cachedApp);
  }
  return cachedAuth;
}

function buildInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function mapFirebaseUser(fbUser: User): UserProfile {
  const fallbackName = fbUser.email ? fbUser.email.split('@')[0] : 'Student';
  const name = (fbUser.displayName || fallbackName).trim();
  const isGoogle = fbUser.providerData.some((p) => p.providerId === 'google.com');

  return {
    uid: fbUser.uid,
    name,
    email: fbUser.email || '',
    avatarInitials: buildInitials(name),
    avatarColor: '#1A73E8',
    photoURL: fbUser.photoURL || undefined,
    provider: isGoogle ? 'firebase-google' : 'firebase-password',
  };
}

export function formatAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return 'Incorrect email or password. Please try again.';
    case 'auth/user-not-found':
      return 'No account found with this email. Switch to Sign Up to create one.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing.';
    case 'auth/popup-blocked':
      return 'Browser blocked the Google sign-in popup. Please allow popups and try again.';
    case 'auth/account-exists-with-different-credential':
      return 'This email is already linked to another sign-in method.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    default:
      if (err instanceof Error && err.message) {
        return err.message.replace(/^Firebase:\s*/i, '');
      }
      return 'Authentication failed. Please try again.';
  }
}

export function subscribeToAuthChanges(callback: (user: UserProfile | null) => void): () => void {
  if (!isFirebaseConfigured) {
    callback(null);
    return () => {};
  }
  const auth = getFirebaseAuth();
  return onAuthStateChanged(auth, (fbUser) => {
    callback(fbUser ? mapFirebaseUser(fbUser) : null);
  });
}

export async function signInWithGoogle(): Promise<UserProfile> {
  const auth = getFirebaseAuth();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return mapFirebaseUser(cred.user);
}

export async function signInWithEmail(email: string, password: string): Promise<UserProfile> {
  const auth = getFirebaseAuth();
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return mapFirebaseUser(cred.user);
}

export async function signUpWithEmail(
  fullName: string,
  email: string,
  password: string
): Promise<UserProfile> {
  const auth = getFirebaseAuth();
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const cleanedName = fullName.trim();
  if (cleanedName) {
    await updateProfile(cred.user, { displayName: cleanedName });
  }
  return mapFirebaseUser({
    ...cred.user,
    displayName: cleanedName || cred.user.displayName,
  } as User);
}

export async function signOutUser(): Promise<void> {
  if (!isFirebaseConfigured) return;
  const auth = getFirebaseAuth();
  await signOut(auth);
}
