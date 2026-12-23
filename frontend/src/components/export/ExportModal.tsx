import React, { useState } from 'react';
import { X, FileDown, FileText, Loader2, CheckCircle2, Sparkles, Palette } from 'lucide-react';
import type { ResumeData, SuggestedSkillItem } from '../../types/resume';
import { downloadResumeDocx } from '../../lib/api';
import { calculateAtsScore } from '../../lib/atsScore';
import { TemplatePicker } from '../editor/TemplatePicker';
import { AtsScoreCard } from '../ats/AtsScoreCard';
import { AdSlot } from '../ads/AdSlot';

interface ExportModalProps {
  open: boolean;
  resume: ResumeData;
  jobDescription?: string;
  onClose: () => void;
  onUpdateResume: (next: ResumeData) => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  resume,
  jobDescription = '',
  onClose,
  onUpdateResume,
  onNotify,
}) => {
  const [downloadingDocx, setDownloadingDocx] = useState(false);
  const [lastExported, setLastExported] = useState<'pdf' | 'docx' | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);

  if (!open) return null;

  const atsScore = calculateAtsScore(resume, resume.targetRole, jobDescription);

  const handleAddMissingSkill = (item: SuggestedSkillItem) => {
    const existing = resume.skills[item.category];
    if (existing.some((s) => s.toLowerCase() === item.name.toLowerCase())) return;
    onUpdateResume({
      ...resume,
      skills: {
        ...resume.skills,
        [item.category]: [...existing, item.name],
      },
    });
    onNotify('success', `Added ${item.name} to ${item.category} — ATS score updated!`);
  };

  const handlePrintPdf = () => {
    setLastExported('pdf');
    onNotify('info', 'Select "Save as PDF" and turn off Headers & Footers for a crisp A4 resume.');
    // Slight delay lets React flush any latest resume/template changes before opening print dialog
    setTimeout(() => {
      window.print();
    }, 120);
  };

  const handleDownloadDocx = async () => {
    setDownloadingDocx(true);
    try {
      const filename = await downloadResumeDocx(resume);
      setLastExported('docx');
      onNotify('success', `Downloaded real Word file with clickable links: ${filename}`);
    } catch (err) {
      onNotify(
        'error',
        err instanceof Error
          ? err.message
          : 'Could not generate DOCX. Make sure the FastAPI backend is running.'
      );
    } finally {
      setDownloadingDocx(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Export Resume"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-4 print:hidden"
    >
      <div
        className="export-modal-backdrop absolute inset-0 bg-slate-900/50 backdrop-blur-sm print:hidden"
        onClick={onClose}
      />
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto surface-card p-5 sm:p-7 space-y-4 sm:space-y-5 shadow-2xl print:hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-gemini-accent">
              <Sparkles className="w-3.5 h-3.5" />
              Ready to download
            </div>
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight">Export Resume</h2>
            <p className="text-xs text-slate-500 dark:text-gemini-darkMuted">
              Check your ATS score, optionally switch templates, and download A4 PDF or genuine Word (.docx) with clickable links.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-gemini-darkHover text-slate-500 transition-colors shrink-0"
            aria-label="Close export modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* File / Version Name + Quick Template Switch */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-end gap-2.5 sm:gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-gemini-darkMuted mb-1">
                Saved Version / File Name
              </label>
              <input
                value={resume.title}
                onChange={(e) => onUpdateResume({ ...resume, title: e.target.value })}
                className="pill-input"
                placeholder="e.g. FirstName_Resume_Frontend"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowTemplates((v) => !v)}
              className="pill-btn-secondary w-full sm:w-auto shrink-0"
            >
              <Palette className="w-4 h-4 text-gemini-accent" />
              <span>{showTemplates ? 'Hide templates' : 'Switch template (10)'}</span>
            </button>
          </div>

          {showTemplates && (
            <div className="rounded-2xl border border-slate-200/80 dark:border-gemini-darkBorder bg-slate-50/70 dark:bg-gemini-darkBg/50 p-3">
              <TemplatePicker
                value={resume.template}
                onChange={(template) => onUpdateResume({ ...resume, template })}
              />
            </div>
          )}
        </div>

        {/* Live Honest ATS Score Card right before Download Buttons */}
        <AtsScoreCard
          score={atsScore}
          onAddMissingSkill={handleAddMissingSkill}
          compact
        />

        {/* Thumb-friendly full-width download buttons on mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handlePrintPdf}
            className="w-full flex items-center sm:flex-col sm:items-start gap-3 sm:gap-2 rounded-2xl border border-slate-200 dark:border-gemini-darkBorder bg-slate-50/70 dark:bg-gemini-darkBg hover:border-gemini-accent hover:bg-blue-50/50 dark:hover:bg-blue-950/30 p-4 text-left transition-all"
          >
            <div className="w-11 h-11 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
              <FileDown className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">Download PDF (A4)</p>
              <p className="text-[11px] text-slate-500 dark:text-gemini-darkMuted mt-0.5">
                Print-accurate selectable text & clickable links.
              </p>
            </div>
          </button>

          <button
            onClick={handleDownloadDocx}
            disabled={downloadingDocx}
            className="w-full flex items-center sm:flex-col sm:items-start gap-3 sm:gap-2 rounded-2xl border border-slate-200 dark:border-gemini-darkBorder bg-slate-50/70 dark:bg-gemini-darkBg hover:border-gemini-accent hover:bg-blue-50/50 dark:hover:bg-blue-950/30 p-4 text-left transition-all disabled:opacity-60"
          >
            <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-gemini-accent flex items-center justify-center shrink-0">
              {downloadingDocx ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <FileText className="w-5 h-5" />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold">
                {downloadingDocx ? 'Generating…' : 'Download DOCX'}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-gemini-darkMuted mt-0.5">
                Real OOXML Word file with clickable hyperlinks.
              </p>
            </div>
          </button>
        </div>

        {lastExported && (
          <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              {lastExported === 'pdf'
                ? 'Print dialog opened — save as PDF with A4 paper size.'
                : 'Valid .docx downloaded! Reopen & edit anytime from the sidebar.'}
            </span>
          </div>
        )}

        {/* AdSense Banner Placeholder */}
        <AdSlot variant="export-banner" />
      </div>
    </div>
  );
};
