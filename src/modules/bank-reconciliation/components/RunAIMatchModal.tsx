import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Loader2,
  X,
} from 'lucide-react';
import { Button } from '../../../components/common/Button';

interface RunAIMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => Promise<void>;
}

export const RunAIMatchModal: React.FC<RunAIMatchModalProps> = ({
  isOpen,
  onClose,
  onComplete,
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setIsRunning(false);
      setIsDone(false);
      setHasError(false);
    }
  }, [isOpen]);

  const runMatching = async () => {
    setIsRunning(true);
    setHasError(false);
    try {
      await onComplete();
      setIsDone(true);
    } catch {
      setHasError(true);
    } finally {
      setIsRunning(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-xs transition-opacity" />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                {isRunning ? 'Matching Records' : isDone ? 'Matching Completed' : hasError ? 'Matching Failed' : 'Run Reconciliation'}
              </h3>
              <p className="text-xs text-slate-400">
                Results use the configured backend matching rules
              </p>
            </div>
          </div>
          {!isRunning && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Content Area */}
        <div className="p-6 space-y-5">
          <div className={`p-5 rounded-xl border text-center space-y-2 ${
            hasError
              ? 'bg-rose-50 border-rose-200'
              : isDone
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-slate-50 border-slate-200'
          }`}>
            {isRunning ? (
              <Loader2 className="w-8 h-8 text-blue-600 mx-auto animate-spin" />
            ) : hasError ? (
              <X className="w-8 h-8 text-rose-600 mx-auto" />
            ) : (
              <CheckCircle2 className={`w-8 h-8 mx-auto ${isDone ? 'text-emerald-600' : 'text-slate-500'}`} />
            )}
            <h4 className="text-sm font-bold text-slate-900">
              {isRunning
                ? 'Backend matching is in progress'
                : hasError
                ? 'Backend matching did not complete'
                : isDone
                ? 'Saved reconciliation results were refreshed'
                : 'Use the existing backend matching rules'}
            </h4>
            <p className="text-xs text-slate-600">
              Matched, partial, ambiguous, and unmatched results come from saved backend reconciliation data.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
          {isRunning ? (
            <span className="text-xs text-slate-400 italic">Waiting for backend reconciliation...</span>
          ) : (
            <Button
              variant={isDone || hasError ? 'outline' : 'primary'}
              size="md"
              leftIcon={isDone ? <CheckCircle2 className="w-4 h-4" /> : undefined}
              onClick={() => {
                if (!isDone && !hasError) {
                  void runMatching();
                  return;
                }
                onClose();
              }}
              className={!isDone && !hasError ? 'bg-blue-600 hover:bg-blue-700 text-white font-semibold' : ''}
            >
              {isDone || hasError ? 'Close' : 'Run Matching'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
