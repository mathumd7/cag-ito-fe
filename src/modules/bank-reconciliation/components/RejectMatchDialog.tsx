import React, { useState } from 'react';
import { X, XCircle, AlertCircle } from 'lucide-react';
import { RejectionReason } from '../types/reconciliation.types';

interface RejectMatchDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onReject: (reason: RejectionReason, comment: string) => Promise<void>;
  transactionReference?: string;
}

const REASON_OPTIONS: { value: RejectionReason; label: string }[] = [
  { value: 'INCORRECT_MATCH', label: 'Incorrect Match' },
  { value: 'AMOUNT_DIFFERENCE', label: 'Amount Difference' },
  { value: 'REFERENCE_MISMATCH', label: 'Reference Mismatch' },
  { value: 'VENDOR_MISMATCH', label: 'Vendor Mismatch' },
  { value: 'DUPLICATE', label: 'Duplicate' },
  { value: 'OTHER', label: 'Other' },
];

export const RejectMatchDialog: React.FC<RejectMatchDialogProps> = ({
  isOpen,
  onClose,
  onReject,
  transactionReference,
}) => {
  const [reason, setReason] = useState<RejectionReason>('INCORRECT_MATCH');
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      setErrorMessage('Comment is required to reject a reconciliation match.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await onReject(reason, comment.trim());
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Rejection failed. Backend connectivity required.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-rose-100 text-rose-700 rounded-lg">
              <XCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Reject Reconciliation Match</h3>
              <p className="text-xs text-slate-500">
                {transactionReference ? `Transaction Ref: ${transactionReference}` : 'Specify rejection reason and feedback'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4 text-xs text-slate-700">
            {errorMessage && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-2.5 text-rose-700">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Rejection Reason <span className="text-rose-500">*</span>
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as RejectionReason)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              >
                {REASON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Rejection Comments / Notes <span className="text-rose-500">* (Required)</span>
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Explain why this match was rejected..."
                rows={4}
                required
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"
              />
            </div>

            <p className="text-slate-500 text-[11px]">
              Rejecting this match will update its status to <span className="font-semibold text-rose-700">REJECTED</span> and make the bank transaction available for manual reconciliation or exception handling.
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
              type="submit"
              disabled={isSubmitting || !comment.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-rose-600 rounded-lg hover:bg-rose-700 shadow-sm transition-colors disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Rejecting...</span>
              ) : (
                <>
                  <XCircle className="w-4 h-4" />
                  Reject Match
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
