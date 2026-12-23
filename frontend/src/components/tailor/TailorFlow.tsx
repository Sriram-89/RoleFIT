import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Download,
  Pencil,
  Eye,
  Plus,
  Loader2,
  RotateCcw,
  Award,
  Briefcase,
  FolderGit2,
  GraduationCap,
  Code2,
} from 'lucide-react';
import type { ParseResponse, ResumeData, SuggestedSkillItem, TailorResponse } from '../../types/resume';
import { uid } from '../../types/resume';
import { getSuggestedSkillsForRole, ROLE_PRESETS } from '../../data/roleSkills';
import { parseResumeFile, tailorResumeApi } from '../../lib/api';
import { calculateAtsScore } from '../../lib/atsScore';
import { UploadDropzone } from './UploadDropzone';
import { TagInput } from '../editor/TagInput';
import { BulletEditor } from '../editor/BulletEditor';
import { TemplatePicker } from '../editor/TemplatePicker';
import { AtsScoreCard } from '../ats/AtsScoreCard';
import { ResumePreview } from '../preview/ResumePreview';

interface TailorFlowProps {
  initialResume?: ResumeData | null;
  jobDescription?: string;
  onJobDescriptionChange?: (jd: string) => void;
  onSaveResume: (resume: ResumeData) => void;
  onOpenFullEditor: (resume: ResumeData) => void;
  onExport: (resume: ResumeData) => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

type Step = 'upload' | 'tailor' | 'review';

export const TailorFlow: React.FC<TailorFlowProps> = ({
  initialResume,
  jobDescription: externalJd = '',
  onJobDescriptionChange,
  onSaveResume,
  onOpenFullEditor,
  onExport,
  onNotify,
}) => {
  const [step, setStep] = useState<Step>(initialResume ? 'review' : 'upload');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [parseMeta, setParseMeta] = useState<Omit<ParseResponse, 'resume'> | null>(null);

  const [resume, setResume] = useState<ResumeData | null>(initialResume || null);
  const [targetRole, setTargetRole] = useState(initialResume?.targetRole || '');
  const [targetCompany, setTargetCompany] = useState(initialResume?.targetCompany || '');
  const [jobDescription, setJobDescriptionState] = useState(externalJd);
  const setJobDescription = (val: string) => {
    setJobDescriptionState(val);
    onJobDescriptionChange?.(val);
  };
  const [newSkills, setNewSkills] = useState<string[]>([]);
  const [newCertifications, setNewCertifications] = useState<string[]>([]);
  const [optionalProjectTitle, setOptionalProjectTitle] = useState('');
  const [optionalProjectBullet, setOptionalProjectBullet] = useState('');
  const [optionalExpRole, setOptionalExpRole] = useState('');
  const [optionalExpCompany, setOptionalExpCompany] = useState('');
  const [optionalExpDuration, setOptionalExpDuration] = useState('');
  const [optionalExpBullet, setOptionalExpBullet] = useState('');

  const [tailoring, setTailoring] = useState(false);
  const [tailorResult, setTailorResult] = useState<TailorResponse | null>(null);
  const [mobileReviewTab, setMobileReviewTab] = useState<'edit' | 'preview'>('edit');

  const updateResume = (next: ResumeData) => {
    setResume(next);
    onSaveResume(next);
  };

  const handleFileSelected = async (file: File) => {
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.pdf') && !lower.endsWith('.docx')) {
      setUploadError('Please upload a valid .pdf or .docx resume file.');
      return;
    }

    setUploading(true);
    setUploadError(null);
    try {
      const result = await parseResumeFile(file);
      setParseMeta({
        filename: result.filename,
        fileType: result.fileType,
        parserUsed: result.parserUsed,
        rawText: result.rawText,
        warnings: result.warnings,
      });
      setResume(result.resume);
      setTargetRole(result.resume.targetRole || '');
      setTargetCompany(result.resume.targetCompany || '');
      onSaveResume(result.resume);
      setStep('tailor');
      onNotify('success', `Parsed ${result.filename} using ${result.parserUsed}.`);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to parse resume.');
    } finally {
      setUploading(false);
    }
  };

  const handleApplyAndEnhance = async (skipAi = false) => {
    if (!resume) return;
    setTailoring(true);

    let draft: ResumeData = {
      ...resume,
      targetRole: targetRole.trim(),
      targetCompany: targetCompany.trim(),
      title:
        targetRole.trim() || targetCompany.trim()
          ? `${resume.personalInfo.firstName || 'My'}_Resume_${(targetCompany || targetRole)
              .replace(/[^A-Za-z0-9]+/g, '_')
              .slice(0, 22)}`
          : resume.title,
    };

    // Append optional new project
    if (optionalProjectTitle.trim()) {
      draft = {
        ...draft,
        projects: [
          {
            id: uid(),
            title: optionalProjectTitle.trim(),
            techStack: [],
            link: '',
            githubLink: '',
            duration: '2026',
            bullets: optionalProjectBullet.trim() ? [optionalProjectBullet.trim()] : [''],
          },
          ...draft.projects,
        ],
      };
    }

    // Append optional new experience
    if (optionalExpRole.trim() || optionalExpCompany.trim()) {
      draft = {
        ...draft,
        experience: [
          {
            id: uid(),
            role: optionalExpRole.trim(),
            company: optionalExpCompany.trim(),
            location: '',
            duration: optionalExpDuration.trim(),
            bullets: optionalExpBullet.trim() ? [optionalExpBullet.trim()] : [''],
          },
          ...draft.experience,
        ],
      };
    }

    try {
      if (!skipAi) {
        const res = await tailorResumeApi({
          resume: draft,
          targetRole: targetRole.trim(),
          targetCompany: targetCompany.trim(),
          jobDescription: jobDescription.trim(),
          newSkills,
          newCertifications,
          focus: 'full',
        });
        setTailorResult(res);
        updateResume(res.resume);
        onNotify(
          'success',
          res.mode === 'ai'
            ? `Enhanced with AI (${res.provider})! Review your edits below.`
            : 'Tailored using smart rule-based engine! Review & tweak below.'
        );
      } else {
        // Merge new skills/certs directly even without calling AI endpoint
        const mergedTools = Array.from(new Set([...draft.skills.tools, ...newSkills]));
        const mergedCerts = [
          ...draft.certifications,
          ...newCertifications
            .filter((n) => n.trim())
            .map((name) => ({ id: uid(), name: name.trim(), issuer: '', date: '', link: '' })),
        ];
        const merged = {
          ...draft,
          skills: { ...draft.skills, tools: mergedTools },
          certifications: mergedCerts,
        };
        updateResume(merged);
      }
      setStep('review');
    } catch (err) {
      updateResume(draft);
      setStep('review');
      onNotify(
        'info',
        err instanceof Error
          ? `Opened review screen (${err.message}).`
          : 'Opened review screen.'
      );
    } finally {
      setTailoring(false);
    }
  };

  const suggestedSkills = getSuggestedSkillsForRole(targetRole);

  // Step indicator
  const steps: { id: Step; label: string }[] = [
    { id: 'upload', label: '1. Upload Resume' },
    { id: 'tailor', label: '2. Target Role & Additions' },
    { id: 'review', label: '3. Review & Download' },
  ];

  if (step === 'upload') {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-10 space-y-8">
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-900 px-3 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300">
            <Sparkles className="w-3.5 h-3.5" />
            Upload & Tailor Existing Resume
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Import your PDF or Word resume
          </h1>
          <p className="text-slate-600 dark:text-gemini-darkMuted text-sm sm:text-base max-w-xl mx-auto">
            We parse your resume into structured sections so you can quickly update the Objective, Skills, and Certifications for a new role.
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 flex-wrap">
          {steps.map((s) => (
            <span
              key={s.id}
              className={`rounded-full px-3.5 py-1 text-xs font-medium ${
                s.id === step
                  ? 'bg-gemini-accent text-white'
                  : 'bg-slate-100 dark:bg-gemini-darkSurface text-slate-500 dark:text-gemini-darkMuted'
              }`}
            >
              {s.label}
            </span>
          ))}
        </div>

        <UploadDropzone
          loading={uploading}
          error={uploadError}
          onFileSelected={handleFileSelected}
        />

        <div className="text-center text-xs text-slate-500 dark:text-gemini-darkMuted">
          All uploaded files are processed in memory and returned straight to your browser workspace.
        </div>
      </div>
    );
  }

  if (step === 'tailor' && resume) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {steps.map((s) => (
                <span
                  key={s.id}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    s.id === step
                      ? 'bg-gemini-accent text-white'
                      : s.id === 'upload'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-gemini-darkSurface text-slate-500'
                  }`}
                >
                  {s.label}
                </span>
              ))}
            </div>
            <h1 className="text-2xl font-semibold tracking-tight pt-1">
              Tailor for your target role
            </h1>
            {parseMeta && (
              <p className="text-xs text-slate-500 dark:text-gemini-darkMuted">
                Parsed <strong>{parseMeta.filename}</strong> ({parseMeta.parserUsed}) · Detected{' '}
                {resume.skills.languages.length +
                  resume.skills.frameworks.length +
                  resume.skills.tools.length +
                  resume.skills.softSkills.length}{' '}
                skills, {resume.projects.length} projects, {resume.experience.length} experience entries.
              </p>
            )}
          </div>

          <button
            onClick={() => setStep('upload')}
            className="pill-btn-secondary text-xs py-2"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Upload different file
          </button>
        </div>

        {parseMeta && parseMeta.warnings.length > 0 && (
          <div className="rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/40 px-4 py-3 text-xs text-amber-800 dark:text-amber-200 space-y-1">
            {parseMeta.warnings.map((w, i) => (
              <p key={i} className="flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{w}</span>
              </p>
            ))}
          </div>
        )}

        <div className="space-y-5">
          {/* 1. Target Role & Company */}
          <div className="surface-card p-6 space-y-4">
            <h2 className="text-sm font-semibold">1. Target Job Role & Company Name</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-gemini-darkMuted mb-1">
                  Target Job Role
                </label>
                <input
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="pill-input"
                  placeholder="e.g. Software Engineer Intern"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-gemini-darkMuted mb-1">
                  Target Company Name
                </label>
                <input
                  value={targetCompany}
                  onChange={(e) => setTargetCompany(e.target.value)}
                  className="pill-input"
                  placeholder="e.g. TCS, Infosys, Amazon"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ROLE_PRESETS.slice(0, 5).map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setTargetRole(preset.label.split(' / ')[0])}
                  className="rounded-full border border-slate-200 dark:border-gemini-darkBorder bg-slate-50 dark:bg-gemini-darkBg hover:border-gemini-accent hover:text-gemini-accent px-3 py-1 text-[11px] font-medium transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. New Skills with Smart Suggestion Chips */}
          <div className="surface-card p-6 space-y-3">
            <h2 className="text-sm font-semibold">2. New Skills to Add</h2>
            <p className="text-xs text-slate-500 dark:text-gemini-darkMuted">
              Click smart role-based suggestion chips below or type your own skills to merge into your resume.
            </p>
            <TagInput
              tags={newSkills}
              onChange={setNewSkills}
              placeholder="Add skills like Docker, Power BI, FastAPI…"
              suggestions={suggestedSkills}
            />
          </div>

          {/* 3. New Certifications */}
          <div className="surface-card p-6 space-y-3">
            <h2 className="text-sm font-semibold">3. New Certifications to Include</h2>
            <TagInput
              tags={newCertifications}
              onChange={setNewCertifications}
              placeholder="Type certification name and press Enter…"
              suggestions={[
                'AWS Certified Cloud Practitioner',
                'TCS iON Career Edge',
                'Google Data Analytics Certificate',
                'Meta Front-End Developer',
              ]}
            />
          </div>

          {/* 4. Optional New Project / Experience */}
          <div className="surface-card p-6 space-y-4">
            <h2 className="text-sm font-semibold">4. Add New Experience or Project (Optional)</h2>
            <div className="grid md:grid-cols-2 gap-5">
              <div className="space-y-2.5">
                <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                  <Plus className="w-3 h-3" /> Quick New Project
                </span>
                <input
                  value={optionalProjectTitle}
                  onChange={(e) => setOptionalProjectTitle(e.target.value)}
                  className="pill-input"
                  placeholder="Project title"
                />
                <textarea
                  rows={2}
                  value={optionalProjectBullet}
                  onChange={(e) => setOptionalProjectBullet(e.target.value)}
                  className="pill-input"
                  placeholder="Key outcome / impact bullet point…"
                />
              </div>

              <div className="space-y-2.5">
                <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                  <Plus className="w-3 h-3" /> Quick New Experience / Internship
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={optionalExpRole}
                    onChange={(e) => setOptionalExpRole(e.target.value)}
                    className="pill-input"
                    placeholder="Role"
                  />
                  <input
                    value={optionalExpCompany}
                    onChange={(e) => setOptionalExpCompany(e.target.value)}
                    className="pill-input"
                    placeholder="Company"
                  />
                </div>
                <input
                  value={optionalExpDuration}
                  onChange={(e) => setOptionalExpDuration(e.target.value)}
                  className="pill-input"
                  placeholder="Duration (e.g. Jan 2026 – Mar 2026)"
                />
                <textarea
                  rows={2}
                  value={optionalExpBullet}
                  onChange={(e) => setOptionalExpBullet(e.target.value)}
                  className="pill-input"
                  placeholder="What did you achieve?"
                />
              </div>
            </div>
          </div>

          {/* Optional Job Description */}
          <div className="surface-card p-6 space-y-2.5">
            <h2 className="text-sm font-semibold">Optional: Paste Job Description for Keyword Check</h2>
            <textarea
              rows={3}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="pill-input"
              placeholder="Paste the job posting snippet here to highlight missing ATS keywords…"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 pb-10">
            <button
              type="button"
              onClick={() => handleApplyAndEnhance(true)}
              disabled={tailoring}
              className="pill-btn-secondary"
            >
              Skip AI & Review Parsed Resume
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => handleApplyAndEnhance(false)}
              disabled={tailoring}
              className="pill-btn-primary px-6"
            >
              {tailoring ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Tailoring…
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Enhance with AI & Review
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Step 3: Editable Review Screen (Objective & Skills highlighted) + Live A4 Preview
  if (!resume) return null;

  const atsScore = calculateAtsScore(resume, targetRole || resume.targetRole, jobDescription);
  const highlightKeywords =
    tailorResult && tailorResult.matchedKeywords.length > 0
      ? tailorResult.matchedKeywords
      : atsScore.matchedKeywords;

  const handleAddMissingSkill = (item: SuggestedSkillItem) => {
    const existing = resume.skills[item.category];
    if (existing.some((s) => s.toLowerCase() === item.name.toLowerCase())) return;
    updateResume({
      ...resume,
      skills: {
        ...resume.skills,
        [item.category]: [...existing, item.name],
      },
    });
    onNotify('success', `Added ${item.name} to ${item.category} — ATS score updated!`);
  };

  const highlightIcon = (kind: string) => {
    switch (kind) {
      case 'experience':
        return <Briefcase className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />;
      case 'project':
        return <FolderGit2 className="w-3.5 h-3.5 text-gemini-accent shrink-0 mt-0.5" />;
      case 'education':
        return <GraduationCap className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />;
      case 'certification':
        return <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />;
      default:
        return <Code2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />;
    }
  };

  return (
    <div className="flex flex-col min-h-[calc(100dvh-3.5rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden w-full min-w-0">
      {/* Sticky Mobile Segmented Toggle (Edit | Preview) */}
      <div className="sticky top-14 sm:top-16 z-20 flex lg:hidden items-center px-3 py-2 border-b border-slate-200/70 dark:border-gemini-darkBorder bg-gemini-bg/95 dark:bg-gemini-darkBg/95 backdrop-blur-md print:hidden">
        <div className="flex w-full rounded-full bg-slate-200/70 dark:bg-gemini-darkSurface p-1 gap-1 border border-slate-200/80 dark:border-gemini-darkBorder">
          <button
            type="button"
            onClick={() => setMobileReviewTab('edit')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition-all ${
              mobileReviewTab === 'edit'
                ? 'bg-gemini-accent text-white shadow-sm'
                : 'text-slate-600 dark:text-gemini-darkMuted hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setMobileReviewTab('preview')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition-all ${
              mobileReviewTab === 'preview'
                ? 'bg-gemini-accent text-white shadow-sm'
                : 'text-slate-600 dark:text-gemini-darkMuted hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Preview
          </button>
        </div>
      </div>

      <div className="flex-1 grid lg:grid-cols-12 min-h-0 lg:overflow-hidden w-full min-w-0">
        {/* Editable Review Panel */}
        <div
          className={`lg:col-span-5 overflow-y-auto px-4 sm:px-6 py-5 space-y-4 border-r border-slate-200/70 dark:border-gemini-darkBorder print:hidden ${
            mobileReviewTab === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              onClick={() => setStep('tailor')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-gemini-accent"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Role Inputs
            </button>
            <button
              onClick={() => onOpenFullEditor(resume)}
              className="text-xs font-medium text-gemini-accent hover:underline"
            >
              Open Full Section Editor
            </button>
          </div>

          {/* Live Honest ATS Score Card */}
          <AtsScoreCard
            score={atsScore}
            onAddMissingSkill={handleAddMissingSkill}
          />

          {/* Recruiter Snapshot / "Why This Matches" */}
          {tailorResult && tailorResult.recruiterHighlights && tailorResult.recruiterHighlights.length > 0 && (
            <div className="rounded-3xl border border-emerald-200/80 dark:border-emerald-900 bg-emerald-50/55 dark:bg-emerald-950/30 p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  Why This Matches (Recruiter Snapshot)
                </span>
                <span className="rounded-full bg-white/80 dark:bg-gemini-darkBg px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                  Top matches ranked #1
                </span>
              </div>
              <div className="space-y-2">
                {tailorResult.recruiterHighlights.map((h, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs">
                    {highlightIcon(h.kind)}
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 dark:text-gemini-darkText leading-tight">
                        {h.title}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-gemini-darkMuted leading-snug">
                        {h.reason}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tailorResult && (
            <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-950/40 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  {tailorResult.mode === 'ai' ? `AI Tailored (${tailorResult.provider})` : 'Smart Rule-Based Tailoring'}
                </span>
                {tailorResult.matchedKeywords.length > 0 && (
                  <span className="text-[10px] font-medium rounded-full bg-white/80 dark:bg-gemini-darkBg px-2 py-0.5 text-indigo-700 dark:text-indigo-300">
                    {tailorResult.matchedKeywords.length} matches highlighted
                  </span>
                )}
              </div>
              <ul className="space-y-1 text-[11px] text-indigo-900/80 dark:text-indigo-200/90">
                {tailorResult.tips.slice(0, 3).map((tip, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3 h-3 shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Template Gallery Picker */}
          <div className="surface-card p-4 space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Choose Template (10 ATS-Safe Designs)
            </span>
            <TemplatePicker
              value={resume.template}
              onChange={(template) => updateResume({ ...resume, template })}
              compact
            />
          </div>

          {/* Highlighted Objective Section */}
          <div className="rounded-3xl border-2 border-gemini-accent/50 bg-blue-50/40 dark:bg-blue-950/25 p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-gemini-accent">
                Editable · Career Objective
              </span>
              <span className="rounded-full bg-gemini-accent/10 px-2 py-0.5 text-[10px] font-medium text-gemini-accent">
                Highlighted for role
              </span>
            </div>
            <textarea
              rows={4}
              value={resume.objective}
              onChange={(e) => updateResume({ ...resume, objective: e.target.value })}
              className="pill-input"
              placeholder="Write or refine your objective for this target role…"
            />
          </div>

          {/* Highlighted Skills Section */}
          <div className="rounded-3xl border-2 border-indigo-400/50 bg-indigo-50/35 dark:bg-indigo-950/20 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                Editable · Skills
              </span>
              <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium text-indigo-600 dark:text-indigo-300">
                Quick swap
              </span>
            </div>
            <TagInput
              label="Languages"
              tags={resume.skills.languages}
              onChange={(languages) => updateResume({ ...resume, skills: { ...resume.skills, languages } })}
            />
            <TagInput
              label="Frameworks & Libraries"
              tags={resume.skills.frameworks}
              onChange={(frameworks) => updateResume({ ...resume, skills: { ...resume.skills, frameworks } })}
            />
            <TagInput
              label="Tools & Platforms"
              tags={resume.skills.tools}
              onChange={(tools) => updateResume({ ...resume, skills: { ...resume.skills, tools } })}
              suggestions={suggestedSkills}
            />
            <TagInput
              label="Soft Skills"
              tags={resume.skills.softSkills}
              onChange={(softSkills) => updateResume({ ...resume, skills: { ...resume.skills, softSkills } })}
            />
          </div>

          {/* Quick Contact & Links Fix */}
          <div className="surface-card p-5 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Contact & Links
            </h3>
            <div className="grid sm:grid-cols-2 gap-2.5">
              <input
                value={resume.personalInfo.firstName}
                onChange={(e) =>
                  updateResume({
                    ...resume,
                    personalInfo: { ...resume.personalInfo, firstName: e.target.value },
                  })
                }
                className="pill-input"
                placeholder="First Name"
              />
              <input
                value={resume.personalInfo.lastName}
                onChange={(e) =>
                  updateResume({
                    ...resume,
                    personalInfo: { ...resume.personalInfo, lastName: e.target.value },
                  })
                }
                className="pill-input"
                placeholder="Last Name"
              />
              <input
                value={resume.personalInfo.email}
                onChange={(e) =>
                  updateResume({
                    ...resume,
                    personalInfo: { ...resume.personalInfo, email: e.target.value },
                  })
                }
                className="pill-input"
                placeholder="Email"
              />
              <input
                value={resume.personalInfo.phone}
                onChange={(e) =>
                  updateResume({
                    ...resume,
                    personalInfo: { ...resume.personalInfo, phone: e.target.value },
                  })
                }
                className="pill-input"
                placeholder="Phone"
              />
              <input
                value={resume.personalInfo.location}
                onChange={(e) =>
                  updateResume({
                    ...resume,
                    personalInfo: { ...resume.personalInfo, location: e.target.value },
                  })
                }
                className="pill-input"
                placeholder="City, Country"
              />
              <input
                value={resume.personalInfo.linkedin}
                onChange={(e) =>
                  updateResume({
                    ...resume,
                    personalInfo: { ...resume.personalInfo, linkedin: e.target.value },
                  })
                }
                className="pill-input"
                placeholder="LinkedIn URL"
              />
              <input
                value={resume.personalInfo.github}
                onChange={(e) =>
                  updateResume({
                    ...resume,
                    personalInfo: { ...resume.personalInfo, github: e.target.value },
                  })
                }
                className="pill-input"
                placeholder="GitHub URL"
              />
              <input
                value={resume.personalInfo.portfolio}
                onChange={(e) =>
                  updateResume({
                    ...resume,
                    personalInfo: { ...resume.personalInfo, portfolio: e.target.value },
                  })
                }
                className="pill-input"
                placeholder="Portfolio URL"
              />
            </div>
          </div>

          {/* Review & Edit Education */}
          <div className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Education ({resume.education.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  updateResume({
                    ...resume,
                    education: [
                      ...resume.education,
                      {
                        id: uid(),
                        degree: '',
                        branch: '',
                        college: '',
                        location: '',
                        graduationYear: '',
                        scoreType: 'CGPA',
                        score: '',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-[11px] font-medium text-gemini-accent hover:underline"
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>
            {resume.education.length === 0 && (
              <p className="text-xs text-slate-400">No education entries detected. Click Add to enter one.</p>
            )}
            {resume.education.map((edu) => (
              <div
                key={edu.id}
                className="space-y-2 p-3 rounded-2xl bg-slate-50/70 dark:bg-gemini-darkBg/50 border border-slate-200/70 dark:border-gemini-darkBorder"
              >
                <div className="grid sm:grid-cols-2 gap-2">
                  <input
                    value={edu.degree}
                    onChange={(e) =>
                      updateResume({
                        ...resume,
                        education: resume.education.map((it) =>
                          it.id === edu.id ? { ...it, degree: e.target.value } : it
                        ),
                      })
                    }
                    className="pill-input"
                    placeholder="Degree (B.Tech)"
                  />
                  <input
                    value={edu.branch}
                    onChange={(e) =>
                      updateResume({
                        ...resume,
                        education: resume.education.map((it) =>
                          it.id === edu.id ? { ...it, branch: e.target.value } : it
                        ),
                      })
                    }
                    className="pill-input"
                    placeholder="Branch / Major"
                  />
                  <input
                    value={edu.college}
                    onChange={(e) =>
                      updateResume({
                        ...resume,
                        education: resume.education.map((it) =>
                          it.id === edu.id ? { ...it, college: e.target.value } : it
                        ),
                      })
                    }
                    className="pill-input sm:col-span-2"
                    placeholder="College / University"
                  />
                  <input
                    value={edu.location}
                    onChange={(e) =>
                      updateResume({
                        ...resume,
                        education: resume.education.map((it) =>
                          it.id === edu.id ? { ...it, location: e.target.value } : it
                        ),
                      })
                    }
                    className="pill-input"
                    placeholder="Location"
                  />
                  <input
                    value={edu.graduationYear}
                    onChange={(e) =>
                      updateResume({
                        ...resume,
                        education: resume.education.map((it) =>
                          it.id === edu.id ? { ...it, graduationYear: e.target.value } : it
                        ),
                      })
                    }
                    className="pill-input"
                    placeholder="Dates / Year"
                  />
                  <select
                    value={edu.scoreType}
                    onChange={(e) =>
                      updateResume({
                        ...resume,
                        education: resume.education.map((it) =>
                          it.id === edu.id
                            ? { ...it, scoreType: e.target.value as 'CGPA' | 'Percentage' }
                            : it
                        ),
                      })
                    }
                    className="pill-input"
                  >
                    <option value="CGPA">CGPA</option>
                    <option value="Percentage">Percentage</option>
                  </select>
                  <input
                    value={edu.score}
                    onChange={(e) =>
                      updateResume({
                        ...resume,
                        education: resume.education.map((it) =>
                          it.id === edu.id ? { ...it, score: e.target.value } : it
                        ),
                      })
                    }
                    className="pill-input"
                    placeholder="Score (e.g. 8.9/10)"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateResume({
                      ...resume,
                      education: resume.education.filter((it) => it.id !== edu.id),
                    })
                  }
                  className="text-[11px] text-slate-400 hover:text-red-500 transition-colors"
                >
                  Remove education entry
                </button>
              </div>
            ))}
          </div>

          {/* Review & Edit Experience / Internships */}
          <div className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Experience & Internships ({resume.experience.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  updateResume({
                    ...resume,
                    experience: [
                      ...resume.experience,
                      { id: uid(), role: '', company: '', location: '', duration: '', bullets: [''] },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-[11px] font-medium text-gemini-accent hover:underline"
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>
            {resume.experience.length === 0 && (
              <p className="text-xs text-slate-400">No experience entries detected.</p>
            )}
            {resume.experience.map((exp) => (
              <div
                key={exp.id}
                className="space-y-2 p-3 rounded-2xl bg-slate-50/70 dark:bg-gemini-darkBg/50 border border-slate-200/70 dark:border-gemini-darkBorder"
              >
                <div className="grid sm:grid-cols-2 gap-2">
                  <input
                    value={exp.role}
                    onChange={(e) =>
                      updateResume({
                        ...resume,
                        experience: resume.experience.map((it) =>
                          it.id === exp.id ? { ...it, role: e.target.value } : it
                        ),
                      })
                    }
                    className="pill-input font-medium"
                    placeholder="Role / Title"
                  />
                  <input
                    value={exp.company}
                    onChange={(e) =>
                      updateResume({
                        ...resume,
                        experience: resume.experience.map((it) =>
                          it.id === exp.id ? { ...it, company: e.target.value } : it
                        ),
                      })
                    }
                    className="pill-input"
                    placeholder="Company"
                  />
                  <input
                    value={exp.location}
                    onChange={(e) =>
                      updateResume({
                        ...resume,
                        experience: resume.experience.map((it) =>
                          it.id === exp.id ? { ...it, location: e.target.value } : it
                        ),
                      })
                    }
                    className="pill-input"
                    placeholder="Location"
                  />
                  <input
                    value={exp.duration}
                    onChange={(e) =>
                      updateResume({
                        ...resume,
                        experience: resume.experience.map((it) =>
                          it.id === exp.id ? { ...it, duration: e.target.value } : it
                        ),
                      })
                    }
                    className="pill-input"
                    placeholder="Duration (MM/YYYY - MM/YYYY)"
                  />
                </div>
                <BulletEditor
                  bullets={exp.bullets}
                  onChange={(bullets) =>
                    updateResume({
                      ...resume,
                      experience: resume.experience.map((it) =>
                        it.id === exp.id ? { ...it, bullets } : it
                      ),
                    })
                  }
                />
                <button
                  type="button"
                  onClick={() =>
                    updateResume({
                      ...resume,
                      experience: resume.experience.filter((it) => it.id !== exp.id),
                    })
                  }
                  className="text-[11px] text-slate-400 hover:text-red-500 transition-colors"
                >
                  Remove experience entry
                </button>
              </div>
            ))}
          </div>

          {/* Review & Edit Projects */}
          <div className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Projects ({resume.projects.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  updateResume({
                    ...resume,
                    projects: [
                      ...resume.projects,
                      { id: uid(), title: '', techStack: [], link: '', githubLink: '', duration: '', bullets: [''] },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-[11px] font-medium text-gemini-accent hover:underline"
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>
            {resume.projects.length === 0 && (
              <p className="text-xs text-slate-400">No projects detected.</p>
            )}
            {resume.projects.map((p) => (
              <div
                key={p.id}
                className="space-y-2 p-3 rounded-2xl bg-slate-50/70 dark:bg-gemini-darkBg/50 border border-slate-200/70 dark:border-gemini-darkBorder"
              >
                <div className="grid sm:grid-cols-3 gap-2">
                  <input
                    value={p.title}
                    onChange={(e) =>
                      updateResume({
                        ...resume,
                        projects: resume.projects.map((it) =>
                          it.id === p.id ? { ...it, title: e.target.value } : it
                        ),
                      })
                    }
                    className="pill-input font-medium sm:col-span-2"
                    placeholder="Project title"
                  />
                  <input
                    value={p.duration}
                    onChange={(e) =>
                      updateResume({
                        ...resume,
                        projects: resume.projects.map((it) =>
                          it.id === p.id ? { ...it, duration: e.target.value } : it
                        ),
                      })
                    }
                    className="pill-input"
                    placeholder="Date / Year"
                  />
                </div>
                <TagInput
                  label="Tech Stack"
                  tags={p.techStack}
                  onChange={(techStack) =>
                    updateResume({
                      ...resume,
                      projects: resume.projects.map((it) =>
                        it.id === p.id ? { ...it, techStack } : it
                      ),
                    })
                  }
                  placeholder="React, FastAPI, Plotly…"
                />
                <div className="grid sm:grid-cols-2 gap-2">
                  <input
                    value={p.link}
                    onChange={(e) =>
                      updateResume({
                        ...resume,
                        projects: resume.projects.map((it) =>
                          it.id === p.id ? { ...it, link: e.target.value } : it
                        ),
                      })
                    }
                    className="pill-input"
                    placeholder="Live link (optional)"
                  />
                  <input
                    value={p.githubLink}
                    onChange={(e) =>
                      updateResume({
                        ...resume,
                        projects: resume.projects.map((it) =>
                          it.id === p.id ? { ...it, githubLink: e.target.value } : it
                        ),
                      })
                    }
                    className="pill-input"
                    placeholder="GitHub link (optional)"
                  />
                </div>
                <BulletEditor
                  bullets={p.bullets}
                  onChange={(bullets) =>
                    updateResume({
                      ...resume,
                      projects: resume.projects.map((it) =>
                        it.id === p.id ? { ...it, bullets } : it
                      ),
                    })
                  }
                />
                <button
                  type="button"
                  onClick={() =>
                    updateResume({
                      ...resume,
                      projects: resume.projects.filter((it) => it.id !== p.id),
                    })
                  }
                  className="text-[11px] text-slate-400 hover:text-red-500 transition-colors"
                >
                  Remove project
                </button>
              </div>
            ))}
          </div>

          {/* Review & Edit Certifications */}
          <div className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Certifications ({resume.certifications.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  updateResume({
                    ...resume,
                    certifications: [
                      ...resume.certifications,
                      { id: uid(), name: '', issuer: '', date: '', link: '' },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-[11px] font-medium text-gemini-accent hover:underline"
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>
            {resume.certifications.length === 0 && (
              <p className="text-xs text-slate-400">No certifications detected.</p>
            )}
            {resume.certifications.map((cert) => (
              <div
                key={cert.id}
                className="grid sm:grid-cols-3 gap-2 items-center p-3 rounded-2xl bg-slate-50/70 dark:bg-gemini-darkBg/50 border border-slate-200/70 dark:border-gemini-darkBorder"
              >
                <input
                  value={cert.name}
                  onChange={(e) =>
                    updateResume({
                      ...resume,
                      certifications: resume.certifications.map((it) =>
                        it.id === cert.id ? { ...it, name: e.target.value } : it
                      ),
                    })
                  }
                  className="pill-input sm:col-span-2"
                  placeholder="Certification name"
                />
                <input
                  value={cert.date}
                  onChange={(e) =>
                    updateResume({
                      ...resume,
                      certifications: resume.certifications.map((it) =>
                        it.id === cert.id ? { ...it, date: e.target.value } : it
                      ),
                    })
                  }
                  className="pill-input"
                  placeholder="Date / Year"
                />
                <input
                  value={cert.issuer}
                  onChange={(e) =>
                    updateResume({
                      ...resume,
                      certifications: resume.certifications.map((it) =>
                        it.id === cert.id ? { ...it, issuer: e.target.value } : it
                      ),
                    })
                  }
                  className="pill-input sm:col-span-2"
                  placeholder="Issuer"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateResume({
                      ...resume,
                      certifications: resume.certifications.filter((it) => it.id !== cert.id),
                    })
                  }
                  className="text-[11px] text-slate-400 hover:text-red-500 text-left sm:text-right px-2"
                >
                  Remove
                </button>
                <input
                  value={cert.link}
                  onChange={(e) =>
                    updateResume({
                      ...resume,
                      certifications: resume.certifications.map((it) =>
                        it.id === cert.id ? { ...it, link: e.target.value } : it
                      ),
                    })
                  }
                  className="pill-input sm:col-span-3"
                  placeholder="Credential URL (optional)"
                />
              </div>
            ))}
          </div>

          {/* Review & Edit Leadership / Extracurriculars / Achievements */}
          <div className="surface-card p-5 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Achievements, Leadership & Extracurriculars ({resume.achievements.filter((a) => a.trim()).length})
            </h3>
            <BulletEditor
              bullets={resume.achievements}
              onChange={(achievements) => updateResume({ ...resume, achievements })}
              placeholder="e.g., Technical Lead, Coding Club (08/2024 - Present) — Organized hackathons for 300+ students."
              addLabel="Add achievement or leadership item"
            />
          </div>

          {/* Export CTA */}
          <div className="pb-10">
            <button
              onClick={() => onExport(resume)}
              className="pill-btn-primary w-full py-3"
            >
              <Download className="w-4 h-4" />
              Save & Export Resume (PDF / DOCX)
            </button>
          </div>
        </div>

        {/* Live A4 Preview */}
        <div
          className={`lg:col-span-7 min-h-0 flex flex-col bg-slate-100/70 dark:bg-gemini-darkBg ${
            mobileReviewTab === 'edit' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <ResumePreview resume={resume} highlightKeywords={highlightKeywords} />
        </div>
      </div>
    </div>
  );
};
