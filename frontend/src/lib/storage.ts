import type { ResumeData } from '../types/resume';
import { SAMPLE_STUDENT_RESUME } from '../data/roleSkills';

const KEY_PREFIX = 'tailorcv_workspace_v1_';

function storageKey(uid: string): string {
  return `${KEY_PREFIX}${uid}`;
}

export function loadUserResumes(uid: string): ResumeData[] {
  try {
    const raw = localStorage.getItem(storageKey(uid));
    if (!raw) {
      // Seed one clean sample resume on first visit so students immediately see grouping & preview
      const seeded = [{ ...SAMPLE_STUDENT_RESUME, id: `sample-${uid.slice(0, 6)}` }];
      localStorage.setItem(storageKey(uid), JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUserResumes(uid: string, resumes: ResumeData[]): void {
  try {
    localStorage.setItem(storageKey(uid), JSON.stringify(resumes));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function upsertUserResume(uid: string, resume: ResumeData): ResumeData[] {
  const existing = loadUserResumes(uid);
  const updatedItem: ResumeData = {
    ...resume,
    updatedAt: new Date().toISOString(),
  };
  const idx = existing.findIndex((r) => r.id === resume.id);
  const next =
    idx >= 0
      ? existing.map((r, i) => (i === idx ? updatedItem : r))
      : [updatedItem, ...existing];
  saveUserResumes(uid, next);
  return next;
}

export function deleteUserResume(uid: string, resumeId: string): ResumeData[] {
  const existing = loadUserResumes(uid);
  const next = existing.filter((r) => r.id !== resumeId);
  saveUserResumes(uid, next);
  return next;
}
