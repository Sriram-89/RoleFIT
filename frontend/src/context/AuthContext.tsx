import React, { createContext, useContext, useEffect, useState } from 'react';
import type { UserProfile } from '../types/resume';
import {
  formatAuthError,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
  signUpWithEmail,
  subscribeToAuthChanges,
} from '../lib/auth';

interface AuthContextValue {
  user: UserProfile | null;
  authReady: boolean;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signupWithEmail: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((profile) => {
      setUser(profile);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const profile = await signInWithGoogle();
      setUser(profile);
    } catch (err) {
      throw new Error(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    setLoading(true);
    try {
      const profile = await signInWithEmail(email, password);
      setUser(profile);
    } catch (err) {
      throw new Error(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const signupWithEmail = async (fullName: string, email: string, password: string) => {
    setLoading(true);
    try {
      const profile = await signUpWithEmail(fullName, email, password);
      setUser(profile);
    } catch (err) {
      throw new Error(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await signOutUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, authReady, loading, loginWithGoogle, loginWithEmail, signupWithEmail, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
