import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';

interface TagInputProps {
  label?: string;
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  suggestions?: string[];
}

export const TagInput: React.FC<TagInputProps> = ({
  label,
  tags,
  onChange,
  placeholder = 'Type and press Enter…',
  suggestions = [],
}) => {
  const [input, setInput] = useState('');

  const addTag = (raw: string) => {
    const parts = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    const existing = new Set(tags.map((t) => t.toLowerCase()));
    const next = [...tags];
    for (const part of parts) {
      if (!existing.has(part.toLowerCase())) {
        next.push(part);
        existing.add(part.toLowerCase());
      }
    }
    onChange(next);
    setInput('');
  };

  const removeTag = (index: number) => {
    onChange(tags.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(input);
    } else if (e.key === 'Backspace' && !input && tags.length > 0) {
      removeTag(tags.length - 1);
    }
  };

  const existingLower = new Set(tags.map((t) => t.toLowerCase()));
  const filteredSuggestions = suggestions.filter((s) => !existingLower.has(s.toLowerCase()));

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-xs font-medium text-slate-600 dark:text-gemini-darkMuted">
          {label}
        </label>
      )}

      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 dark:border-gemini-darkBorder bg-white dark:bg-gemini-darkBg px-3 py-2 focus-within:ring-2 focus-within:ring-gemini-accent/30 focus-within:border-gemini-accent transition-all">
        {tags.map((tag, idx) => (
          <span
            key={`${tag}-${idx}`}
            className="inline-flex items-center gap-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200/70 dark:border-blue-800/70 px-2.5 py-0.5 text-xs font-medium text-gemini-accent dark:text-blue-200"
          >
            <span>{tag}</span>
            <button
              type="button"
              onClick={() => removeTag(idx)}
              className="hover:text-red-500 transition-colors"
              aria-label={`Remove ${tag}`}
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            if (input.trim()) addTag(input);
          }}
          placeholder={tags.length === 0 ? placeholder : 'Add more…'}
          className="flex-1 min-w-[120px] bg-transparent text-sm text-slate-900 dark:text-gemini-darkText placeholder:text-slate-400 focus:outline-none py-0.5"
        />
      </div>

      {filteredSuggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {filteredSuggestions.slice(0, 10).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => addTag(s)}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-gemini-darkBorder bg-slate-50 dark:bg-gemini-darkSurface hover:border-gemini-accent hover:text-gemini-accent px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:text-gemini-darkMuted transition-colors"
            >
              <Plus className="w-2.5 h-2.5" />
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
