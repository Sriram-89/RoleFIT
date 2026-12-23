export interface RolePreset {
  label: string;
  keywords: string[];
  skills: string[];
}

export const ROLE_PRESETS: RolePreset[] = [
  {
    label: 'Software Engineer / SDE',
    keywords: ['software', 'sde', 'developer', 'engineer', 'tcs', 'infosys', 'wipro', 'accenture'],
    skills: ['Python', 'Java', 'C++', 'Data Structures', 'Algorithms', 'SQL', 'Git', 'REST APIs', 'Docker', 'System Design', 'Problem Solving', 'Agile'],
  },
  {
    label: 'Frontend Developer',
    keywords: ['frontend', 'front-end', 'ui', 'react', 'web'],
    skills: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Tailwind CSS', 'HTML5', 'CSS3', 'Redux', 'Vite', 'Responsive Design', 'Figma', 'Jest'],
  },
  {
    label: 'Backend Developer',
    keywords: ['backend', 'back-end', 'api', 'server', 'node', 'java spring', 'python'],
    skills: ['Python', 'FastAPI', 'Node.js', 'Express.js', 'Spring Boot', 'PostgreSQL', 'MongoDB', 'Redis', 'Docker', 'REST APIs', 'JWT', 'Microservices'],
  },
  {
    label: 'Data Analyst',
    keywords: ['data analyst', 'analyst', 'analytics', 'bi', 'business intelligence'],
    skills: ['SQL', 'Python', 'Excel', 'Power BI', 'Tableau', 'Pandas', 'NumPy', 'Statistics', 'Data Visualization', 'ETL', 'Storytelling', 'Google Sheets'],
  },
  {
    label: 'AI / ML Engineer',
    keywords: ['ml', 'machine learning', 'ai', 'data science', 'deep learning', 'nlp'],
    skills: ['Python', 'PyTorch', 'TensorFlow', 'Scikit-learn', 'Pandas', 'NumPy', 'NLP', 'LangChain', 'SQL', 'Jupyter', 'FastAPI', 'Statistics'],
  },
  {
    label: 'Cloud / DevOps Intern',
    keywords: ['cloud', 'devops', 'sre', 'aws', 'azure', 'gcp', 'infra'],
    skills: ['Linux', 'Docker', 'Kubernetes', 'AWS', 'GitHub Actions', 'CI/CD', 'Terraform', 'Bash', 'Nginx', 'Prometheus', 'Python', 'Git'],
  },
  {
    label: 'Mobile App Developer',
    keywords: ['android', 'ios', 'flutter', 'mobile', 'react native'],
    skills: ['Flutter', 'Dart', 'React Native', 'Kotlin', 'Swift', 'Firebase', 'REST APIs', 'State Management', 'Git', 'UI/UX', 'SQLite'],
  },
];

export function getSuggestedSkillsForRole(roleQuery: string): string[] {
  const q = roleQuery.trim().toLowerCase();
  if (!q) {
    return ROLE_PRESETS[0].skills;
  }
  const matched = ROLE_PRESETS.filter(
    (p) =>
      p.label.toLowerCase().includes(q) ||
      p.keywords.some((k) => q.includes(k))
  );
  if (matched.length > 0) {
    const merged = new Set<string>();
    matched.forEach((m) => m.skills.forEach((s) => merged.add(s)));
    return Array.from(merged);
  }
  return ROLE_PRESETS[0].skills;
}
