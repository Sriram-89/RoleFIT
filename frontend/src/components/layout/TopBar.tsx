import React from 'react';
import { Menu, Moon, Sun, Download, Check, Home } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import type { AppView } from '../../types/resume';

interface TopBarProps {
  activeView: AppView;
  resumeTitle?: string;
  onChangeTitle?: (title: string) => void;
  lastSavedAt?: string;
  onOpenMobileSidebar: () => void;
  onGoHome: () => void;
  onOpenExport?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  resumeTitle,
  onChangeTitle,
  lastSavedAt,
  onOpenMobileSidebar,
  onGoHome,
  onOpenExport,
}) => {
  const { theme, toggleTheme } = useTheme();
  const inEditor = activeView === 'scratch' || activeView === 'tailor';

  return (
    <header className="sticky top-0 z-30 h-14 sm:h-16 px-3 sm:px-6 flex items-center justify-between gap-2 bg-gemini-bg/90 dark:bg-gemini-darkBg/90 backdrop-blur-md border-b border-slate-200/70 dark:border-gemini-darkBorder/80 print:hidden">
      <div className="flex items-center gap-1.5 sm:gap-2.5 flex-1 min-w-0">
        <button
          onClick={onOpenMobileSidebar}
          className="md:hidden p-2 rounded-full hover:bg-slate-200/60 dark:hover:bg-gemini-darkHover transition-colors shrink-0"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {inEditor && onChangeTitle ? (
          <div className="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0">
            <button
              onClick={onGoHome}
              className="hidden sm:flex p-2 rounded-full hover:bg-slate-200/60 dark:hover:bg-gemini-darkHover text-slate-500 dark:text-gemini-darkMuted transition-colors shrink-0"
              title="Back to Workspace Home"
            >
              <Home className="w-4 h-4" />
            </button>
            <input
              value={resumeTitle || ''}
              onChange={(e) => onChangeTitle(e.target.value)}
              placeholder="Resume_Version_Name"
              className="flex-1 min-w-0 max-w-[200px] sm:max-w-[280px] rounded-full border border-transparent hover:border-slate-300 dark:hover:border-gemini-darkBorder focus:border-gemini-accent bg-transparent focus:bg-white dark:focus:bg-gemini-darkSurface px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium focus:outline-none transition-all truncate"
              title="Click to rename this resume version"
            />
            {lastSavedAt && (
              <span className="hidden lg:inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 shrink-0">
                <Check className="w-3.5 h-3.5" />
                Saved
              </span>
            )}
          </div>
        ) : (
          <button
            onClick={onGoHome}
            className="text-sm font-medium text-slate-700 dark:text-gemini-darkText hover:text-gemini-accent transition-colors truncate"
          >
            RoleFit Workspace
          </button>
        )}
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full border border-slate-200/80 dark:border-gemini-darkBorder bg-white dark:bg-gemini-darkSurface hover:bg-slate-100 dark:hover:bg-gemini-darkHover transition-colors"
          aria-label="Toggle dark mode"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
        </button>

        {inEditor && onOpenExport && (
          <button
            onClick={onOpenExport}
            className="pill-btn-primary py-1.5 sm:py-2 px-3 sm:px-4 text-xs sm:text-sm"
          >
            <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Export</span>
          </button>
        )}
      </div>
    </header>
  );
};
