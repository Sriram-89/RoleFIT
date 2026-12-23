import type { ResumeData } from '../types/resume';
import { uid } from '../types/resume';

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

export const SAMPLE_STUDENT_RESUME: ResumeData = {
  id: 'sample-sde-resume',
  title: 'Sample_Sriram_SDE_Intern',
  targetRole: 'Software Engineer Intern',
  targetCompany: 'TCS',
  template: 'modern-clean',
  source: 'scratch',
  updatedAt: new Date().toISOString(),
  personalInfo: {
    firstName: 'Sriram',
    lastName: 'Reddy',
    email: 'sriram.reddy@example.com',
    phone: '+91 98765 43210',
    location: 'Hyderabad, India',
    linkedin: 'linkedin.com/in/sriram-reddy',
    github: 'github.com/sriram-reddy',
    portfolio: 'sriramreddy.dev',
  },
  objective:
    'Final-year B.Tech Computer Science student seeking a Software Engineer Intern role at TCS. Strong foundation in Data Structures, full-stack web development with React and FastAPI, and cloud fundamentals, eager to build reliable, user-focused software.',
  education: [
    {
      id: uid(),
      degree: 'B.Tech',
      branch: 'Computer Science & Engineering',
      college: 'National Institute of Technology, Warangal',
      location: 'Telangana',
      graduationYear: '2026',
      scoreType: 'CGPA',
      score: '8.74/10',
    },
  ],
  skills: {
    languages: ['Python', 'JavaScript', 'TypeScript', 'Java', 'SQL'],
    frameworks: ['React', 'FastAPI', 'Tailwind CSS', 'Node.js'],
    tools: ['Git', 'GitHub', 'Docker', 'PostgreSQL', 'Postman', 'Linux'],
    softSkills: ['Problem Solving', 'Team Collaboration', 'Communication'],
  },
  experience: [
    {
      id: uid(),
      role: 'Web Development Intern',
      company: 'NovaStack Labs',
      location: 'Remote',
      duration: 'May 2025 – Jul 2025',
      bullets: [
        'Engineered reusable React and TypeScript dashboard components, cutting feature turnaround time by 25%.',
        'Integrated REST APIs built with FastAPI and PostgreSQL, reducing average page load latency from 620ms to 290ms.',
        'Collaborated in Agile sprints with 4 engineers using Git pull requests and automated code checks.',
      ],
    },
  ],
  projects: [
    {
      id: uid(),
      title: 'CampusPulse — Event & Placement Tracker',
      techStack: ['React', 'TypeScript', 'FastAPI', 'PostgreSQL'],
      link: 'https://campuspulse.example.com',
      githubLink: 'https://github.com/sriram-reddy/campuspulse',
      duration: '2026',
      bullets: [
        'Built a responsive placement notification portal used by 450+ students to track company drives and deadlines.',
        'Implemented role-based authentication and automated email reminders using FastAPI background tasks.',
      ],
    },
    {
      id: uid(),
      title: 'ATS Resume Analyzer',
      techStack: ['Python', 'PyMuPDF', 'React', 'Tailwind CSS'],
      link: '',
      githubLink: 'https://github.com/sriram-reddy/ats-analyzer',
      duration: '2025',
      bullets: [
        'Developed a PDF/DOCX parsing pipeline that extracts sections and highlights missing job-description keywords.',
        'Designed a clean single-column export engine ensuring 100% selectable text across ATS parsers.',
      ],
    },
  ],
  certifications: [
    {
      id: uid(),
      name: 'AWS Certified Cloud Practitioner',
      issuer: 'Amazon Web Services',
      date: '2025',
      link: '',
    },
    {
      id: uid(),
      name: 'TCS iON Career Edge — Young Professional',
      issuer: 'TCS iON',
      date: '2025',
      link: '',
    },
  ],
  achievements: [
    'Finalist (Top 8 of 140 teams) at Smart India Hackathon Campus Edition 2025.',
    'Solved 350+ Data Structures & Algorithms problems across LeetCode and CodeChef.',
  ],
};
