import { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Upload,
  X,
} from 'lucide-react';
import {
  formatFileSize,
  validateResumePdf,
} from '../../utils/pdfValidator';

export function ResumeUploadField({
  file,
  locale,
  copy,
  errorMessage,
  onSelectValidFile,
  onInvalidFile,
  onClearFile,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  const processCandidateFile = async (candidate) => {
    if (!candidate) return;
    setIsChecking(true);
    try {
      const result = await validateResumePdf(candidate, locale);
      if (!result.valid) {
        onInvalidFile?.(result.message);
        return;
      }
      onSelectValidFile?.(candidate);
    } finally {
      setIsChecking(false);
    }
  };

  const handleInputChange = async (event) => {
    const picked = event.target.files?.[0];
    event.target.value = '';
    if (picked) {
      await processCandidateFile(picked);
    }
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    setIsDragging(false);
    const dropped = event.dataTransfer?.files?.[0];
    if (dropped) {
      await processCandidateFile(dropped);
    }
  };

  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="career-resume-input" className="block text-xs text-[#C8C1B4]">
          {copy.resumeLabel}
        </label>
        <span className="text-[10px] text-stone">{copy.resumeDropHint}</span>
      </div>

      <input
        ref={inputRef}
        id="career-resume-input"
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleInputChange}
        className="sr-only"
      />

      {file instanceof File ? (
        <div className="mt-1 flex items-center justify-between gap-3 border border-gold-accent/55 bg-[#0A1914]/78 px-3.5 py-2.5 backdrop-blur-sm">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-gold-accent/45 bg-[#152E24]/85 text-gold-soft">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-alabaster-bright">
                {file.name}
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-[10.5px] text-[#6BD0A2] tabular-nums">
                <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{copy.resumeVerified}</span>
                <span aria-hidden="true" className="text-[#6B675E]">
                  ·
                </span>
                <span className="text-[#A7A092]">{formatFileSize(file.size)}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onClearFile?.()}
            aria-label={copy.resumeRemoveAria}
            className="flex h-8 w-8 shrink-0 items-center justify-center border border-alabaster/16 bg-[#07120E]/75 text-limestone transition-colors hover:border-danger-soft hover:text-danger-soft cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={isChecking}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={errorMessage ? 'career-resume-error' : undefined}
          className={`mt-1 flex w-full items-center justify-between gap-3 border border-dashed px-3.5 py-2.5 text-left transition-colors backdrop-blur-sm cursor-pointer disabled:opacity-60 ${
            isDragging
              ? 'border-gold-soft bg-emerald-elevated/85'
              : errorMessage
                ? 'border-danger-soft/60 bg-[#2A1412]/35 hover:border-danger-soft'
                : 'border-gold-accent/45 bg-[#07120E]/58 hover:border-gold-soft hover:bg-[#0C1D17]/75'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-gold-accent/35 bg-[#0A1712] text-gold-soft">
              {isChecking ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="h-4 w-4" aria-hidden="true" />
              )}
            </span>
            <span className="truncate text-xs text-[#E7E1D6]">
              {isChecking ? copy.resumeChecking : copy.resumeDropTitle}
            </span>
          </div>

          <span className="shrink-0 border border-gold-accent/40 bg-gold-accent/10 px-2 py-0.5 text-[9.5px] font-medium tracking-[0.14em] text-gold-soft uppercase">
            PDF
          </span>
        </button>
      )}

      {errorMessage && (
        <p
          id="career-resume-error"
          role="alert"
          className="mt-1 flex items-center gap-1.5 text-xs text-danger-soft"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </p>
      )}
    </div>
  );
}