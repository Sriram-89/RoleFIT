import React from 'react';
import {
  FilePlus2,
  Upload,
  ArrowRight,
  Sparkles,
  FileText,
  Clock,
  BookOpen,
} from 'lucide-react';
import type { ResumeData, UserProfile } from '../../types/resume';

interface HomeHubProps {
  user: UserProfile;
  resumes: ResumeData[];
  onStartScratch: () => void;
  onStartTailor: () => void;
  onOpenResume: (resume: ResumeData) => void;
  onOpenTips: () => void;
}

export const HomeHub: React.FC<HomeHubProps> = ({
  user,
  resumes,
  onStartScratch,
  onStartTailor,
  onOpenResume,
  onOpenTips,
}) => {
  const firstName = user.name.split(' ')[0] || 'there';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10">
      {/* Greeting */}
      <div className="space-y-3 text-center sm:text-left">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-900/60 px-3 py-1 text-xs font-medium text-gemini-accent dark:text-blue-300">
          <Sparkles className="w-3.5 h-3.5" />
          Student Resume Workspace
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
          Hello, <span className="gemini-gradient-text">{firstName}</span>
        </h1>
        <p className="text-slate-600 dark:text-gemini-darkMuted text-base sm:text-lg max-w-2xl">
          How would you like to tailor your resume today? Build from a clean ATS template or upload an existing PDF/DOCX to customize it for a target role.
        </p>
      </div>

      {/* 2 Side-by-Side Core Option Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Option 1 */}
        <button
          onClick={onStartScratch}
          className="surface-card group text-left p-7 sm:p-8 flex flex-col justify-between gap-6 hover:border-gemini-accent/60 hover:-translate-y-0.5 transition-all duration-200"
        >
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900 flex items-center justify-center text-gemini-accent">
              <FilePlus2 className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-gemini-accent">
                Option 1
              </span>
              <h2 className="text-xl font-semibold tracking-tight">
                Create a New Resume
              </h2>
              <p className="text-sm text-slate-600 dark:text-gemini-darkMuted leading-relaxed">
                Start from scratch using a guided multi-step form with live side-by-side preview, clickable links, live ATS score, and 10 clean ATS-friendly templates.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {['10 ATS Templates', 'Clickable Links', 'Live ATS Score'].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-slate-100 dark:bg-gemini-darkHover px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-gemini-darkMuted"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="inline-flex items-center gap-2 text-sm font-medium text-gemini-accent group-hover:gap-3 transition-all">
            <span>Start from scratch</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </button>

        {/* Option 2 */}
        <button
          onClick={onStartTailor}
          className="surface-card group text-left p-7 sm:p-8 flex flex-col justify-between gap-6 hover:border-indigo-400/70 hover:-translate-y-0.5 transition-all duration-200"
        >
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-300">
              <Upload className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                Option 2
              </span>
              <h2 className="text-xl font-semibold tracking-tight">
                Upload & Tailor Existing Resume
              </h2>
              <p className="text-sm text-slate-600 dark:text-gemini-darkMuted leading-relaxed">
                Drop in your current PDF or DOCX. We parse your sections, let you swap the objective, add role-based skills & certifications, and review before export.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {['PDF / DOCX Parser', 'Smart Skill Chips', 'AI Enhance Hook'].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-slate-100 dark:bg-gemini-darkHover px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-gemini-darkMuted"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-300 group-hover:gap-3 transition-all">
            <span>Upload & tailor</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </button>
      </div>

      {/* Recent Resumes */}
      {resumes.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-gemini-darkMuted">
              Recent Versions
            </h3>
            <button
              onClick={onOpenTips}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-gemini-accent hover:underline"
            >
              <BookOpen className="w-3.5 h-3.5" />
              ATS Writing Tips
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {resumes.slice(0, 6).map((resume) => (
              <button
                key={resume.id}
                onClick={() => onOpenResume(resume)}
                className="text-left rounded-2xl border border-slate-200/80 dark:border-gemini-darkBorder bg-white dark:bg-gemini-darkSurface hover:border-gemini-accent/50 p-4 space-y-2.5 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="p-2 rounded-xl bg-slate-100 dark:bg-gemini-darkHover text-gemini-accent">
                    <FileText className="w-4 h-4" />
                  </div>
                  <span className="rounded-full bg-slate-100 dark:bg-gemini-darkHover px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:text-gemini-darkMuted capitalize">
                    {resume.template.replace('-', ' ')}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium truncate">{resume.title || 'Untitled_Resume'}</p>
                  <p className="text-xs text-slate-500 dark:text-gemini-darkMuted truncate mt-0.5">
                    {[resume.targetRole, resume.targetCompany].filter(Boolean).join(' at ') ||
                      'General Resume'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-gemini-darkMuted">
                  <Clock className="w-3 h-3" />
                  <span>
                    Updated {new Date(resume.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
