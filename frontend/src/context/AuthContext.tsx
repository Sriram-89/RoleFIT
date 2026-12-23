import React, { createContext, useContext, useState } from 'react';
import type { UserProfile } from '../types/resume';
import { getStoredUser, signInWithGoogle, signOutUser } from '../lib/auth';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  loginWithGoogle: (name?: string, email?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => getStoredUser());
  const [loading, setLoading] = useState(false);

  const loginWithGoogle = async (name?: string, email?: string) => {
    setLoading(true);
    try {
      const profile = await signInWithGoogle(name, email);
      setUser(profile);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await signOutUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
