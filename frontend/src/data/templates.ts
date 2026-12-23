import type { TemplateId } from '../types/resume';

export type TemplateCategory = 'All' | 'Tech' | 'Fresher' | 'Minimal' | 'Corporate';

export type SectionKey =
  | 'objective'
  | 'education'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'certifications'
  | 'achievements';

export interface TemplateMeta {
  id: TemplateId;
  name: string;
  desc: string;
  categories: Exclude<TemplateCategory, 'All'>[];
  accent: string;
  linkColor: string;
  fontClass: string;
  headerStyle: 'center' | 'left' | 'split' | 'left-rule';
  headingUpper: boolean;
  headingStyle: 'line' | 'thick' | 'subtle' | 'double';
  skillsStyle: 'plain' | 'pills' | 'shaded';
  paddingClass: string;
  textSizeClass: string;
  order: SectionKey[];
}

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  'All',
  'Tech',
  'Fresher',
  'Minimal',
  'Corporate',
];

export const TEMPLATES: TemplateMeta[] = [
  {
    id: 'classic-minimal',
    name: 'Classic Minimal',
    desc: 'Serif, traditional single-column layout.',
    categories: ['Minimal', 'Corporate'],
    accent: '#1F2937',
    linkColor: '#1D4ED8',
    fontClass: 'font-serif',
    headerStyle: 'center',
    headingUpper: true,
    headingStyle: 'line',
    skillsStyle: 'plain',
    paddingClass: 'px-[15mm] py-[14mm]',
    textSizeClass: 'text-[9.4pt] leading-[1.42]',
    order: ['objective', 'education', 'skills', 'experience', 'projects', 'certifications', 'achievements'],
  },
  {
    id: 'modern-clean',
    name: 'Modern Clean',
    desc: 'Sans-serif with crisp Gemini blue accents.',
    categories: ['Tech', 'Minimal'],
    accent: '#1A73E8',
    linkColor: '#1A73E8',
    fontClass: 'font-sans',
    headerStyle: 'left',
    headingUpper: true,
    headingStyle: 'line',
    skillsStyle: 'plain',
    paddingClass: 'px-[14mm] py-[13mm]',
    textSizeClass: 'text-[9.3pt] leading-[1.42]',
    order: ['objective', 'education', 'skills', 'experience', 'projects', 'certifications', 'achievements'],
  },
  {
    id: 'technical-compact',
    name: 'Technical Compact',
    desc: 'Tight spacing built for 1-page engineering CVs.',
    categories: ['Tech'],
    accent: '#0F172A',
    linkColor: '#2563EB',
    fontClass: 'font-sans',
    headerStyle: 'split',
    headingUpper: true,
    headingStyle: 'line',
    skillsStyle: 'plain',
    paddingClass: 'px-[11.5mm] py-[10.5mm]',
    textSizeClass: 'text-[8.7pt] leading-[1.34]',
    order: ['objective', 'skills', 'experience', 'projects', 'education', 'certifications', 'achievements'],
  },
  {
    id: 'executive-slate',
    name: 'Executive Slate',
    desc: 'Deep navy accents and bold corporate hierarchy.',
    categories: ['Corporate'],
    accent: '#1E3A5F',
    linkColor: '#1E40AF',
    fontClass: 'font-sans',
    headerStyle: 'left-rule',
    headingUpper: true,
    headingStyle: 'thick',
    skillsStyle: 'plain',
    paddingClass: 'px-[14mm] py-[13mm]',
    textSizeClass: 'text-[9.3pt] leading-[1.4]',
    order: ['objective', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
  },
  {
    id: 'fresh-graduate',
    name: 'Fresh Graduate',
    desc: 'Education & Projects placed high for students.',
    categories: ['Fresher', 'Minimal'],
    accent: '#0F766E',
    linkColor: '#0F766E',
    fontClass: 'font-sans',
    headerStyle: 'left',
    headingUpper: false,
    headingStyle: 'line',
    skillsStyle: 'plain',
    paddingClass: 'px-[14mm] py-[13mm]',
    textSizeClass: 'text-[9.3pt] leading-[1.4]',
    order: ['objective', 'education', 'projects', 'skills', 'experience', 'certifications', 'achievements'],
  },
  {
    id: 'research-academic',
    name: 'Research & Academic',
    desc: 'CV-style serif with refined academic dividers.',
    categories: ['Fresher', 'Minimal'],
    accent: '#18181B',
    linkColor: '#1E3A8A',
    fontClass: 'font-serif',
    headerStyle: 'center',
    headingUpper: false,
    headingStyle: 'double',
    skillsStyle: 'plain',
    paddingClass: 'px-[15mm] py-[14mm]',
    textSizeClass: 'text-[9.4pt] leading-[1.44]',
    order: ['objective', 'education', 'projects', 'experience', 'certifications', 'skills', 'achievements'],
  },
  {
    id: 'startup-product',
    name: 'Startup Product',
    desc: 'Clean modern type with ATS-safe pill skill tags.',
    categories: ['Tech', 'Fresher'],
    accent: '#4F46E5',
    linkColor: '#4F46E5',
    fontClass: 'font-sans',
    headerStyle: 'left',
    headingUpper: true,
    headingStyle: 'subtle',
    skillsStyle: 'pills',
    paddingClass: 'px-[13.5mm] py-[12.5mm]',
    textSizeClass: 'text-[9.1pt] leading-[1.4]',
    order: ['objective', 'skills', 'projects', 'experience', 'education', 'certifications', 'achievements'],
  },
  {
    id: 'minimalist-grid-header',
    name: 'Minimalist Grid Header',
    desc: 'Clean split contact header over single-column body.',
    categories: ['Minimal', 'Tech'],
    accent: '#18181B',
    linkColor: '#1D4ED8',
    fontClass: 'font-sans',
    headerStyle: 'split',
    headingUpper: true,
    headingStyle: 'subtle',
    skillsStyle: 'plain',
    paddingClass: 'px-[14mm] py-[13mm]',
    textSizeClass: 'text-[9.1pt] leading-[1.4]',
    order: ['objective', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
  },
  {
    id: 'crisp-monochrome',
    name: 'Crisp Monochrome',
    desc: 'Pure black & white — ultra-safe for legacy ATS.',
    categories: ['Corporate', 'Minimal'],
    accent: '#000000',
    linkColor: '#000000',
    fontClass: 'font-sans',
    headerStyle: 'center',
    headingUpper: true,
    headingStyle: 'line',
    skillsStyle: 'plain',
    paddingClass: 'px-[15mm] py-[14mm]',
    textSizeClass: 'text-[9.2pt] leading-[1.4]',
    order: ['objective', 'education', 'skills', 'experience', 'projects', 'certifications', 'achievements'],
  },
  {
    id: 'data-analytics',
    name: 'Data & Analytics',
    desc: 'Structured metrics & skills highlight layout.',
    categories: ['Tech', 'Corporate'],
    accent: '#0D9488',
    linkColor: '#0F766E',
    fontClass: 'font-sans',
    headerStyle: 'left-rule',
    headingUpper: true,
    headingStyle: 'thick',
    skillsStyle: 'shaded',
    paddingClass: 'px-[13mm] py-[12.5mm]',
    textSizeClass: 'text-[9.0pt] leading-[1.39]',
    order: ['objective', 'skills', 'projects', 'experience', 'certifications', 'education', 'achievements'],
  },
];

export const TEMPLATE_MAP: Record<TemplateId, TemplateMeta> = Object.fromEntries(
  TEMPLATES.map((t) => [t.id, t])
) as Record<TemplateId, TemplateMeta>;
