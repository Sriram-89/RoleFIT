import type { UserProfile } from '../types/resume';

const USER_STORAGE_KEY = 'tailorcv_auth_user_v1';

export const isFirebaseConfigured = Boolean(
  import.meta.env.VITE_FIREBASE_API_KEY &&
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN &&
    import.meta.env.VITE_FIREBASE_PROJECT_ID
);

function buildInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getStoredUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function persistUser(user: UserProfile | null): void {
  try {
    if (!user) {
      localStorage.removeItem(USER_STORAGE_KEY);
    } else {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    }
  } catch {
    // ignore
  }
}

/**
 * Firebase-ready Google OAuth login handler.
 * When VITE_FIREBASE_* keys are set, replace the block below with Firebase `signInWithPopup(auth, new GoogleAuthProvider())`.
 * By default, provides a clean mock Google account sign-in flow persisted per user in localStorage.
 */
export async function signInWithGoogle(customName?: string, customEmail?: string): Promise<UserProfile> {
  await new Promise((resolve) => setTimeout(resolve, 350));

  const name = (customName || 'Sriram Reddy').trim();
  const email = (customEmail || 'sriram.student@gmail.com').trim().toLowerCase();
  const safeUid = email.replace(/[^a-z0-9]/g, '_');

  const user: UserProfile = {
    uid: `user_${safeUid}`,
    name,
    email,
    avatarInitials: buildInitials(name),
    avatarColor: '#1A73E8',
    provider: isFirebaseConfigured ? 'firebase-google' : 'mock-google',
  };

  persistUser(user);
  return user;
}

export async function signOutUser(): Promise<void> {
  persistUser(null);
}
