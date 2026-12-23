import React from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { STATIC_PAGES } from '../../data/staticPages';

interface StaticPageViewProps {
  pageId: 'privacy' | 'terms' | 'about' | 'tips';
  onBack: () => void;
}

export const StaticPageView: React.FC<StaticPageViewProps> = ({ pageId, onBack }) => {
  const page = STATIC_PAGES[pageId];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-8 py-10 space-y-8">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-gemini-darkMuted hover:text-gemini-accent transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <div className="space-y-3">
        <div className="flex items-center gap-2.5">
          <span className="rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-200/70 dark:border-blue-900 px-3 py-1 text-xs font-medium text-gemini-accent dark:text-blue-300">
            {page.badge}
          </span>
          <span className="text-xs text-slate-400 dark:text-gemini-darkMuted">{page.updatedAt}</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">{page.title}</h1>
        <p className="text-slate-600 dark:text-gemini-darkMuted text-base leading-relaxed">
          {page.subtitle}
        </p>
      </div>

      <div className="space-y-6">
        {page.sections.map((sec) => (
          <section key={sec.heading} className="surface-card p-6 sm:p-7 space-y-3">
            <h2 className="text-lg font-semibold tracking-tight">{sec.heading}</h2>
            {sec.body.map((paragraph, idx) => (
              <p key={idx} className="text-sm text-slate-600 dark:text-gemini-darkMuted leading-relaxed">
                {paragraph}
              </p>
            ))}
            {sec.bullets && (
              <ul className="space-y-2 pt-1">
                {sec.bullets.map((b, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-gemini-darkText">
                    <CheckCircle2 className="w-4 h-4 text-gemini-accent shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
};
