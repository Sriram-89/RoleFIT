import React, { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut, Highlighter } from 'lucide-react';
import type { ResumeData } from '../../types/resume';
import { TEMPLATE_MAP } from '../../data/templates';
import { AtsTemplateRenderer } from './templates/AtsTemplateRenderer';

interface ResumePreviewProps {
  resume: ResumeData;
  highlightKeywords?: string[];
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({
  resume,
  highlightKeywords = [],
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [autoScale, setAutoScale] = useState(0.5);
  const [manualZoom, setManualZoom] = useState<number | null>(null);
  const [showHighlights, setShowHighlights] = useState(highlightKeywords.length > 0);

  useEffect(() => {
    if (highlightKeywords.length > 0) setShowHighlights(true);
  }, [highlightKeywords.length]);

  const A4_PX_WIDTH = 794;
  const A4_PX_HEIGHT = 1123;

  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      // Account for padding so the A4 sheet fits cleanly inside 360px–430px phone screens with zero overflow
      const horizontalPad = rect.width < 520 ? 16 : 36;
      const available = Math.max(200, rect.width - horizontalPad);
      const fit = Math.min(1, Math.max(0.3, available / A4_PX_WIDTH));
      setAutoScale(fit);
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', updateScale);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, []);

  const scale = manualZoom ?? autoScale;
  const tplName = TEMPLATE_MAP[resume.template]?.name || resume.template;

  return (
    <div className="flex flex-col h-full min-w-0 w-full">
      {/* Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2 border-b border-slate-200/70 dark:border-gemini-darkBorder text-xs text-slate-500 dark:text-gemini-darkMuted print:hidden">
        <span className="font-medium truncate">
          Live A4 Preview · {tplName}
        </span>
        <div className="flex items-center gap-1.5 sm:gap-2">
          {highlightKeywords.length > 0 && (
            <button
              type="button"
              onClick={() => setShowHighlights((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-[11px] font-medium border transition-colors ${
                showHighlights
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-gemini-darkBorder hover:bg-slate-100 dark:hover:bg-gemini-darkHover'
              }`}
              title="Preview-only keyword tint (automatically removed when exporting PDF/DOCX)"
            >
              <Highlighter className="w-3 h-3" />
              <span className="hidden sm:inline">
                {showHighlights ? 'Matches highlighted' : 'Highlight matches'}
              </span>
              <span className="sm:hidden">Matches</span>
            </button>
          )}
          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => setManualZoom(Math.max(0.3, +(scale - 0.08).toFixed(2)))}
              className="p-1.5 rounded-full hover:bg-slate-200/70 dark:hover:bg-gemini-darkHover transition-colors"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setManualZoom(null)}
              className="px-2 py-0.5 rounded-full hover:bg-slate-200/70 dark:hover:bg-gemini-darkHover font-mono text-[11px]"
              title="Fit to width"
            >
              {Math.round(scale * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setManualZoom(Math.min(1.15, +(scale + 0.08).toFixed(2)))}
              className="p-1.5 rounded-full hover:bg-slate-200/70 dark:hover:bg-gemini-darkHover transition-colors"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable A4 Stage — auto-scaled so phone screens never overflow horizontally */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto overflow-x-hidden p-2 sm:p-5 bg-slate-200/55 dark:bg-black/30"
      >
        <div
          className="mx-auto overflow-hidden rounded-sm shadow-xl ring-1 ring-slate-900/5 bg-white"
          style={{
            width: `${Math.floor(A4_PX_WIDTH * scale)}px`,
            minHeight: `${Math.floor(A4_PX_HEIGHT * scale)}px`,
          }}
        >
          <div
            style={{
              width: `${A4_PX_WIDTH}px`,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          >
            <AtsTemplateRenderer
              resume={resume}
              highlightKeywords={highlightKeywords}
              showHighlights={showHighlights}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
