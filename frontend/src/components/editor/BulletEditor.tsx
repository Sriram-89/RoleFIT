import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

interface BulletEditorProps {
  bullets: string[];
  onChange: (bullets: string[]) => void;
  placeholder?: string;
  addLabel?: string;
}

export const BulletEditor: React.FC<BulletEditorProps> = ({
  bullets,
  onChange,
  placeholder = 'Start with an action verb (e.g., Built, Automated, Improved)…',
  addLabel = 'Add bullet point',
}) => {
  const safe = bullets.length > 0 ? bullets : [''];

  const update = (idx: number, val: string) => {
    const next = [...safe];
    next[idx] = val;
    onChange(next);
  };

  const remove = (idx: number) => {
    const next = safe.filter((_, i) => i !== idx);
    onChange(next.length > 0 ? next : ['']);
  };

  return (
    <div className="space-y-2">
      {safe.map((bullet, idx) => (
        <div key={idx} className="flex items-start gap-2">
          <span className="mt-3 w-1.5 h-1.5 rounded-full bg-gemini-accent shrink-0" />
          <textarea
            rows={2}
            value={bullet}
            onChange={(e) => update(idx, e.target.value)}
            placeholder={placeholder}
            className="pill-input resize-y min-h-[44px] py-2"
          />
          <button
            type="button"
            onClick={() => remove(idx)}
            className="mt-2 p-1.5 rounded-full text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors shrink-0"
            aria-label="Remove bullet"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...safe, ''])}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-gemini-accent hover:underline pl-3"
      >
        <Plus className="w-3.5 h-3.5" />
        {addLabel}
      </button>
    </div>
  );
};
