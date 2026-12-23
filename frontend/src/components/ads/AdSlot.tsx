import React, { useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';

interface AdSlotProps {
  variant: 'sidebar' | 'export-banner';
  slotId?: string;
}

const ADSENSE_CLIENT = import.meta.env.VITE_ADSENSE_CLIENT_ID || '';

/**
 * Non-intrusive Google AdSense-ready placeholder.
 * Set VITE_ADSENSE_CLIENT_ID and slot IDs in .env to render real <ins class="adsbygoogle"> tags.
 */
export const AdSlot: React.FC<AdSlotProps> = ({ variant, slotId }) => {
  const insRef = useRef<HTMLModElement | null>(null);
  const envSlot =
    slotId ||
    (variant === 'sidebar'
      ? import.meta.env.VITE_ADSENSE_SLOT_SIDEBAR
      : import.meta.env.VITE_ADSENSE_SLOT_EXPORT) ||
    '';

  const isLiveAd = Boolean(ADSENSE_CLIENT && envSlot);

  useEffect(() => {
    if (!isLiveAd) return;
    try {
      // @ts-expect-error adsbygoogle is injected by Google AdSense script when enabled
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore if script not loaded
    }
  }, [isLiveAd]);

  if (isLiveAd) {
    return (
      <div className="print:hidden overflow-hidden rounded-2xl border border-slate-200/70 dark:border-gemini-darkBorder bg-white/70 dark:bg-gemini-darkSurface/60">
        <ins
          ref={insRef}
          className="adsbygoogle block"
          style={{ display: 'block' }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={envSlot}
          data-ad-format={variant === 'sidebar' ? 'rectangle' : 'horizontal'}
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  if (variant === 'sidebar') {
    return (
      <div className="print:hidden rounded-2xl border border-dashed border-slate-300/80 dark:border-gemini-darkBorder bg-white/60 dark:bg-gemini-darkBg/50 px-3 py-2.5 text-center">
        <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-gemini-darkMuted">
          <Sparkles className="w-3 h-3" />
          Ad Space · Sidebar
        </div>
        <p className="mt-1 text-[11px] leading-snug text-slate-500 dark:text-gemini-darkMuted">
          AdSense-ready slot keeps RoleFit free for students.
        </p>
      </div>
    );
  }

  return (
    <div className="print:hidden rounded-2xl border border-dashed border-slate-300/90 dark:border-gemini-darkBorder bg-slate-50/90 dark:bg-gemini-darkBg/70 px-4 py-3 flex items-center justify-between gap-3">
      <div>
        <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-gemini-darkMuted">
          Sponsored · Export Banner (AdSense Slot)
        </span>
        <p className="text-xs text-slate-600 dark:text-gemini-darkMuted mt-0.5">
          Clean, non-intrusive placement — drop in your Google AdSense <code className="font-mono text-[11px]">&lt;ins&gt;</code> tag via <code className="font-mono text-[11px]">.env</code>.
        </p>
      </div>
      <div className="hidden sm:flex shrink-0 h-10 w-24 items-center justify-center rounded-xl border border-slate-200 dark:border-gemini-darkBorder bg-white dark:bg-gemini-darkSurface text-[10px] font-medium text-slate-400">
        728 × 90
      </div>
    </div>
  );
};
