import React from 'react';
import type { AppView } from '../../types/resume';

interface FooterProps {
  onNavigate: (view: Extract<AppView, 'privacy' | 'terms' | 'about' | 'tips'>) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => (
  <footer className="mt-auto border-t border-slate-200/70 dark:border-gemini-darkBorder/70 px-4 sm:px-8 py-5 print:hidden">
    <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-gemini-darkMuted">
      <span>© {new Date().getFullYear()} RoleFit (getrolefit.in) — Clean ATS resumes tailored for student roles.</span>
      <nav className="flex flex-wrap items-center justify-center gap-4">
        <button onClick={() => onNavigate('tips')} className="hover:text-gemini-accent transition-colors">
          Resume & ATS Tips
        </button>
        <button onClick={() => onNavigate('about')} className="hover:text-gemini-accent transition-colors">
          About Us
        </button>
        <button onClick={() => onNavigate('privacy')} className="hover:text-gemini-accent transition-colors">
          Privacy Policy
        </button>
        <button onClick={() => onNavigate('terms')} className="hover:text-gemini-accent transition-colors">
          Terms of Service
        </button>
      </nav>
    </div>
  </footer>
);
