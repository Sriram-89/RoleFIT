export type TemplateId =
  | 'classic-minimal'
  | 'modern-clean'
  | 'technical-compact'
  | 'executive-slate'
  | 'fresh-graduate'
  | 'research-academic'
  | 'startup-product'
  | 'minimalist-grid-header'
  | 'crisp-monochrome'
  | 'data-analytics';

export type ScoreType = 'CGPA' | 'Percentage';
export type SkillCategory = 'languages' | 'frameworks' | 'tools' | 'softSkills';

export type AppView =
  | 'home'
  | 'scratch'
  | 'tailor'
  | 'privacy'
  | 'terms'
  | 'about'
  | 'tips';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  avatarInitials: string;
  avatarColor: string;
  photoURL?: string;
  provider: 'firebase-google' | 'firebase-password';
}

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  branch: string;
  college: string;
  location: string;
  graduationYear: string;
  scoreType: ScoreType;
  score: string;
}

export interface SkillsGroup {
  languages: string[];
  frameworks: string[];
  tools: string[];
  softSkills: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  duration: string;
  bullets: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  techStack: string[];
  link: string;
  githubLink: string;
  duration: string;
  bullets: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  link: string;
}

export interface ResumeData {
  id: string;
  title: string;
  targetRole: string;
  targetCompany: string;
  template: TemplateId;
  source: 'scratch' | 'uploaded';
  updatedAt: string;
  personalInfo: PersonalInfo;
  objective: string;
  education: EducationItem[];
  skills: SkillsGroup;
  experience: ExperienceItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  achievements: string[];
}

export interface ParseResponse {
  filename: string;
  fileType: 'pdf' | 'docx';
  parserUsed: string;
  rawText: string;
  warnings: string[];
  resume: ResumeData;
}

export interface SuggestedSkillItem {
  name: string;
  category: SkillCategory;
}

export interface AtsCategoryScore {
  key: string;
  label: string;
  earned: number;
  max: number;
  detail: string;
}

export interface AtsScoreResponse {
  totalScore: number;
  grade: string;
  hasJobDescription: boolean;
  breakdown: AtsCategoryScore[];
  matchedKeywords: string[];
  missingKeywords: string[];
  missingSkills: SuggestedSkillItem[];
  actionableFixes: string[];
  wordCount: number;
}

export interface RecruiterHighlight {
  title: string;
  reason: string;
  kind: 'project' | 'experience' | 'skills' | 'education' | 'certification';
}

export interface TailorResponse {
  mode: 'ai' | 'rule-based';
  provider: string;
  suggestedObjective: string;
  suggestedSkills: SkillsGroup;
  improvedBulletsNote: string;
  addedKeywords: string[];
  matchedKeywords: string[];
  missingSkills: SuggestedSkillItem[];
  reorderedProjectIds: string[];
  reorderedExperienceIds: string[];
  recruiterHighlights: RecruiterHighlight[];
  tips: string[];
  resume: ResumeData;
}

export const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID().slice(0, 10)
    : Math.random().toString(36).slice(2, 12);

export function createEmptyResume(overrides?: Partial<ResumeData>): ResumeData {
  return {
    id: uid() + '-' + Date.now().toString(36),
    title: 'Untitled_Resume',
    targetRole: '',
    targetCompany: '',
    template: 'classic-minimal',
    source: 'scratch',
    updatedAt: new Date().toISOString(),
    personalInfo: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      github: '',
      portfolio: '',
    },
    objective: '',
    education: [
      {
        id: uid(),
        degree: 'B.Tech',
        branch: '',
        college: '',
        location: '',
        graduationYear: '',
        scoreType: 'CGPA',
        score: '',
      },
    ],
    skills: {
      languages: [],
      frameworks: [],
      tools: [],
      softSkills: [],
    },
    experience: [],
    projects: [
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
    certifications: [],
    achievements: [''],
    ...overrides,
  };
}
