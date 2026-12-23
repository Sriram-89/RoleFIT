import type { AtsScoreResponse, ParseResponse, ResumeData, TailorResponse } from '../types/resume';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

function apiUrl(path: string): string {
  return API_BASE ? `${API_BASE}${path}` : path;
}

export async function checkBackendHealth(): Promise<{
  ok: boolean;
  aiConfigured: boolean;
  aiProvider: string;
}> {
  try {
    const res = await fetch(apiUrl('/api/health'));
    if (!res.ok) return { ok: false, aiConfigured: false, aiProvider: 'offline' };
    const data = await res.json();
    return {
      ok: data.status === 'ok',
      aiConfigured: Boolean(data.aiConfigured),
      aiProvider: data.aiProvider || 'rule-based-fallback',
    };
  } catch {
    return { ok: false, aiConfigured: false, aiProvider: 'offline' };
  }
}

export async function parseResumeFile(file: File): Promise<ParseResponse> {
  const form = new FormData();
  form.append('file', file);

  const res = await fetch(apiUrl('/api/parse-resume'), {
    method: 'POST',
    body: form,
  });

  if (!res.ok) {
    let detail = 'Failed to parse resume file. Please make sure the FastAPI backend is running.';
    try {
      const err = await res.json();
      if (err.detail) detail = err.detail;
    } catch {
      // keep default detail
    }
    throw new Error(detail);
  }
  return res.json();
}

export async function fetchAtsScore(payload: {
  resume: ResumeData;
  targetRole?: string;
  jobDescription?: string;
}): Promise<AtsScoreResponse> {
  const res = await fetch(apiUrl('/api/ats-score'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error('Could not compute server ATS score.');
  }
  return res.json();
}

export async function downloadResumeDocx(resume: ResumeData): Promise<string> {
  const res = await fetch(apiUrl('/api/generate-docx'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(resume),
  });

  if (!res.ok) {
    let detail = 'Failed to generate DOCX file. Please ensure the FastAPI backend is running.';
    try {
      const err = await res.json();
      if (err.detail) detail = err.detail;
    } catch {
      // keep default
    }
    throw new Error(detail);
  }

  const blob = await res.blob();
  const safeName =
    (resume.title || `${resume.personalInfo.firstName}_${resume.personalInfo.lastName}_Resume`)
      .replace(/[^A-Za-z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'RoleFit_Resume';
  const filename = `${safeName}.docx`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return filename;
}

export async function tailorResumeApi(payload: {
  resume: ResumeData;
  targetRole: string;
  targetCompany: string;
  jobDescription?: string;
  newSkills: string[];
  newCertifications: string[];
  focus?: 'full' | 'objective' | 'skills' | 'bullets';
}): Promise<TailorResponse> {
  const res = await fetch(apiUrl('/api/tailor-resume'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    let detail = 'Could not reach the tailoring endpoint.';
    try {
      const err = await res.json();
      if (err.detail) detail = err.detail;
    } catch {
      // keep default
    }
    throw new Error(detail);
  }

  return res.json();
}
