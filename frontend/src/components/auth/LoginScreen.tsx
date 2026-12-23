import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  FileText,
  ShieldCheck,
  Moon,
  Sun,
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import type { AppView } from '../../types/resume';

interface LoginScreenProps {
  onOpenStaticPage: (page: Extract<AppView, 'privacy' | 'terms' | 'about' | 'tips'>) => void;
}

type AuthTab = 'signin' | 'signup';

const GoogleIcon = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

export const LoginScreen: React.FC<LoginScreenProps> = ({ onOpenStaticPage }) => {
  const { loginWithGoogle, loginWithEmail, signupWithEmail, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [tab, setTab] = useState<AuthTab>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const switchTab = (next: AuthTab) => {
    setTab(next);
    setError(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handleGoogle = async () => {
    setError(null);
    try {
      await loginWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (tab === 'signin') {
      if (!password) {
        setError('Please enter your password.');
        return;
      }
      try {
        await loginWithEmail(trimmedEmail, password);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Sign in failed.');
      }
      return;
    }

    // Sign Up validation
    const trimmedName = fullName.trim();
    if (!trimmedName) {
      setError('Please enter your full name.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter carefully.');
      return;
    }

    try {
      await signupWithEmail(trimmedName, trimmedEmail, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create account.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gemini-bg dark:bg-gemini-darkBg text-slate-900 dark:text-gemini-darkText transition-colors">
      {/* Top Bar */}
      <header className="w-full max-w-6xl mx-auto px-5 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl gemini-gradient-bg flex items-center justify-center text-white shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="text-lg font-semibold tracking-tight">RoleFit</span>
        </div>

        <button
          onClick={toggleTheme}
          className="rounded-full p-2.5 border border-slate-200 dark:border-gemini-darkBorder bg-white dark:bg-gemini-darkSurface hover:bg-slate-100 dark:hover:bg-gemini-darkHover transition-colors"
          aria-label="Toggle color theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
        </button>
      </header>

      {/* Center Content */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-5 py-6 sm:py-8">
        <div className="w-full max-w-4xl grid lg:grid-cols-12 gap-8 items-center">
          {/* Left Hero */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/80 dark:bg-blue-950/40 px-3.5 py-1.5 text-xs font-medium text-gemini-accent dark:text-blue-300">
              <Sparkles className="w-3.5 h-3.5" />
              Built for university students & job hunters
            </div>

            <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.12]">
              One master resume.{' '}
              <span className="gemini-gradient-text">Tailored for every role.</span>
            </h1>

            <p className="text-sm sm:text-lg text-slate-600 dark:text-gemini-darkMuted max-w-xl leading-relaxed">
              Create an ATS-friendly resume from scratch or upload your existing PDF/DOCX to swap objectives, skills, and certifications for any company in minutes.
            </p>

            <div className="grid sm:grid-cols-3 gap-3 pt-1">
              {[
                { icon: FileText, label: '10 ATS-safe templates' },
                { icon: CheckCircle2, label: 'Live ATS Score + JD Tailor' },
                { icon: ShieldCheck, label: 'Clickable PDF & DOCX links' },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-2.5 rounded-2xl border border-slate-200/80 dark:border-gemini-darkBorder bg-white/80 dark:bg-gemini-darkSurface px-3.5 py-3 text-xs font-medium text-slate-700 dark:text-gemini-darkText"
                >
                  <Icon className="w-4 h-4 text-gemini-accent shrink-0" />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Auth Card */}
          <div className="lg:col-span-6">
            <div className="surface-card p-6 sm:p-8 space-y-5 max-w-md mx-auto">
              {/* Sign In / Sign Up Tabs */}
              <div className="flex rounded-full bg-slate-100 dark:bg-gemini-darkBg p-1 border border-slate-200/70 dark:border-gemini-darkBorder">
                <button
                  type="button"
                  onClick={() => switchTab('signin')}
                  className={`flex-1 rounded-full py-2 text-xs sm:text-sm font-medium transition-all ${
                    tab === 'signin'
                      ? 'bg-white dark:bg-gemini-darkSurface text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-gemini-darkMuted hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('signup')}
                  className={`flex-1 rounded-full py-2 text-xs sm:text-sm font-medium transition-all ${
                    tab === 'signup'
                      ? 'bg-white dark:bg-gemini-darkSurface text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-gemini-darkMuted hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              <div className="space-y-1 text-center">
                <h2 className="text-xl font-semibold tracking-tight">
                  {tab === 'signin' ? 'Welcome back' : 'Create your RoleFit account'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-gemini-darkMuted">
                  {tab === 'signin'
                    ? 'Sign in to access your saved resume versions.'
                    : 'Start with a clean workspace tailored for every role.'}
                </p>
              </div>

              {/* Inline Error Message */}
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-red-200 dark:border-red-900 bg-red-50/90 dark:bg-red-950/40 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Email / Password Form */}
              <form onSubmit={handleSubmit} className="space-y-3" noValidate>
                {tab === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-medium text-slate-600 dark:text-gemini-darkMuted mb-1"
                    >
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="pill-input"
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-medium text-slate-600 dark:text-gemini-darkMuted mb-1"
                  >
                    Email Address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pill-input"
                    placeholder="you@example.com"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-medium text-slate-600 dark:text-gemini-darkMuted mb-1"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={tab === 'signin' ? 'current-password' : 'new-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pill-input pr-10"
                      placeholder={tab === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {tab === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-confirm"
                      className="block text-xs font-medium text-slate-600 dark:text-gemini-darkMuted mb-1"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="auth-confirm"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="pill-input"
                      placeholder="Re-enter your password"
                      required
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="pill-btn-primary w-full py-3 mt-1"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{tab === 'signin' ? 'Sign In' : 'Create Account'}</span>
                </button>
              </form>

              {/* Divider */}
              <div className="relative flex items-center py-0.5">
                <div className="flex-1 border-t border-slate-200 dark:border-gemini-darkBorder" />
                <span className="px-3 text-[11px] uppercase tracking-wider text-slate-400 dark:text-gemini-darkMuted">
                  or
                </span>
                <div className="flex-1 border-t border-slate-200 dark:border-gemini-darkBorder" />
              </div>

              {/* Google OAuth Button */}
              <button
                type="button"
                onClick={handleGoogle}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 rounded-full border border-slate-300 dark:border-gemini-darkBorder bg-white dark:bg-gemini-darkBg hover:bg-slate-50 dark:hover:bg-gemini-darkHover px-5 py-2.5 text-sm font-medium text-slate-800 dark:text-gemini-darkText shadow-sm transition-all disabled:opacity-60"
              >
                <GoogleIcon />
                <span>{tab === 'signin' ? 'Continue with Google' : 'Sign up with Google'}</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Static Footer Links */}
      <footer className="py-5 px-5 border-t border-slate-200/70 dark:border-gemini-darkBorder/70">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-gemini-darkMuted">
          <span>© {new Date().getFullYear()} RoleFit (getrolefit.in). Made for students.</span>
          <div className="flex flex-wrap items-center gap-4">
            <button onClick={() => onOpenStaticPage('tips')} className="hover:text-gemini-accent transition-colors">
              Resume & ATS Tips
            </button>
            <button onClick={() => onOpenStaticPage('about')} className="hover:text-gemini-accent transition-colors">
              About Us
            </button>
            <button onClick={() => onOpenStaticPage('privacy')} className="hover:text-gemini-accent transition-colors">
              Privacy Policy
            </button>
            <button onClick={() => onOpenStaticPage('terms')} className="hover:text-gemini-accent transition-colors">
              Terms of Service
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
