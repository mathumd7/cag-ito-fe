import React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

interface FloatingAlertProps {
  errorMessage?: string | null;
  successMessage?: string | null;
  onDismiss: () => void;
  variant?: 'dark' | 'adaptive';
}

export const FloatingAlert: React.FC<FloatingAlertProps> = ({
  errorMessage,
  successMessage,
  onDismiss,
  variant = 'adaptive',
}) => {
  const activeMessage = errorMessage || successMessage;
  if (!activeMessage) return null;

  const isError = Boolean(errorMessage);

  const toneClasses =
    variant === 'dark'
      ? isError
        ? 'border-rose-400/35 bg-rose-950/95 text-rose-100 shadow-rose-950/60'
        : 'border-emerald-400/35 bg-emerald-950/95 text-emerald-100 shadow-emerald-950/60'
      : isError
        ? 'border-rose-300 dark:border-rose-500/40 bg-rose-50/95 dark:bg-rose-950/95 text-rose-900 dark:text-rose-100 shadow-rose-950/15 dark:shadow-rose-950/60'
        : 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/95 dark:bg-emerald-950/95 text-emerald-900 dark:text-emerald-100 shadow-emerald-950/15 dark:shadow-emerald-950/60';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-1/2 top-5 z-[80] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 transition-all duration-200 animate-in fade-in slide-in-from-top-2"
    >
      <div
        className={`flex items-start gap-3 rounded-xl border px-4 py-3 backdrop-blur-xl shadow-2xl ${toneClasses}`}
      >
        {isError ? (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-300" />
        )}
        <p className="flex-1 text-xs font-medium leading-relaxed">{activeMessage}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded-md p-0.5 opacity-70 transition-opacity hover:opacity-100 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
