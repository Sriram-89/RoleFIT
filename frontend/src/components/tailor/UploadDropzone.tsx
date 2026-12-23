import React, { useRef, useState } from 'react';
import { UploadCloud, FileText, Loader2, AlertCircle } from 'lucide-react';

interface UploadDropzoneProps {
  loading: boolean;
  error: string | null;
  onFileSelected: (file: File) => void;
}

export const UploadDropzone: React.FC<UploadDropzoneProps> = ({
  loading,
  error,
  onFileSelected,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    onFileSelected(files[0]);
  };

  return (
    <div className="space-y-4">
      <div
        onDragEnter={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => !loading && inputRef.current?.click()}
        className={`relative rounded-3xl border-2 border-dashed p-10 sm:p-14 text-center cursor-pointer transition-all ${
          dragActive
            ? 'border-gemini-accent bg-blue-50/70 dark:bg-blue-950/30 scale-[1.01]'
            : 'border-slate-300 dark:border-gemini-darkBorder bg-white dark:bg-gemini-darkSurface hover:border-gemini-accent/60 hover:bg-slate-50/80 dark:hover:bg-gemini-darkHover/40'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />

        <div className="flex flex-col items-center gap-4 max-w-md mx-auto">
          <div className="w-16 h-16 rounded-3xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900 flex items-center justify-center text-gemini-accent">
            {loading ? (
              <Loader2 className="w-7 h-7 animate-spin" />
            ) : (
              <UploadCloud className="w-7 h-7" />
            )}
          </div>

          <div className="space-y-1.5">
            <h3 className="text-lg font-semibold tracking-tight">
              {loading ? 'Parsing your resume…' : 'Drop your existing resume here'}
            </h3>
            <p className="text-sm text-slate-500 dark:text-gemini-darkMuted">
              {loading
                ? 'Extracting contact info, objective, skills, education, projects & experience.'
                : 'Supports selectable-text PDF and Word (.docx) files up to 10 MB.'}
            </p>
          </div>

          {!loading && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <span className="pill-btn-primary">
                <FileText className="w-4 h-4" />
                Choose PDF or DOCX
              </span>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 dark:border-red-900 bg-red-50/80 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
