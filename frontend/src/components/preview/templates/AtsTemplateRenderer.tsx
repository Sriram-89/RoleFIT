import React from 'react';
import type { ResumeData } from '../../../types/resume';
import { TEMPLATE_MAP, type SectionKey } from '../../../data/templates';

interface AtsTemplateRendererProps {
  resume: ResumeData;
  highlightKeywords?: string[];
  showHighlights?: boolean;
}

function toHref(raw: string): string {
  const url = raw.trim();
  if (!url) return '';
  if (/^(https?:\/\/|mailto:)/i.test(url)) return url;
  return `https://${url}`;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function HighlightText({
  text,
  keywords,
  enabled,
}: {
  text: string;
  keywords: string[];
  enabled: boolean;
}) {
  if (!enabled || !keywords.length || !text) return <>{text}</>;
  const sorted = [...keywords].filter(Boolean).sort((a, b) => b.length - a.length);
  if (!sorted.length) return <>{text}</>;
  const re = new RegExp(`(?<![A-Za-z0-9])(${sorted.map(escapeRegExp).join('|')})(?![A-Za-z0-9])`, 'gi');
  const parts = text.split(re);
  return (
    <>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <mark
            key={idx}
            className="bg-emerald-100/90 text-emerald-950 rounded-[3px] px-0.5 print:bg-transparent print:text-inherit print:px-0"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

export const AtsTemplateRenderer: React.FC<AtsTemplateRendererProps> = ({
  resume,
  highlightKeywords = [],
  showHighlights = false,
}) => {
  const meta = TEMPLATE_MAP[resume.template] || TEMPLATE_MAP['classic-minimal'];
  const pi = resume.personalInfo;
  const fullName = `${pi.firstName} ${pi.lastName}`.trim() || 'Your Full Name';

  const contactItems = [pi.location.trim(), pi.phone.trim()].filter(Boolean);
  const profileLinks = [
    pi.linkedin.trim() ? { label: 'LinkedIn', href: toHref(pi.linkedin) } : null,
    pi.github.trim() ? { label: 'GitHub', href: toHref(pi.github) } : null,
    pi.portfolio.trim() ? { label: 'Portfolio', href: toHref(pi.portfolio) } : null,
  ].filter(Boolean) as { label: string; href: string }[];

  const validEdu = resume.education.filter((e) => e.degree.trim() || e.college.trim());
  const validExp = resume.experience.filter(
    (e) => e.role.trim() || e.company.trim() || e.bullets.some((b) => b.trim())
  );
  const validProj = resume.projects.filter(
    (p) => p.title.trim() || p.bullets.some((b) => b.trim())
  );
  const validCerts = resume.certifications.filter((c) => c.name.trim());
  const validAch = resume.achievements.filter((a) => a.trim());
  const skillRows = [
    { label: 'Languages', items: resume.skills.languages },
    { label: 'Frameworks & Libraries', items: resume.skills.frameworks },
    { label: 'Tools & Platforms', items: resume.skills.tools },
    { label: 'Soft Skills', items: resume.skills.softSkills },
  ].filter((r) => r.items.length > 0);

  const kwSet = new Set(highlightKeywords.map((k) => k.toLowerCase()));

  const headingBorderStyle = (): React.CSSProperties => {
    if (meta.headingStyle === 'thick') return { borderBottom: `2px solid ${meta.accent}` };
    if (meta.headingStyle === 'double') return { borderBottom: `2.5px double ${meta.accent}` };
    if (meta.headingStyle === 'subtle') return { borderBottom: `1px solid #CBD5E1` };
    return { borderBottom: `1px solid ${meta.accent}` };
  };

  const SectionTitle = ({ title }: { title: string }) => (
    <h2
      style={{ color: meta.accent, ...headingBorderStyle() }}
      className={`font-bold pb-0.5 mb-1.5 ${
        meta.headingUpper ? 'uppercase tracking-[0.08em] text-[9.2pt]' : 'text-[10.4pt] tracking-tight'
      }`}
    >
      {title}
    </h2>
  );

  const sections: Record<SectionKey, React.ReactNode> = {
    objective: resume.objective.trim() ? (
      <section key="objective" className="mt-3 print-avoid-break">
        <SectionTitle
          title={
            resume.template === 'technical-compact' ||
            resume.template === 'executive-slate' ||
            resume.template === 'data-analytics'
              ? 'Summary'
              : 'Career Objective'
          }
        />
        <p className="text-slate-800">
          <HighlightText
            text={resume.objective.trim()}
            keywords={highlightKeywords}
            enabled={showHighlights}
          />
        </p>
      </section>
    ) : null,

    education:
      validEdu.length > 0 ? (
        <section key="education" className="mt-3">
          <SectionTitle title="Education" />
          <div className="space-y-1.5">
            {validEdu.map((edu) => (
              <div key={edu.id} className="print-avoid-break">
                <div className="flex justify-between items-baseline gap-2">
                  <p className="font-bold text-slate-900">
                    {edu.degree}
                    {edu.branch ? ` in ${edu.branch}` : ''}
                    {edu.location ? (
                      <span className="font-normal italic text-slate-600"> | {edu.location}</span>
                    ) : null}
                  </p>
                  {edu.graduationYear && (
                    <span className="text-[8.4pt] text-slate-600 shrink-0">{edu.graduationYear}</span>
                  )}
                </div>
                <p className="text-[8.8pt] text-slate-700">
                  {[edu.college, edu.score ? `${edu.scoreType}: ${edu.score}` : '']
                    .filter(Boolean)
                    .join('  •  ')}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null,

    skills:
      skillRows.length > 0 ? (
        <section key="skills" className="mt-3 print-avoid-break">
          <SectionTitle title="Technical Skills" />
          {meta.skillsStyle === 'pills' ? (
            <div className="space-y-1.5">
              {skillRows.map((row) => (
                <div key={row.label} className="flex flex-wrap items-center gap-1">
                  <span className="font-semibold text-slate-900 mr-1">{row.label}:</span>
                  {row.items.map((item, idx) => {
                    const matched = showHighlights && kwSet.has(item.toLowerCase());
                    return (
                      <span
                        key={`${item}-${idx}`}
                        className={`inline-block rounded-full border px-2 py-[1px] text-[8pt] ${
                          matched
                            ? 'bg-emerald-100 border-emerald-300 text-emerald-900 font-medium print:bg-slate-50 print:border-slate-300 print:text-slate-800 print:font-normal'
                            : 'bg-slate-50 border-slate-300/90 text-slate-800'
                        }`}
                      >
                        {item}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          ) : meta.skillsStyle === 'shaded' ? (
            <div className="rounded-md bg-teal-50/70 border border-teal-200/70 px-3 py-2 space-y-1">
              {skillRows.map((row) => (
                <p key={row.label}>
                  <span className="font-bold text-slate-900">{row.label}: </span>
                  <span className="text-slate-800">
                    <HighlightText
                      text={row.items.join(', ')}
                      keywords={highlightKeywords}
                      enabled={showHighlights}
                    />
                  </span>
                </p>
              ))}
            </div>
          ) : (
            <div className="space-y-0.5">
              {skillRows.map((row) => (
                <p key={row.label}>
                  <span className="font-bold text-slate-900">{row.label}: </span>
                  <span className="text-slate-800">
                    <HighlightText
                      text={row.items.join(', ')}
                      keywords={highlightKeywords}
                      enabled={showHighlights}
                    />
                  </span>
                </p>
              ))}
            </div>
          )}
        </section>
      ) : null,

    experience:
      validExp.length > 0 ? (
        <section key="experience" className="mt-3">
          <SectionTitle title="Experience & Internships" />
          <div className="space-y-2">
            {validExp.map((exp) => (
              <div key={exp.id} className="print-avoid-break">
                <div className="flex justify-between items-baseline gap-2">
                  <p className="font-bold text-slate-900">
                    {exp.role || 'Role'}
                    {(exp.company || exp.location) && (
                      <span className="font-normal italic text-slate-600">
                        {' '}
                        — {[exp.company, exp.location].filter(Boolean).join(', ')}
                      </span>
                    )}
                  </p>
                  {exp.duration && (
                    <span className="text-[8.3pt] text-slate-600 shrink-0">{exp.duration}</span>
                  )}
                </div>
                <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-slate-800">
                  {exp.bullets
                    .filter((b) => b.trim())
                    .map((b, i) => (
                      <li key={i}>
                        <HighlightText
                          text={b}
                          keywords={highlightKeywords}
                          enabled={showHighlights}
                        />
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ) : null,

    projects:
      validProj.length > 0 ? (
        <section key="projects" className="mt-3">
          <SectionTitle title="Projects" />
          <div className="space-y-2">
            {validProj.map((proj) => (
              <div key={proj.id} className="print-avoid-break">
                <div className="flex justify-between items-baseline gap-2">
                  <p className="font-bold text-slate-900 flex-1 min-w-0">
                    <span>{proj.title || 'Project'}</span>
                    {proj.techStack.length > 0 && (
                      <span className="font-normal italic text-slate-600">
                        {' '}
                        |{' '}
                        <HighlightText
                          text={proj.techStack.join(', ')}
                          keywords={highlightKeywords}
                          enabled={showHighlights}
                        />
                      </span>
                    )}
                    {(proj.link.trim() || proj.githubLink.trim()) && (
                      <span className="font-normal text-[8pt] ml-2 whitespace-nowrap">
                        {proj.link.trim() && (
                          <a
                            href={toHref(proj.link)}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: meta.linkColor }}
                            className="underline hover:opacity-80"
                          >
                            Live Demo
                          </a>
                        )}
                        {proj.link.trim() && proj.githubLink.trim() && (
                          <span className="text-slate-400 mx-1">•</span>
                        )}
                        {proj.githubLink.trim() && (
                          <a
                            href={toHref(proj.githubLink)}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: meta.linkColor }}
                            className="underline hover:opacity-80"
                          >
                            GitHub
                          </a>
                        )}
                      </span>
                    )}
                  </p>
                  {proj.duration && (
                    <span className="text-[8.3pt] text-slate-600 shrink-0">{proj.duration}</span>
                  )}
                </div>
                <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-slate-800">
                  {proj.bullets
                    .filter((b) => b.trim())
                    .map((b, i) => (
                      <li key={i}>
                        <HighlightText
                          text={b}
                          keywords={highlightKeywords}
                          enabled={showHighlights}
                        />
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ) : null,

    certifications:
      validCerts.length > 0 ? (
        <section key="certifications" className="mt-3 print-avoid-break">
          <SectionTitle title="Certifications" />
          <ul className="list-disc pl-4 space-y-0.5 text-slate-800">
            {validCerts.map((cert) => (
              <li key={cert.id}>
                <div className="flex justify-between items-baseline gap-2">
                  <span>
                    <strong className="font-bold text-slate-900">{cert.name}</strong>
                    {cert.issuer ? <span className="text-slate-600"> — {cert.issuer}</span> : null}
                    {cert.link.trim() && (
                      <a
                        href={toHref(cert.link)}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: meta.linkColor }}
                        className="underline ml-2 text-[8pt]"
                      >
                        Credential
                      </a>
                    )}
                  </span>
                  {cert.date && <span className="text-[8.3pt] text-slate-600 shrink-0">{cert.date}</span>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null,

    achievements:
      validAch.length > 0 ? (
        <section key="achievements" className="mt-3 print-avoid-break">
          <SectionTitle title="Achievements & Extracurriculars" />
          <ul className="list-disc pl-4 space-y-0.5 text-slate-800">
            {validAch.map((ach, i) => (
              <li key={i}>
                <HighlightText
                  text={ach}
                  keywords={highlightKeywords}
                  enabled={showHighlights}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null,
  };

  return (
    <div
      className={`a4-sheet ${meta.paddingClass} ${meta.fontClass} ${meta.textSizeClass} text-slate-900`}
      data-template={resume.template}
    >
      {/* Header variations — always single-column selectable text with clickable hyperlinks */}
      {meta.headerStyle === 'split' ? (
        <header
          style={{ borderBottom: `1.5px solid ${meta.accent}` }}
          className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-2 pb-2.5"
        >
          <div>
            <h1 style={{ color: meta.accent }} className="text-[19pt] font-bold tracking-tight leading-none">
              {fullName}
            </h1>
            {resume.targetRole && (
              <p className="text-[9.2pt] font-medium text-slate-600 mt-0.5">{resume.targetRole}</p>
            )}
            {profileLinks.length > 0 && (
              <p className="text-[8.2pt] mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5">
                {profileLinks.map((lnk) => (
                  <a
                    key={lnk.label}
                    href={lnk.href}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: meta.linkColor }}
                    className="underline font-medium"
                  >
                    {lnk.label}
                  </a>
                ))}
              </p>
            )}
          </div>
          <div className="text-[8.2pt] text-slate-600 sm:text-right leading-snug">
            {contactItems.map((c) => (
              <div key={c}>{c}</div>
            ))}
            {pi.email.trim() && (
              <div>
                <a
                  href={`mailto:${pi.email.trim()}`}
                  style={{ color: meta.linkColor }}
                  className="underline"
                >
                  {pi.email.trim()}
                </a>
              </div>
            )}
          </div>
        </header>
      ) : meta.headerStyle === 'left-rule' ? (
        <header
          style={{ borderLeft: `4px solid ${meta.accent}`, borderBottom: `1px solid #E2E8F0` }}
          className="pl-3.5 pb-2.5"
        >
          <h1 style={{ color: meta.accent }} className="text-[20pt] font-bold tracking-tight leading-tight">
            {fullName}
          </h1>
          {resume.targetRole && (
            <p className="text-[9.5pt] font-semibold text-slate-600 mt-0.5">{resume.targetRole}</p>
          )}
          <p className="text-[8.4pt] text-slate-600 mt-1">
            {contactItems.join('  •  ')}
            {contactItems.length > 0 && pi.email.trim() ? '  •  ' : ''}
            {pi.email.trim() && (
              <a href={`mailto:${pi.email.trim()}`} style={{ color: meta.linkColor }} className="underline">
                {pi.email.trim()}
              </a>
            )}
          </p>
          {profileLinks.length > 0 && (
            <p className="text-[8.3pt] mt-0.5 flex flex-wrap gap-x-2">
              {profileLinks.map((lnk, idx) => (
                <React.Fragment key={lnk.label}>
                  {idx > 0 && <span className="text-slate-400">•</span>}
                  <a
                    href={lnk.href}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: meta.linkColor }}
                    className="underline font-medium"
                  >
                    {lnk.label}
                  </a>
                </React.Fragment>
              ))}
            </p>
          )}
        </header>
      ) : (
        <header
          style={{ borderBottom: `1.5px solid ${meta.accent}` }}
          className={`pb-2.5 ${meta.headerStyle === 'center' ? 'text-center' : 'text-left'}`}
        >
          <h1 style={{ color: meta.accent }} className="text-[20pt] font-bold tracking-tight leading-tight">
            {fullName}
          </h1>
          {resume.targetRole && meta.headerStyle === 'left' && (
            <p className="text-[9.5pt] font-medium text-slate-600 mt-0.5">{resume.targetRole}</p>
          )}
          <p className="text-[8.5pt] text-slate-600 mt-1">
            {contactItems.join('  •  ')}
            {contactItems.length > 0 && pi.email.trim() ? '  •  ' : ''}
            {pi.email.trim() && (
              <a href={`mailto:${pi.email.trim()}`} style={{ color: meta.linkColor }} className="underline">
                {pi.email.trim()}
              </a>
            )}
          </p>
          {profileLinks.length > 0 && (
            <p
              className={`text-[8.3pt] mt-0.5 flex flex-wrap gap-x-2 ${
                meta.headerStyle === 'center' ? 'justify-center' : 'justify-start'
              }`}
            >
              {profileLinks.map((lnk, idx) => (
                <React.Fragment key={lnk.label}>
                  {idx > 0 && <span className="text-slate-400">•</span>}
                  <a
                    href={lnk.href}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: meta.linkColor }}
                    className="underline font-medium"
                  >
                    {lnk.label}
                  </a>
                </React.Fragment>
              ))}
            </p>
          )}
        </header>
      )}

      {/* Single-column ATS-ordered body sections */}
      {meta.order.map((secKey) => sections[secKey])}
    </div>
  );
};
