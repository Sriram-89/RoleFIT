import React, { useState } from 'react';
import { Sparkles, CheckCircle2, FileText, ShieldCheck, Moon, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { isFirebaseConfigured } from '../../lib/auth';
import type { AppView } from '../../types/resume';

interface LoginScreenProps {
  onOpenStaticPage: (page: Extract<AppView, 'privacy' | 'terms' | 'about' | 'tips'>) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onOpenStaticPage }) => {
  const { loginWithGoogle, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [showCustom, setShowCustom] = useState(false);
  const [name, setName] = useState('Sriram Reddy');
  const [email, setEmail] = useState('sriram.student@gmail.com');

  const handleQuickGoogle = async () => {
    await loginWithGoogle(name, email);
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
      <main className="flex-1 flex items-center justify-center px-5 py-8">
        <div className="w-full max-w-4xl grid lg:grid-cols-12 gap-8 items-center">
          {/* Left Hero */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/80 dark:bg-blue-950/40 px-3.5 py-1.5 text-xs font-medium text-gemini-accent dark:text-blue-300">
              <Sparkles className="w-3.5 h-3.5" />
              Built for university students & job hunters
            </div>

            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.12]">
              One master resume.{' '}
              <span className="gemini-gradient-text">Tailored for every role.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-gemini-darkMuted max-w-xl leading-relaxed">
              Create an ATS-friendly resume from scratch or upload your existing PDF/DOCX to swap objectives, skills, and certifications for any company in minutes.
            </p>

            <div className="grid sm:grid-cols-3 gap-3 pt-2">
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
          <div className="lg:col-span-5">
            <div className="surface-card p-7 sm:p-8 space-y-5">
              <div className="space-y-1.5 text-center">
                <h2 className="text-xl font-semibold tracking-tight">Sign in to your workspace</h2>
                <p className="text-sm text-slate-500 dark:text-gemini-darkMuted">
                  Save and organize tailored resume versions by role & company.
                </p>
              </div>

              {/* Google OAuth Button */}
              <button
                onClick={handleQuickGoogle}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 rounded-full border border-slate-300 dark:border-gemini-darkBorder bg-white dark:bg-gemini-darkBg hover:bg-slate-50 dark:hover:bg-gemini-darkHover px-5 py-3 text-sm font-medium text-slate-800 dark:text-gemini-darkText shadow-sm transition-all disabled:opacity-60"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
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
                {loading ? 'Signing in…' : 'Continue with Google'}
              </button>

              <button
                type="button"
                onClick={() => setShowCustom((v) => !v)}
                className="w-full text-xs text-slate-500 dark:text-gemini-darkMuted hover:text-gemini-accent transition-colors"
              >
                {showCustom ? 'Hide profile customization' : 'Use a different student name or email'}
              </button>

              {showCustom && (
                <div className="space-y-3 pt-1 border-t border-slate-100 dark:border-gemini-darkBorder">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-gemini-darkMuted mb-1">
                      Full Name
                    </label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="pill-input"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-gemini-darkMuted mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pill-input"
                      placeholder="you@gmail.com"
                    />
                  </div>
                </div>
              )}

              <p className="text-[11px] text-center text-slate-400 dark:text-gemini-darkMuted leading-relaxed">
                {isFirebaseConfigured
                  ? 'Firebase Google OAuth active.'
                  : 'Demo Google OAuth mode active (Firebase-ready via .env). Each email gets an isolated local workspace.'}
              </p>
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
