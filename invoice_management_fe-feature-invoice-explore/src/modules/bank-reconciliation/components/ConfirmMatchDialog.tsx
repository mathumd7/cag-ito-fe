import React, { useState } from 'react';
import { X, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';
import { ReconciliationMatch } from '../types/reconciliation.types';

interface ConfirmMatchDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  match: ReconciliationMatch;
}

export const ConfirmMatchDialog: React.FC<ConfirmMatchDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  match,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await onConfirm();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Confirmation requires backend connectivity.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (val: number, cur = 'SGD') =>
    `${cur} ${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Confirm Reconciliation Match</h3>
              <p className="text-xs text-slate-500">Verify extracted source data before approving</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4 text-xs text-slate-600">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-2.5 text-rose-700">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200">
              <span className="text-slate-500 font-medium">Bank Transaction:</span>
              <span className="font-mono font-bold text-slate-900">
                {match.bankTransaction.reference || match.bankTransaction.id}
              </span>
            </div>

            <div className="flex justify-between items-center pb-2 border-b border-slate-200">
              <span className="text-slate-500 font-medium">Matched Document:</span>
              <span className="font-medium text-slate-900">
                {match.matchedDocuments[0]?.documentType || 'Payment Advice'} (
                <span className="font-mono">{match.matchedDocuments[0]?.documentNumber || '—'}</span>)
              </span>
            </div>

            <div className="flex justify-between items-center pb-2 border-b border-slate-200">
              <span className="text-slate-500 font-medium">Bank Amount:</span>
              <span className="font-mono font-bold text-slate-900">
                {formatCurrency(match.bankTransaction.depositAmount || match.bankTransaction.amount, match.bankTransaction.currency)}
              </span>
            </div>

            <div className="flex justify-between items-center pb-2 border-b border-slate-200">
              <span className="text-slate-500 font-medium">Matched Document Amount:</span>
              <span className="font-mono font-bold text-slate-900">
                {formatCurrency(match.matchedDocuments.reduce((s, d) => s + d.amount, 0), match.bankTransaction.currency)}
              </span>
            </div>

            <div className="flex justify-between items-center pb-2 border-b border-slate-200">
              <span className="text-slate-500 font-medium">Discrepancy / Difference:</span>
              <span className={`font-mono font-bold ${match.differenceAmount === 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
                {formatCurrency(match.differenceAmount, match.bankTransaction.currency)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">Match Confidence:</span>
              <span className="font-bold text-purple-700">
                {Math.round(match.confidenceScore * 100)}% ({match.confidenceLevel})
              </span>
            </div>
          </div>

          <p className="text-slate-500 text-[11px] leading-relaxed">
            By confirming, this bank transaction will be marked as <span className="font-semibold text-slate-700">APPROVED</span> in the financial ledger and an audit record will be logged with your user credentials.
          </p>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isSubmitting}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 shadow-sm transition-colors disabled:opacity-50"
          >
            {isSubmitting ? (
              <span>Confirming...</span>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Confirm Match
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
