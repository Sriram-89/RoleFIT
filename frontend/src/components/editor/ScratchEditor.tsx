import React, { useState } from 'react';
import {
  User,
  Target,
  GraduationCap,
  Code2,
  FolderGit2,
  Briefcase,
  Award,
  Trophy,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Eye,
  Pencil,
  Sparkles,
  Download,
  Link2,
  Linkedin,
  Github,
  Globe,
} from 'lucide-react';
import type { ResumeData, SuggestedSkillItem } from '../../types/resume';
import { uid } from '../../types/resume';
import { getSuggestedSkillsForRole } from '../../data/roleSkills';
import { calculateAtsScore } from '../../lib/atsScore';
import { TagInput } from './TagInput';
import { BulletEditor } from './BulletEditor';
import { TemplatePicker } from './TemplatePicker';
import { AtsScoreCard } from '../ats/AtsScoreCard';
import { ResumePreview } from '../preview/ResumePreview';

interface ScratchEditorProps {
  resume: ResumeData;
  jobDescription?: string;
  onChange: (next: ResumeData) => void;
  onExport: () => void;
  onEnhanceObjective: () => Promise<void>;
  enhancing: boolean;
}

type SectionKey =
  | 'template'
  | 'personal'
  | 'objective'
  | 'education'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'certifications'
  | 'achievements';

export const ScratchEditor: React.FC<ScratchEditorProps> = ({
  resume,
  jobDescription = '',
  onChange,
  onExport,
  onEnhanceObjective,
  enhancing,
}) => {
  const [openSection, setOpenSection] = useState<SectionKey>('personal');
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');

  const atsScore = calculateAtsScore(resume, resume.targetRole, jobDescription);

  const handleAddMissingSkill = (item: SuggestedSkillItem) => {
    const existing = resume.skills[item.category];
    if (existing.some((s) => s.toLowerCase() === item.name.toLowerCase())) return;
    onChange({
      ...resume,
      skills: {
        ...resume.skills,
        [item.category]: [...existing, item.name],
      },
    });
  };

  const toggle = (key: SectionKey) =>
    setOpenSection((prev) => (prev === key ? 'personal' : key));

  const updatePersonal = (field: keyof ResumeData['personalInfo'], value: string) => {
    onChange({
      ...resume,
      personalInfo: { ...resume.personalInfo, [field]: value },
    });
  };

  const suggestedSkills = getSuggestedSkillsForRole(resume.targetRole);

  const sections: {
    key: SectionKey;
    label: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { key: 'template', label: 'Template & Target Role', subtitle: 'Pick ATS layout & role label', icon: Sparkles },
    { key: 'personal', label: 'Personal Information', subtitle: 'Name, contact & profile links', icon: User },
    { key: 'objective', label: 'Career Objective / Summary', subtitle: 'Short pitch tailored to the role', icon: Target },
    { key: 'education', label: 'Education', subtitle: `${resume.education.length} entr${resume.education.length === 1 ? 'y' : 'ies'}`, icon: GraduationCap },
    { key: 'skills', label: 'Skills', subtitle: 'Languages, frameworks, tools & soft skills', icon: Code2 },
    { key: 'projects', label: 'Projects', subtitle: `${resume.projects.length} project${resume.projects.length === 1 ? '' : 's'}`, icon: FolderGit2 },
    { key: 'experience', label: 'Experience / Internships', subtitle: `${resume.experience.length} entr${resume.experience.length === 1 ? 'y' : 'ies'}`, icon: Briefcase },
    { key: 'certifications', label: 'Certifications', subtitle: `${resume.certifications.length} added`, icon: Award },
    { key: 'achievements', label: 'Achievements & Extracurriculars', subtitle: 'Hackathons, clubs & awards', icon: Trophy },
  ];

  return (
    <div className="flex flex-col min-h-[calc(100dvh-3.5rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden w-full min-w-0">
      {/* Sticky Mobile Segmented Toggle (Edit | Preview) */}
      <div className="sticky top-14 sm:top-16 z-20 flex lg:hidden items-center px-3 py-2 border-b border-slate-200/70 dark:border-gemini-darkBorder bg-gemini-bg/95 dark:bg-gemini-darkBg/95 backdrop-blur-md print:hidden">
        <div className="flex w-full rounded-full bg-slate-200/70 dark:bg-gemini-darkSurface p-1 gap-1 border border-slate-200/80 dark:border-gemini-darkBorder">
          <button
            type="button"
            onClick={() => setMobileTab('edit')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition-all ${
              mobileTab === 'edit'
                ? 'bg-gemini-accent text-white shadow-sm'
                : 'text-slate-600 dark:text-gemini-darkMuted hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition-all ${
              mobileTab === 'preview'
                ? 'bg-gemini-accent text-white shadow-sm'
                : 'text-slate-600 dark:text-gemini-darkMuted hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Preview
          </button>
        </div>
      </div>

      {/* Split Workspace */}
      <div className="flex-1 grid lg:grid-cols-12 min-h-0 lg:overflow-hidden w-full min-w-0">
        {/* Left Guided Form */}
        <div
          className={`lg:col-span-5 xl:col-span-5 overflow-y-auto px-4 sm:px-6 py-5 space-y-3 border-r border-slate-200/70 dark:border-gemini-darkBorder print:hidden ${
            mobileTab === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Template Gallery Strip */}
          <div className="surface-card p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gemini-darkMuted">
                10 ATS-Friendly Templates
              </span>
              <button
                type="button"
                onClick={onExport}
                className="inline-flex items-center gap-1 text-xs font-medium text-gemini-accent hover:underline"
              >
                <Download className="w-3.5 h-3.5" />
                Export
              </button>
            </div>
            <TemplatePicker
              value={resume.template}
              onChange={(template) => onChange({ ...resume, template })}
              compact
            />
          </div>

          {/* Live ATS Score Card */}
          <AtsScoreCard
            score={atsScore}
            onAddMissingSkill={handleAddMissingSkill}
            compact
          />

          {/* Accordion Stepper */}
          <div className="space-y-2.5 pb-10">
            {sections.slice(1).map(({ key, label, subtitle, icon: Icon }) => {
              const isOpen = openSection === key;
              return (
                <div key={key} className="surface-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggle(key)}
                    className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-slate-50/70 dark:hover:bg-gemini-darkHover/40 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-gemini-accent flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold truncate">{label}</h3>
                        <p className="text-[11px] text-slate-500 dark:text-gemini-darkMuted truncate">
                          {subtitle}
                        </p>
                      </div>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 border-t border-slate-100 dark:border-gemini-darkBorder space-y-4">
                      {key === 'personal' && (
                        <div className="space-y-3 pt-2">
                          <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-slate-600 dark:text-gemini-darkMuted mb-1">
                                Target Role (for grouping)
                              </label>
                              <input
                                value={resume.targetRole}
                                onChange={(e) => onChange({ ...resume, targetRole: e.target.value })}
                                className="pill-input"
                                placeholder="e.g. Software Engineer Intern"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-slate-600 dark:text-gemini-darkMuted mb-1">
                                Target Company
                              </label>
                              <input
                                value={resume.targetCompany}
                                onChange={(e) => onChange({ ...resume, targetCompany: e.target.value })}
                                className="pill-input"
                                placeholder="e.g. TCS / Google"
                              />
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-slate-600 dark:text-gemini-darkMuted mb-1">
                                First Name
                              </label>
                              <input
                                value={resume.personalInfo.firstName}
                                onChange={(e) => updatePersonal('firstName', e.target.value)}
                                className="pill-input"
                                placeholder="First name"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-slate-600 dark:text-gemini-darkMuted mb-1">
                                Surname / Last Name
                              </label>
                              <input
                                value={resume.personalInfo.lastName}
                                onChange={(e) => updatePersonal('lastName', e.target.value)}
                                className="pill-input"
                                placeholder="Last name"
                              />
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-slate-600 dark:text-gemini-darkMuted mb-1">
                                Email
                              </label>
                              <input
                                type="email"
                                value={resume.personalInfo.email}
                                onChange={(e) => updatePersonal('email', e.target.value)}
                                className="pill-input"
                                placeholder="you@gmail.com"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-slate-600 dark:text-gemini-darkMuted mb-1">
                                Phone
                              </label>
                              <input
                                value={resume.personalInfo.phone}
                                onChange={(e) => updatePersonal('phone', e.target.value)}
                                className="pill-input"
                                placeholder="+91 98765 43210"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-slate-600 dark:text-gemini-darkMuted mb-1">
                              Location
                            </label>
                            <input
                              value={resume.personalInfo.location}
                              onChange={(e) => updatePersonal('location', e.target.value)}
                              className="pill-input"
                              placeholder="Hyderabad, India"
                            />
                          </div>

                          {/* Highlighted Clickable Profile Links Box */}
                          <div className="rounded-2xl border border-blue-200/80 dark:border-blue-900/70 bg-blue-50/45 dark:bg-blue-950/20 p-3.5 space-y-2.5">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-gemini-accent dark:text-blue-300">
                              <Link2 className="w-3.5 h-3.5" />
                              Clickable Profile Links (PDF & Word)
                            </div>
                            <div className="grid sm:grid-cols-2 gap-2.5">
                              <div>
                                <label className="flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-gemini-darkMuted mb-1">
                                  <Linkedin className="w-3 h-3 text-gemini-accent" />
                                  LinkedIn URL
                                </label>
                                <input
                                  value={resume.personalInfo.linkedin}
                                  onChange={(e) => updatePersonal('linkedin', e.target.value)}
                                  className="pill-input"
                                  placeholder="linkedin.com/in/username"
                                />
                              </div>
                              <div>
                                <label className="flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-gemini-darkMuted mb-1">
                                  <Github className="w-3 h-3 text-slate-700 dark:text-slate-300" />
                                  GitHub Profile URL
                                </label>
                                <input
                                  value={resume.personalInfo.github}
                                  onChange={(e) => updatePersonal('github', e.target.value)}
                                  className="pill-input"
                                  placeholder="github.com/username"
                                />
                              </div>
                            </div>
                            <div>
                              <label className="flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-gemini-darkMuted mb-1">
                                <Globe className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                                Portfolio / Personal Website URL
                              </label>
                              <input
                                value={resume.personalInfo.portfolio}
                                onChange={(e) => updatePersonal('portfolio', e.target.value)}
                                className="pill-input"
                                placeholder="https://yourname.dev"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {key === 'objective' && (
                        <div className="space-y-3 pt-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-slate-500 dark:text-gemini-darkMuted">
                              Keep it crisp: 2–3 sentences tailored to your target role.
                            </span>
                            <button
                              type="button"
                              onClick={onEnhanceObjective}
                              disabled={enhancing}
                              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 px-3 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 transition-colors disabled:opacity-50 shrink-0"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              {enhancing ? 'Drafting…' : 'Enhance with AI'}
                            </button>
                          </div>
                          <textarea
                            rows={4}
                            value={resume.objective}
                            onChange={(e) => onChange({ ...resume, objective: e.target.value })}
                            className="pill-input"
                            placeholder="Motivated B.Tech Computer Science student seeking a Software Engineer Intern role…"
                          />
                        </div>
                      )}

                      {key === 'education' && (
                        <div className="space-y-4 pt-2">
                          {resume.education.map((edu, idx) => (
                            <div
                              key={edu.id}
                              className="rounded-2xl border border-slate-200/80 dark:border-gemini-darkBorder p-4 space-y-3 bg-slate-50/50 dark:bg-gemini-darkBg/40"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-500">
                                  Education #{idx + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onChange({
                                      ...resume,
                                      education: resume.education.filter((e) => e.id !== edu.id),
                                    })
                                  }
                                  className="text-slate-400 hover:text-red-500"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <div className="grid sm:grid-cols-2 gap-3">
                                <input
                                  value={edu.degree}
                                  onChange={(e) =>
                                    onChange({
                                      ...resume,
                                      education: resume.education.map((it) =>
                                        it.id === edu.id ? { ...it, degree: e.target.value } : it
                                      ),
                                    })
                                  }
                                  className="pill-input"
                                  placeholder="Degree (e.g. B.Tech)"
                                />
                                <input
                                  value={edu.branch}
                                  onChange={(e) =>
                                    onChange({
                                      ...resume,
                                      education: resume.education.map((it) =>
                                        it.id === edu.id ? { ...it, branch: e.target.value } : it
                                      ),
                                    })
                                  }
                                  className="pill-input"
                                  placeholder="Branch / Major (e.g. CSE)"
                                />
                              </div>
                              <input
                                value={edu.college}
                                onChange={(e) =>
                                  onChange({
                                    ...resume,
                                    education: resume.education.map((it) =>
                                      it.id === edu.id ? { ...it, college: e.target.value } : it
                                    ),
                                  })
                                }
                                className="pill-input"
                                placeholder="College / University"
                              />
                              <div className="grid grid-cols-3 gap-2.5">
                                <input
                                  value={edu.graduationYear}
                                  onChange={(e) =>
                                    onChange({
                                      ...resume,
                                      education: resume.education.map((it) =>
                                        it.id === edu.id ? { ...it, graduationYear: e.target.value } : it
                                      ),
                                    })
                                  }
                                  className="pill-input"
                                  placeholder="Year (2026)"
                                />
                                <select
                                  value={edu.scoreType}
                                  onChange={(e) =>
                                    onChange({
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
                                  <option value="Percentage">%</option>
                                </select>
                                <input
                                  value={edu.score}
                                  onChange={(e) =>
                                    onChange({
                                      ...resume,
                                      education: resume.education.map((it) =>
                                        it.id === edu.id ? { ...it, score: e.target.value } : it
                                      ),
                                    })
                                  }
                                  className="pill-input"
                                  placeholder={edu.scoreType === 'CGPA' ? '8.8/10' : '92%'}
                                />
                              </div>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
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
                            className="pill-btn-secondary w-full"
                          >
                            <Plus className="w-4 h-4" />
                            Add Education Entry
                          </button>
                        </div>
                      )}

                      {key === 'skills' && (
                        <div className="space-y-4 pt-2">
                          <TagInput
                            label="Programming Languages"
                            tags={resume.skills.languages}
                            onChange={(languages) =>
                              onChange({ ...resume, skills: { ...resume.skills, languages } })
                            }
                            placeholder="Python, Java, TypeScript…"
                            suggestions={['Python', 'Java', 'JavaScript', 'TypeScript', 'C++', 'SQL']}
                          />
                          <TagInput
                            label="Frameworks & Libraries"
                            tags={resume.skills.frameworks}
                            onChange={(frameworks) =>
                              onChange({ ...resume, skills: { ...resume.skills, frameworks } })
                            }
                            placeholder="React, FastAPI, Node.js…"
                            suggestions={['React', 'Next.js', 'FastAPI', 'Spring Boot', 'Tailwind CSS', 'Node.js']}
                          />
                          <TagInput
                            label="Tools & Platforms"
                            tags={resume.skills.tools}
                            onChange={(tools) =>
                              onChange({ ...resume, skills: { ...resume.skills, tools } })
                            }
                            placeholder="Git, Docker, AWS, PostgreSQL…"
                            suggestions={suggestedSkills}
                          />
                          <TagInput
                            label="Soft Skills"
                            tags={resume.skills.softSkills}
                            onChange={(softSkills) =>
                              onChange({ ...resume, skills: { ...resume.skills, softSkills } })
                            }
                            placeholder="Communication, Leadership…"
                            suggestions={['Problem Solving', 'Teamwork', 'Communication', 'Leadership', 'Agile']}
                          />
                        </div>
                      )}

                      {key === 'projects' && (
                        <div className="space-y-4 pt-2">
                          {resume.projects.map((proj, idx) => (
                            <div
                              key={proj.id}
                              className="rounded-2xl border border-slate-200/80 dark:border-gemini-darkBorder p-4 space-y-3 bg-slate-50/50 dark:bg-gemini-darkBg/40"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-500">
                                  Project #{idx + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onChange({
                                      ...resume,
                                      projects: resume.projects.filter((p) => p.id !== proj.id),
                                    })
                                  }
                                  className="text-slate-400 hover:text-red-500"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <div className="grid sm:grid-cols-3 gap-2.5">
                                <input
                                  value={proj.title}
                                  onChange={(e) =>
                                    onChange({
                                      ...resume,
                                      projects: resume.projects.map((it) =>
                                        it.id === proj.id ? { ...it, title: e.target.value } : it
                                      ),
                                    })
                                  }
                                  className="pill-input sm:col-span-2"
                                  placeholder="Project Title"
                                />
                                <input
                                  value={proj.duration}
                                  onChange={(e) =>
                                    onChange({
                                      ...resume,
                                      projects: resume.projects.map((it) =>
                                        it.id === proj.id ? { ...it, duration: e.target.value } : it
                                      ),
                                    })
                                  }
                                  className="pill-input"
                                  placeholder="Year / Term"
                                />
                              </div>
                              <TagInput
                                label="Tech Stack"
                                tags={proj.techStack}
                                onChange={(techStack) =>
                                  onChange({
                                    ...resume,
                                    projects: resume.projects.map((it) =>
                                      it.id === proj.id ? { ...it, techStack } : it
                                    ),
                                  })
                                }
                                placeholder="React, FastAPI, PostgreSQL…"
                              />
                              <div className="grid sm:grid-cols-2 gap-2.5">
                                <div>
                                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                    Live Demo URL
                                  </label>
                                  <input
                                    value={proj.link}
                                    onChange={(e) =>
                                      onChange({
                                        ...resume,
                                        projects: resume.projects.map((it) =>
                                          it.id === proj.id ? { ...it, link: e.target.value } : it
                                        ),
                                      })
                                    }
                                    className="pill-input"
                                    placeholder="https://myproject.vercel.app"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                    GitHub Repo URL
                                  </label>
                                  <input
                                    value={proj.githubLink}
                                    onChange={(e) =>
                                      onChange({
                                        ...resume,
                                        projects: resume.projects.map((it) =>
                                          it.id === proj.id ? { ...it, githubLink: e.target.value } : it
                                        ),
                                      })
                                    }
                                    className="pill-input"
                                    placeholder="https://github.com/user/repo"
                                  />
                                </div>
                              </div>
                              <BulletEditor
                                bullets={proj.bullets}
                                onChange={(bullets) =>
                                  onChange({
                                    ...resume,
                                    projects: resume.projects.map((it) =>
                                      it.id === proj.id ? { ...it, bullets } : it
                                    ),
                                  })
                                }
                              />
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...resume,
                                projects: [
                                  ...resume.projects,
                                  {
                                    id: uid(),
                                    title: '',
                                    techStack: [],
                                    link: '',
                                    githubLink: '',
                                    duration: '',
                                    bullets: [''],
                                  },
                                ],
                              })
                            }
                            className="pill-btn-secondary w-full"
                          >
                            <Plus className="w-4 h-4" />
                            Add Project
                          </button>
                        </div>
                      )}

                      {key === 'experience' && (
                        <div className="space-y-4 pt-2">
                          {resume.experience.length === 0 && (
                            <p className="text-xs text-slate-500 dark:text-gemini-darkMuted">
                              No internships yet? That is totally fine — skip this or add freelance, club, or teaching assistant roles.
                            </p>
                          )}
                          {resume.experience.map((exp, idx) => (
                            <div
                              key={exp.id}
                              className="rounded-2xl border border-slate-200/80 dark:border-gemini-darkBorder p-4 space-y-3 bg-slate-50/50 dark:bg-gemini-darkBg/40"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-500">
                                  Experience #{idx + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onChange({
                                      ...resume,
                                      experience: resume.experience.filter((e) => e.id !== exp.id),
                                    })
                                  }
                                  className="text-slate-400 hover:text-red-500"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <div className="grid sm:grid-cols-2 gap-2.5">
                                <input
                                  value={exp.role}
                                  onChange={(e) =>
                                    onChange({
                                      ...resume,
                                      experience: resume.experience.map((it) =>
                                        it.id === exp.id ? { ...it, role: e.target.value } : it
                                      ),
                                    })
                                  }
                                  className="pill-input"
                                  placeholder="Role (e.g. SWE Intern)"
                                />
                                <input
                                  value={exp.company}
                                  onChange={(e) =>
                                    onChange({
                                      ...resume,
                                      experience: resume.experience.map((it) =>
                                        it.id === exp.id ? { ...it, company: e.target.value } : it
                                      ),
                                    })
                                  }
                                  className="pill-input"
                                  placeholder="Company"
                                />
                              </div>
                              <div className="grid sm:grid-cols-2 gap-2.5">
                                <input
                                  value={exp.duration}
                                  onChange={(e) =>
                                    onChange({
                                      ...resume,
                                      experience: resume.experience.map((it) =>
                                        it.id === exp.id ? { ...it, duration: e.target.value } : it
                                      ),
                                    })
                                  }
                                  className="pill-input"
                                  placeholder="May 2025 – Jul 2025"
                                />
                                <input
                                  value={exp.location}
                                  onChange={(e) =>
                                    onChange({
                                      ...resume,
                                      experience: resume.experience.map((it) =>
                                        it.id === exp.id ? { ...it, location: e.target.value } : it
                                      ),
                                    })
                                  }
                                  className="pill-input"
                                  placeholder="Remote / City"
                                />
                              </div>
                              <BulletEditor
                                bullets={exp.bullets}
                                onChange={(bullets) =>
                                  onChange({
                                    ...resume,
                                    experience: resume.experience.map((it) =>
                                      it.id === exp.id ? { ...it, bullets } : it
                                    ),
                                  })
                                }
                              />
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...resume,
                                experience: [
                                  ...resume.experience,
                                  {
                                    id: uid(),
                                    role: '',
                                    company: '',
                                    location: '',
                                    duration: '',
                                    bullets: [''],
                                  },
                                ],
                              })
                            }
                            className="pill-btn-secondary w-full"
                          >
                            <Plus className="w-4 h-4" />
                            Add Experience / Internship
                          </button>
                        </div>
                      )}

                      {key === 'certifications' && (
                        <div className="space-y-3 pt-2">
                          {resume.certifications.map((cert) => (
                            <div
                              key={cert.id}
                              className="rounded-2xl border border-slate-200/80 dark:border-gemini-darkBorder p-3.5 space-y-2.5 bg-slate-50/50 dark:bg-gemini-darkBg/40"
                            >
                              <div className="flex items-center gap-2">
                                <input
                                  value={cert.name}
                                  onChange={(e) =>
                                    onChange({
                                      ...resume,
                                      certifications: resume.certifications.map((it) =>
                                        it.id === cert.id ? { ...it, name: e.target.value } : it
                                      ),
                                    })
                                  }
                                  className="pill-input"
                                  placeholder="Certification Name"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    onChange({
                                      ...resume,
                                      certifications: resume.certifications.filter((c) => c.id !== cert.id),
                                    })
                                  }
                                  className="text-slate-400 hover:text-red-500 p-1.5"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <div className="grid sm:grid-cols-2 gap-2.5">
                                <input
                                  value={cert.issuer}
                                  onChange={(e) =>
                                    onChange({
                                      ...resume,
                                      certifications: resume.certifications.map((it) =>
                                        it.id === cert.id ? { ...it, issuer: e.target.value } : it
                                      ),
                                    })
                                  }
                                  className="pill-input"
                                  placeholder="Issuer (AWS, Coursera…)"
                                />
                                <input
                                  value={cert.date}
                                  onChange={(e) =>
                                    onChange({
                                      ...resume,
                                      certifications: resume.certifications.map((it) =>
                                        it.id === cert.id ? { ...it, date: e.target.value } : it
                                      ),
                                    })
                                  }
                                  className="pill-input"
                                  placeholder="Year (e.g. 2025)"
                                />
                              </div>
                              <input
                                value={cert.link}
                                onChange={(e) =>
                                  onChange({
                                    ...resume,
                                    certifications: resume.certifications.map((it) =>
                                      it.id === cert.id ? { ...it, link: e.target.value } : it
                                    ),
                                  })
                                }
                                className="pill-input"
                                placeholder="Credential URL (optional)"
                              />
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...resume,
                                certifications: [
                                  ...resume.certifications,
                                  { id: uid(), name: '', issuer: '', date: '', link: '' },
                                ],
                              })
                            }
                            className="pill-btn-secondary w-full"
                          >
                            <Plus className="w-4 h-4" />
                            Add Certification
                          </button>
                        </div>
                      )}

                      {key === 'achievements' && (
                        <div className="pt-2">
                          <BulletEditor
                            bullets={resume.achievements}
                            onChange={(achievements) => onChange({ ...resume, achievements })}
                            placeholder="e.g., Winner at Smart India Hackathon 2025…"
                            addLabel="Add achievement / activity"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Live A4 Preview */}
        <div
          className={`lg:col-span-7 xl:col-span-7 min-h-0 flex flex-col bg-slate-100/70 dark:bg-gemini-darkBg ${
            mobileTab === 'edit' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <ResumePreview resume={resume} />
        </div>
      </div>
    </div>
  );
};
