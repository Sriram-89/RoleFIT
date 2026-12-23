import type { AtsScoreResponse, ResumeData, SkillCategory, SuggestedSkillItem } from '../types/resume';

const KEYWORD_CATALOG: [string, SkillCategory][] = [
  ['Python', 'languages'], ['Java', 'languages'], ['JavaScript', 'languages'], ['TypeScript', 'languages'],
  ['C++', 'languages'], ['C#', 'languages'], ['Go', 'languages'], ['Rust', 'languages'],
  ['Kotlin', 'languages'], ['Swift', 'languages'], ['PHP', 'languages'], ['Ruby', 'languages'],
  ['SQL', 'languages'], ['HTML5', 'languages'], ['HTML', 'languages'], ['CSS3', 'languages'],
  ['CSS', 'languages'], ['Bash', 'languages'], ['Dart', 'languages'], ['MATLAB', 'languages'],
  ['React', 'frameworks'], ['Next.js', 'frameworks'], ['Vue.js', 'frameworks'], ['Angular', 'frameworks'],
  ['Svelte', 'frameworks'], ['Node.js', 'frameworks'], ['Express.js', 'frameworks'], ['FastAPI', 'frameworks'],
  ['Django', 'frameworks'], ['Flask', 'frameworks'], ['Spring Boot', 'frameworks'], ['GraphQL', 'frameworks'],
  ['REST APIs', 'frameworks'], ['REST API', 'frameworks'], ['Tailwind CSS', 'frameworks'], ['Bootstrap', 'frameworks'],
  ['Redux', 'frameworks'], ['Flutter', 'frameworks'], ['React Native', 'frameworks'], ['TensorFlow', 'frameworks'],
  ['PyTorch', 'frameworks'], ['Keras', 'frameworks'], ['Scikit-learn', 'frameworks'], ['Pandas', 'frameworks'],
  ['NumPy', 'frameworks'], ['OpenCV', 'frameworks'], ['Plotly', 'frameworks'], ['Matplotlib', 'frameworks'],
  ['LangChain', 'frameworks'], ['LLM', 'frameworks'], ['RAG', 'frameworks'], ['NLP', 'frameworks'],
  ['Machine Learning', 'frameworks'], ['Deep Learning', 'frameworks'], ['Generative AI', 'frameworks'],
  ['Streamlit', 'frameworks'], ['Jest', 'frameworks'], ['Pytest', 'frameworks'], ['Playwright', 'frameworks'],
  ['Git', 'tools'], ['GitHub', 'tools'], ['Docker', 'tools'], ['Kubernetes', 'tools'],
  ['Jenkins', 'tools'], ['GitHub Actions', 'tools'], ['CI/CD', 'tools'], ['AWS', 'tools'],
  ['Azure', 'tools'], ['GCP', 'tools'], ['Google Cloud', 'tools'], ['Firebase', 'tools'],
  ['Supabase', 'tools'], ['Vercel', 'tools'], ['Netlify', 'tools'], ['Linux', 'tools'],
  ['PostgreSQL', 'tools'], ['MySQL', 'tools'], ['MongoDB', 'tools'], ['Redis', 'tools'],
  ['SQLite', 'tools'], ['Kafka', 'tools'], ['Nginx', 'tools'], ['Postman', 'tools'],
  ['Figma', 'tools'], ['Jira', 'tools'], ['Excel', 'tools'], ['Power BI', 'tools'],
  ['Tableau', 'tools'], ['Terraform', 'tools'], ['Microservices', 'tools'], ['System Design', 'tools'],
  ['Data Structures', 'tools'], ['Algorithms', 'tools'], ['OOP', 'tools'], ['DBMS', 'tools'],
  ['ETL', 'tools'], ['Data Visualization', 'tools'], ['Statistics', 'tools'], ['OAuth', 'tools'],
  ['JWT', 'tools'], ['Ollama', 'tools'], ['UI/UX', 'tools'], ['Responsive Design', 'tools'],
  ['Agile', 'softSkills'], ['Scrum', 'softSkills'], ['Communication', 'softSkills'], ['Leadership', 'softSkills'],
  ['Teamwork', 'softSkills'], ['Collaboration', 'softSkills'], ['Problem Solving', 'softSkills'],
  ['Analytical Thinking', 'softSkills'], ['Time Management', 'softSkills'], ['Critical Thinking', 'softSkills'],
];

const ROLE_DEFAULT_KEYWORDS: [string[], string[]][] = [
  [['frontend', 'front-end', 'ui', 'react'], ['JavaScript', 'TypeScript', 'React', 'HTML5', 'CSS3', 'Tailwind CSS', 'REST APIs', 'Git', 'Responsive Design', 'Figma']],
  [['backend', 'back-end', 'api', 'server'], ['Python', 'Java', 'SQL', 'FastAPI', 'Node.js', 'REST APIs', 'PostgreSQL', 'Docker', 'Git', 'System Design']],
  [['data analyst', 'analytics', 'bi'], ['SQL', 'Python', 'Excel', 'Power BI', 'Tableau', 'Pandas', 'Statistics', 'Data Visualization', 'ETL', 'Communication']],
  [['machine learning', 'ml', 'ai', 'data science'], ['Python', 'Machine Learning', 'PyTorch', 'TensorFlow', 'Scikit-learn', 'Pandas', 'NumPy', 'SQL', 'LLM', 'Git']],
  [['cloud', 'devops', 'sre'], ['Linux', 'Docker', 'Kubernetes', 'AWS', 'CI/CD', 'GitHub Actions', 'Terraform', 'Python', 'Git', 'Nginx']],
  [['mobile', 'android', 'ios', 'flutter'], ['Flutter', 'Dart', 'React Native', 'Kotlin', 'Swift', 'Firebase', 'REST APIs', 'Git', 'SQLite']],
  [['software', 'sde', 'developer', 'engineer', 'intern'], ['Python', 'Java', 'JavaScript', 'SQL', 'Data Structures', 'Algorithms', 'Git', 'REST APIs', 'Problem Solving', 'Agile']],
];

const ACTION_VERBS = new Set([
  'built', 'developed', 'created', 'implemented', 'designed', 'engineered', 'integrated',
  'automated', 'optimized', 'reduced', 'increased', 'improved', 'led', 'managed',
  'collaborated', 'analyzed', 'trained', 'constructed', 'architected', 'launched',
  'maintained', 'authored', 'conducted', 'spearheaded', 'streamlined', 'delivered',
  'deployed', 'accelerated', 'migrated', 'refactored', 'shipped', 'scaled', 'resolved',
  'orchestrated', 'mentored', 'coordinated', 'tested', 'validated', 'visualized',
]);

const ROLE_STOP = new Set([
  'a', 'an', 'the', 'and', 'or', 'for', 'at', 'in', 'of', 'to', 'with', 'as', 'role', 'job',
  'intern', 'internship', 'fresher', 'trainee', 'junior', 'senior', 'associate', 'graduate',
]);

const METRIC_RE = /\b\d+(?:\.\d+)?(?:\s*%|\+|\s*x\b|\s*ms\b|\s*s\b|\s*hrs?\b|\s*hours?\b|\s*users?\b|\s*students?\b|\s*days?\b|\s*k\b|\s*m\b)|\$\d+/i;
const STRAY_ARTIFACT_RE = /[\ue000-\uf8ff]|\$|\bin\s+LinkedIn\b/i;

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function kwMatches(kw: string, text: string): boolean {
  const re = new RegExp(`(?<![A-Za-z0-9])${escapeRegex(kw)}(?![A-Za-z0-9])`, 'i');
  return re.test(text);
}

/** Instant client-side ATS score calculator mirroring `backend/app/services/ats_scorer.py`. */
export function calculateAtsScore(
  resume: ResumeData,
  targetRole = '',
  jobDescription = ''
): AtsScoreResponse {
  const effectiveRole = (targetRole || resume.targetRole || '').trim();
  const parts: string[] = [
    resume.targetRole,
    resume.objective,
    ...resume.skills.languages,
    ...resume.skills.frameworks,
    ...resume.skills.tools,
    ...resume.skills.softSkills,
    ...resume.achievements,
    ...resume.education.flatMap((e) => [e.degree, e.branch, e.college]),
    ...resume.experience.flatMap((e) => [e.role, e.company, ...e.bullets]),
    ...resume.projects.flatMap((p) => [p.title, ...p.techStack, ...p.bullets]),
    ...resume.certifications.flatMap((c) => [c.name, c.issuer]),
  ];
  const corpus = parts.filter((x) => x && x.trim()).join('\n');
  const corpusLower = corpus.toLowerCase();

  const catalogMap = new Map(KEYWORD_CATALOG.map(([name, cat]) => [name.toLowerCase(), cat]));
  const targetKws: [string, SkillCategory][] = [];
  const seen = new Set<string>();
  const hasJd = jobDescription.trim().length > 0;

  if (hasJd) {
    for (const [kw, cat] of KEYWORD_CATALOG) {
      if (kwMatches(kw, jobDescription)) {
        const key = kw.toLowerCase();
        if (key === 'rest api' && seen.has('rest apis')) continue;
        if (key === 'html' && seen.has('html5')) continue;
        if (key === 'css' && seen.has('css3')) continue;
        if (!seen.has(key)) {
          seen.add(key);
          targetKws.push([kw, cat]);
        }
      }
    }
  }

  if (targetKws.length < 3) {
    const rl = effectiveRole.toLowerCase();
    let preset = ROLE_DEFAULT_KEYWORDS[ROLE_DEFAULT_KEYWORDS.length - 1][1];
    for (const [triggers, kws] of ROLE_DEFAULT_KEYWORDS) {
      if (triggers.some((t) => rl.includes(t))) {
        preset = kws;
        break;
      }
    }
    for (const kw of preset) {
      const key = kw.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        targetKws.push([kw, catalogMap.get(key) || 'tools']);
      }
    }
  }

  const matched: string[] = [];
  const missingItems: SuggestedSkillItem[] = [];
  for (const [kw, cat] of targetKws.slice(0, 22)) {
    if (kwMatches(kw, corpus)) matched.push(kw);
    else missingItems.push({ name: kw, category: cat });
  }

  const fixes: string[] = [];
  const totalKws = Math.max(matched.length + missingItems.length, 1);
  const kwPts = Math.min(40, Math.round((matched.length / totalKws) * 40));
  if (missingItems.length > 0) {
    fixes.push(`Add relevant missing keywords (${missingItems.slice(0, 4).map((m) => m.name).join(', ')}) via "+ Add".`);
  }
  if (!hasJd) {
    fixes.push('Paste a Job Description or recruitment notification for exact JD keyword scoring.');
  }

  let secPts = 0;
  const pi = resume.personalInfo;
  if (pi.firstName.trim() && pi.email.trim() && pi.phone.trim()) secPts += 4;
  else fixes.push('Complete your Name, Email, and Phone in Contact Info.');

  const linkCount = [pi.linkedin, pi.github, pi.portfolio].filter((u) => u.trim()).length;
  if (linkCount >= 2) secPts += 3;
  else if (linkCount === 1) {
    secPts += 2;
    fixes.push('Add both LinkedIn and GitHub/Portfolio links in Contact Info.');
  } else {
    fixes.push('Add clickable LinkedIn, GitHub, and Portfolio URLs.');
  }

  if (resume.objective.trim().length >= 35) secPts += 3;
  else fixes.push('Write a focused 2–3 sentence Career Objective.');

  if (resume.education.some((e) => e.degree.trim() || e.college.trim())) secPts += 4;
  else fixes.push('Add your Education details.');

  const skillCount =
    resume.skills.languages.length +
    resume.skills.frameworks.length +
    resume.skills.tools.length +
    resume.skills.softSkills.length;
  if (skillCount >= 6) secPts += 3;
  else if (skillCount >= 1) {
    secPts += 1;
    fixes.push('Include at least 6–10 relevant technical skills.');
  } else {
    fixes.push('Add a Skills section.');
  }

  const hasProj = resume.projects.some((p) => p.title.trim());
  const hasExp = resume.experience.some((e) => e.role.trim() || e.company.trim());
  if (hasProj && hasExp) secPts += 3;
  else if (hasProj || hasExp) {
    secPts += 2;
    if (!hasProj) fixes.push('Add 1–2 projects with Live Demo or GitHub links.');
  } else {
    fixes.push('Add at least 2 strong Projects or Experience entries.');
  }

  const bullets = [
    ...resume.experience.flatMap((e) => e.bullets),
    ...resume.projects.flatMap((p) => p.bullets),
  ]
    .map((b) => b.trim())
    .filter(Boolean);

  let impactPts = 0;
  let impactDetail = 'No experience or project bullets yet.';
  if (bullets.length > 0) {
    const verbHits = bullets.filter((b) => {
      const m = b.match(/^[A-Za-z]+/);
      return m && ACTION_VERBS.has(m[0].toLowerCase());
    }).length;
    const metricHits = bullets.filter((b) => METRIC_RE.test(b)).length;
    impactPts = Math.min(
      15,
      Math.round((verbHits / bullets.length) * 8) +
        Math.min(7, Math.round((metricHits / Math.max(Math.min(bullets.length, 5), 1)) * 7))
    );
    impactDetail = `${verbHits}/${bullets.length} start with action verbs; ${metricHits} include metrics.`;
    if (verbHits < bullets.length * 0.6) fixes.push('Start bullets with strong action verbs (Built, Automated, Engineered).');
    if (metricHits < 2) fixes.push('Add measurable numbers to at least 2 bullets (e.g., 30% faster, 500+ users).');
  } else {
    fixes.push('Add action-oriented bullet points to Projects or Experience.');
  }

  let rolePts = 6;
  let roleDetail = 'Set a Target Role to measure title alignment.';
  if (effectiveRole) {
    const tokens = (effectiveRole.toLowerCase().match(/[a-z0-9+#.]+/g) || []).filter(
      (w) => w.length >= 2 && !ROLE_STOP.has(w)
    );
    const objLower = resume.objective.toLowerCase();
    if (objLower.includes(effectiveRole.toLowerCase())) {
      rolePts = 15;
    } else if (tokens.length > 0) {
      const objHits = tokens.filter((t) => objLower.includes(t)).length;
      const allHits = tokens.filter((t) => corpusLower.includes(t)).length;
      rolePts = Math.min(15, Math.round((objHits / tokens.length) * 10 + (allHits / tokens.length) * 5));
    } else {
      rolePts = 10;
    }
    roleDetail = `'${effectiveRole}' alignment: ${rolePts}/15.`;
    if (rolePts < 12) fixes.push(`Mention '${effectiveRole}' explicitly in your Career Objective.`);
  } else {
    fixes.push('Enter a Target Role for alignment scoring.');
  }

  const wordCount = (corpus.match(/\S+/g) || []).length;
  let hygienePts = 10;
  if (STRAY_ARTIFACT_RE.test(corpus)) {
    hygienePts -= 3;
    fixes.push("Remove stray PDF artifacts or '$' symbols from your text.");
  }
  if (wordCount < 120) {
    hygienePts -= 4;
    fixes.push('Aim for 250–650 words for a crisp 1-page student resume.');
  } else if (wordCount > 900) {
    hygienePts -= 2;
    fixes.push('Trim lengthy bullets to stay crisp and 1-page friendly.');
  } else if (wordCount < 200) {
    hygienePts -= 2;
  }
  const longBullets = bullets.filter((b) => b.split(/\s+/).length > 42).length;
  if (longBullets > 0) {
    hygienePts -= Math.min(2, longBullets);
    fixes.push('Split bullets longer than ~40 words into crisp 1–2 line points.');
  }
  hygienePts = Math.max(0, hygienePts);

  const totalScore = Math.max(0, Math.min(100, kwPts + secPts + impactPts + rolePts + hygienePts));
  const grade =
    totalScore >= 85 ? 'Excellent' : totalScore >= 72 ? 'Strong' : totalScore >= 55 ? 'Good' : 'Needs Work';

  return {
    totalScore,
    grade,
    hasJobDescription: hasJd,
    breakdown: [
      {
        key: 'keywords',
        label: 'Keyword & Skill Match',
        earned: kwPts,
        max: 40,
        detail: `${matched.length}/${totalKws} ${hasJd ? 'JD' : 'role'} keywords matched.`,
      },
      {
        key: 'sections',
        label: 'Section Completeness',
        earned: secPts,
        max: 20,
        detail: `${secPts}/20 sections & links complete.`,
      },
      {
        key: 'impact',
        label: 'Action Verbs & Impact',
        earned: impactPts,
        max: 15,
        detail: impactDetail,
      },
      {
        key: 'alignment',
        label: 'Role & Title Alignment',
        earned: rolePts,
        max: 15,
        detail: roleDetail,
      },
      {
        key: 'hygiene',
        label: 'ATS Formatting Hygiene',
        earned: hygienePts,
        max: 10,
        detail: `${wordCount} words · single-column ATS safe.`,
      },
    ],
    matchedKeywords: matched,
    missingKeywords: missingItems.map((m) => m.name),
    missingSkills: missingItems.slice(0, 12),
    actionableFixes: fixes.slice(0, 6),
    wordCount,
  };
}
