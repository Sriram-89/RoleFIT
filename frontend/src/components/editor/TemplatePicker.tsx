import React, { useState } from 'react';
import { Check, LayoutGrid } from 'lucide-react';
import type { TemplateId } from '../../types/resume';
import {
  TEMPLATE_CATEGORIES,
  TEMPLATES,
  type TemplateCategory,
  type TemplateMeta,
} from '../../data/templates';

interface TemplatePickerProps {
  value: TemplateId;
  onChange: (template: TemplateId) => void;
  compact?: boolean;
}

const MiniThumbnail: React.FC<{ tpl: TemplateMeta }> = ({ tpl }) => {
  const isCentered = tpl.headerStyle === 'center';
  const isSplit = tpl.headerStyle === 'split';
  const isLeftRule = tpl.headerStyle === 'left-rule';

  return (
    <div className="w-full h-[78px] rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white p-2 flex flex-col gap-1.5 overflow-hidden select-none">
      {/* Header mock */}
      <div
        className={`pb-1 ${isCentered ? 'flex flex-col items-center' : ''} ${
          isLeftRule ? 'pl-1.5 border-l-2' : ''
        }`}
        style={{
          borderBottom: `1px solid ${tpl.accent}55`,
          borderLeftColor: isLeftRule ? tpl.accent : undefined,
        }}
      >
        {isSplit ? (
          <div className="flex items-end justify-between w-full gap-1">
            <div className="h-2 w-12 rounded-sm" style={{ backgroundColor: tpl.accent }} />
            <div className="space-y-0.5 flex flex-col items-end">
              <div className="h-[2px] w-7 bg-slate-300 rounded-full" />
              <div className="h-[2px] w-5 bg-slate-300 rounded-full" />
            </div>
          </div>
        ) : (
          <>
            <div className="h-2 w-14 rounded-sm" style={{ backgroundColor: tpl.accent }} />
            <div className={`flex gap-1 mt-0.5 ${isCentered ? 'justify-center' : ''}`}>
              <div className="h-[2px] w-6 bg-slate-300 rounded-full" />
              <div className="h-[2px] w-4 rounded-full" style={{ backgroundColor: `${tpl.linkColor}88` }} />
            </div>
          </>
        )}
      </div>

      {/* Body mocks */}
      <div className="space-y-1 flex-1">
        <div
          className="h-[2px] w-8 rounded-full"
          style={{ backgroundColor: tpl.accent }}
        />
        {tpl.skillsStyle === 'pills' ? (
          <div className="flex gap-0.5 flex-wrap">
            <div className="h-1.5 w-4 rounded-full bg-indigo-100 border border-indigo-200" />
            <div className="h-1.5 w-5 rounded-full bg-indigo-100 border border-indigo-200" />
            <div className="h-1.5 w-3.5 rounded-full bg-indigo-100 border border-indigo-200" />
          </div>
        ) : tpl.skillsStyle === 'shaded' ? (
          <div className="h-3 w-full rounded-[3px] bg-teal-50 border border-teal-200/70" />
        ) : (
          <div className="space-y-0.5">
            <div className="h-[2px] w-full bg-slate-200 rounded-full" />
            <div className="h-[2px] w-4/5 bg-slate-200 rounded-full" />
          </div>
        )}
        <div
          className="h-[2px] w-9 rounded-full mt-1"
          style={{ backgroundColor: tpl.accent }}
        />
        <div className="space-y-0.5">
          <div className="h-[2px] w-full bg-slate-200 rounded-full" />
          <div className="h-[2px] w-5/6 bg-slate-200 rounded-full" />
        </div>
      </div>
    </div>
  );
};

export const TemplatePicker: React.FC<TemplatePickerProps> = ({
  value,
  onChange,
  compact = false,
}) => {
  const [category, setCategory] = useState<TemplateCategory>('All');
  const [expanded, setExpanded] = useState(!compact);

  const filtered =
    category === 'All'
      ? TEMPLATES
      : TEMPLATES.filter((t) => t.categories.includes(category));

  const visible = expanded ? filtered : filtered.slice(0, 6);

  return (
    <div className="space-y-2.5">
      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {TEMPLATE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                category === cat
                  ? 'bg-gemini-accent text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-gemini-darkHover text-slate-600 dark:text-gemini-darkMuted hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {compact && filtered.length > 6 && (
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-gemini-accent hover:underline"
          >
            <LayoutGrid className="w-3 h-3" />
            {expanded ? 'Show less' : `All ${filtered.length}`}
          </button>
        )}
      </div>

      {/* Gallery Grid with Visual Mini-Thumbnails */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {visible.map((tpl) => {
          const selected = tpl.id === value;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onChange(tpl.id)}
              className={`group relative text-left rounded-2xl border p-2 transition-all ${
                selected
                  ? 'border-gemini-accent bg-blue-50/60 dark:bg-blue-950/40 ring-1 ring-gemini-accent/40'
                  : 'border-slate-200 dark:border-gemini-darkBorder bg-white dark:bg-gemini-darkBg hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              {selected && (
                <span className="absolute top-3 right-3 z-10 w-4 h-4 rounded-full bg-gemini-accent text-white flex items-center justify-center shadow">
                  <Check className="w-2.5 h-2.5" />
                </span>
              )}
              <MiniThumbnail tpl={tpl} />
              <div className="pt-1.5 px-0.5">
                <p className="text-[11px] font-semibold truncate">{tpl.name}</p>
                {!compact && (
                  <p className="text-[10px] text-slate-500 dark:text-gemini-darkMuted leading-tight line-clamp-2 mt-0.5">
                    {tpl.desc}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
