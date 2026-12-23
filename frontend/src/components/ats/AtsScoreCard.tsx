import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, Plus, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import type { AtsScoreResponse, SuggestedSkillItem } from '../../types/resume';

interface AtsScoreCardProps {
  score: AtsScoreResponse;
  onAddMissingSkill?: (skill: SuggestedSkillItem) => void;
  compact?: boolean;
}

export const AtsScoreCard: React.FC<AtsScoreCardProps> = ({
  score,
  onAddMissingSkill,
  compact = false,
}) => {
  const [expanded, setExpanded] = useState(!compact);

  const colorClasses =
    score.totalScore >= 85
      ? {
          ring: 'text-emerald-600 dark:text-emerald-400',
          bar: 'bg-emerald-500',
          badge: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
        }
      : score.totalScore >= 72
      ? {
          ring: 'text-blue-600 dark:text-blue-400',
          bar: 'bg-gemini-accent',
          badge: 'bg-blue-50 dark:bg-blue-950/60 text-gemini-accent dark:text-blue-300 border-blue-200 dark:border-blue-800',
        }
      : score.totalScore >= 55
      ? {
          ring: 'text-amber-600 dark:text-amber-400',
          bar: 'bg-amber-500',
          badge: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
        }
      : {
          ring: 'text-red-600 dark:text-red-400',
          bar: 'bg-red-500',
          badge: 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800',
        };

  return (
    <div className="rounded-3xl border border-slate-200/90 dark:border-gemini-darkBorder bg-white dark:bg-gemini-darkSurface p-4 sm:p-5 space-y-3.5 shadow-sm">
      {/* Header Summary Row */}
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="w-full flex items-center justify-between gap-3 text-left"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative w-12 h-12 rounded-2xl bg-slate-50 dark:bg-gemini-darkBg border border-slate-200 dark:border-gemini-darkBorder flex items-center justify-center shrink-0">
            <span className={`text-lg font-bold leading-none ${colorClasses.ring}`}>
              {score.totalScore}
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-gemini-darkText flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-gemini-accent" />
                Live ATS Score
              </span>
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${colorClasses.badge}`}>
                {score.grade}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-gemini-darkMuted mt-0.5 truncate">
              {score.hasJobDescription
                ? `${score.matchedKeywords.length} JD keywords matched · ${score.missingSkills.length} missing`
                : `Benchmark mode · paste a JD for exact match scoring`}
            </p>
          </div>
        </div>

        <div className="text-slate-400 shrink-0">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {/* Overall progress bar */}
      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-gemini-darkHover overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${colorClasses.bar}`}
          style={{ width: `${score.totalScore}%` }}
        />
      </div>

      {expanded && (
        <div className="space-y-3.5 pt-1 border-t border-slate-100 dark:border-gemini-darkBorder">
          {/* Transparent 5-Criteria Breakdown */}
          <div className="space-y-2">
            {score.breakdown.map((cat) => {
              const pct = Math.round((cat.earned / Math.max(cat.max, 1)) * 100);
              return (
                <div key={cat.key} className="space-y-0.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-slate-700 dark:text-gemini-darkText">
                      {cat.label}
                    </span>
                    <span className="font-mono text-slate-500 dark:text-gemini-darkMuted">
                      {cat.earned}/{cat.max}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-gemini-darkHover overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        pct >= 80 ? 'bg-emerald-500' : pct >= 55 ? 'bg-gemini-accent' : 'bg-amber-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Matched Keywords (green) */}
          {score.matchedKeywords.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                Matched Keywords ({score.matchedKeywords.length})
              </span>
              <div className="flex flex-wrap gap-1">
                {score.matchedKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/80 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Missing Keywords (amber, one-click "+ Add to Skills") */}
          {score.missingSkills.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                Missing Keywords ({score.missingSkills.length}) — click to add honestly
              </span>
              <div className="flex flex-wrap gap-1.5">
                {score.missingSkills.map((item) =>
                  onAddMissingSkill ? (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => onAddMissingSkill(item)}
                      className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-300/80 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/60 px-2.5 py-0.5 text-[10px] font-medium text-amber-800 dark:text-amber-200 transition-colors"
                      title={`Add ${item.name} to ${item.category}`}
                    >
                      <Plus className="w-2.5 h-2.5" />
                      {item.name}
                    </button>
                  ) : (
                    <span
                      key={item.name}
                      className="rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300"
                    >
                      {item.name}
                    </span>
                  )
                )}
              </div>
            </div>
          )}

          {/* Actionable Fixes */}
          {score.actionableFixes.length > 0 && (
            <div className="space-y-1 pt-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Quick Fixes to Raise Your Score
              </span>
              <ul className="space-y-1 text-[11px] text-slate-600 dark:text-gemini-darkMuted">
                {score.actionableFixes.slice(0, 4).map((fix, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-gemini-accent font-bold">•</span>
                    <span>{fix}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
