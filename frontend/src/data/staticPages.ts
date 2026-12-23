export interface StaticArticleSection {
  heading: string;
  body: string[];
  bullets?: string[];
}

export interface StaticPageContent {
  id: 'privacy' | 'terms' | 'about' | 'tips';
  badge: string;
  title: string;
  subtitle: string;
  updatedAt: string;
  sections: StaticArticleSection[];
}

export const STATIC_PAGES: Record<'privacy' | 'terms' | 'about' | 'tips', StaticPageContent> = {
  tips: {
    id: 'tips',
    badge: 'Career Guide',
    title: 'Resume & ATS Tips for Students',
    subtitle:
      'Practical, recruiter-tested guidelines to pass Applicant Tracking Systems and land more software engineering, data, and internship interviews.',
    updatedAt: 'Updated 2026',
    sections: [
      {
        heading: '1. Keep Your Layout Single-Column and Selectable',
        body: [
          'Modern ATS software reads PDFs and DOCX files top-to-bottom like a plain text document. Multi-column sidebars, embedded skill progress bars, and image-based text boxes frequently scramble your contact info and work history.',
        ],
        bullets: [
          'Stick to clean single-column templates like Classic Minimal, Modern Clean, or Technical Compact.',
          'Use standard section headings: Career Objective, Education, Technical Skills, Experience, Projects, Certifications.',
          'Export real selectable text (PDF print or valid .docx) — never submit a screenshot or Canva image export.',
        ],
      },
      {
        heading: '2. Tailor Your Objective & Skills for Every Role',
        body: [
          'Sending the exact same generic resume to 50 companies dramatically lowers callback rates. Recruiters scan the top third of your resume in under 7 seconds looking for role alignment.',
        ],
        bullets: [
          'Save role-specific versions (for example: Frontend_React_Resume and DataAnalyst_SQL_Resume).',
          'Swap 2–3 lines in your Career Objective to mention the target role and company focus.',
          'Mirror exact technical keywords from the job description honestly in your Skills and Projects sections.',
        ],
      },
      {
        heading: '3. Write Impact-Driven Bullet Points',
        body: [
          'Replace passive duty statements like "Worked on a web app" with the Action Verb + Technology + Outcome formula.',
        ],
        bullets: [
          'Weak: "Made a college project using React and Python."',
          'Strong: "Built a campus placement tracker using React, FastAPI, and PostgreSQL used by 450+ students, reducing missed deadlines by 40%."',
          'Quantify whenever possible: users, speed improvements, test coverage, hackathon rank, or hours saved.',
        ],
      },
      {
        heading: '4. Student Checklist Before Downloading',
        body: [
          'Run this quick check before clicking Download PDF or DOCX:',
        ],
        bullets: [
          'Keep your resume to 1 page if you have under 3 years of experience.',
          'Double-check email, phone number, GitHub, and LinkedIn URLs.',
          'Name your exported file professionally: FirstName_LastName_Role.pdf.',
          'Proofread every parsed section if you uploaded an existing resume.',
        ],
      },
    ],
  },
  about: {
    id: 'about',
    badge: 'About RoleFit',
    title: 'Built for Students Applying to Multiple Roles',
    subtitle:
      'RoleFit (getrolefit.in) makes it effortless to maintain one clean master resume and generate ATS-ready, role-tailored versions in minutes — without wrestling with broken formatting.',
    updatedAt: 'RoleFit v2.0',
    sections: [
      {
        heading: 'Our Mission',
        body: [
          'University students and early-career engineers rarely apply to just one job title. You might apply to a Frontend role on Monday, a Software Engineer Intern role at TCS on Tuesday, and a Data Analyst internship on Wednesday.',
          'RoleFit was designed with a calm, Google Gemini–inspired workspace so you can quickly organize versions by company and role, import your existing PDF or DOCX, tweak your objective and skills, and export genuinely valid Word and A4 PDF files.',
        ],
      },
      {
        heading: 'Contact',
        body: [
          'Have feedback, feature ideas, or questions? Reach out at support@getrolefit.in or visit getrolefit.in.',
        ],
      },
      {
        heading: 'Privacy-First & Student-Friendly',
        body: [
          'By default, your saved resume versions are stored directly in your browser workspace (localStorage) so you remain in full control of your personal details.',
          'Uploaded PDF and DOCX files are parsed in memory on the backend solely to return structured JSON back to your browser and generate valid .docx downloads.',
        ],
      },
    ],
  },
  privacy: {
    id: 'privacy',
    badge: 'Legal',
    title: 'Privacy Policy',
    subtitle:
      'How RoleFit (getrolefit.in) handles resume uploads, local workspace data, authentication, and advertising cookies.',
    updatedAt: 'Effective December 2026',
    sections: [
      {
        heading: '1. Data You Provide',
        body: [
          'When you create or tailor a resume in RoleFit, your resume content (such as name, contact details, education, skills, projects, and experience) is stored in your local browser storage so you can revisit and edit versions anytime.',
        ],
      },
      {
        heading: '2. Resume File Parsing & DOCX Generation',
        body: [
          'When you upload a PDF or DOCX file for parsing, or export a DOCX file, the file is transmitted securely to our FastAPI backend, processed in memory, and immediately returned to your browser. We do not permanently archive uploaded resumes on server disk by default.',
        ],
      },
      {
        heading: '3. Optional AI Tailoring',
        body: [
          'If an AI provider (such as Gemini or OpenAI) is enabled on the server, clicking "Enhance with AI" sends relevant text excerpts to that provider strictly to generate tailored suggestions. When no AI key is configured, all tailoring runs locally using our deterministic rule-based engine.',
        ],
      },
      {
        heading: '4. Cookies & Advertising (AdSense Readiness)',
        body: [
          'RoleFit reserves minimal, non-intrusive ad placements to help keep core tools free for students. If Google AdSense is enabled by the site operator, Google and third-party vendors may use cookies to serve ads based on prior visits. You can opt out of personalized advertising anytime via Google Ad Settings.',
        ],
      },
      {
        heading: '5. Contact Us',
        body: [
          'For privacy questions regarding getrolefit.in, contact privacy@getrolefit.in.',
        ],
      },
    ],
  },
  terms: {
    id: 'terms',
    badge: 'Legal',
    title: 'Terms of Service',
    subtitle:
      'Simple, transparent terms governing your use of RoleFit (getrolefit.in).',
    updatedAt: 'Effective December 2026',
    sections: [
      {
        heading: '1. Acceptance of Terms',
        body: [
          'By accessing or using RoleFit, you agree to use the service lawfully and solely for creating, editing, and tailoring legitimate personal or career documents.',
        ],
      },
      {
        heading: '2. Accuracy of Content',
        body: [
          'RoleFit provides formatting, parsing, and optional AI suggestions as productivity aids. You remain solely responsible for reviewing and verifying the accuracy of all dates, grades, skills, certifications, and claims before submitting a resume to any employer.',
        ],
      },
      {
        heading: '3. Intellectual Property',
        body: [
          'You retain 100% ownership of the resume data and documents you create or upload. RoleFit provides the application interface, ATS templates, and export tools under a revocable, non-exclusive license for personal use.',
        ],
      },
      {
        heading: '4. Service Availability',
        body: [
          'The service is provided "as is" without warranties of uninterrupted availability or job placement outcomes. We recommend keeping local backups of exported PDF or DOCX resumes.',
        ],
      },
    ],
  },
};
