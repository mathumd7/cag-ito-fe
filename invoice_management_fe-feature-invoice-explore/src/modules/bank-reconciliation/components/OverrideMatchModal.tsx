import React, { useState } from 'react';
import { Edit3, X, Save, AlertTriangle } from 'lucide-react';
import { BankTransaction } from '../types/reconciliation.types';
import { formatCurrency } from '../utils/reconciliationUtils';
import { Button } from '../../../components/common/Button';

interface OverrideMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: BankTransaction | null;
  onConfirmOverride: (transaction: BankTransaction, reason: string, comment: string) => void;
}

export const OverrideMatchModal: React.FC<OverrideMatchModalProps> = ({
  isOpen,
  onClose,
  transaction,
  onConfirmOverride,
}) => {
  const [reason, setReason] = useState<string>('Incorrect Match');
  const [comment, setComment] = useState<string>('');

  if (!isOpen || !transaction) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmOverride(transaction, reason, comment);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Override Match
              </h3>
              <p className="text-xs text-slate-400">
                Manually adjust AI reconciliation for transaction #{transaction.reference}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4 text-xs">
            {/* Current Match Info */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Current Match:</span>
                <span className="font-bold text-slate-900 font-mono">{transaction.reference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Matched Document:</span>
                <span className="font-semibold text-slate-800 truncate max-w-[240px]">
                  {transaction.matchedDocumentName || 'None'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Bank Amount:</span>
                <span className="font-bold text-slate-900 font-mono">
                  {formatCurrency(transaction.amount, transaction.currency)}
                </span>
              </div>
            </div>

            {/* Reason Select */}
            <div>
              <label className="block text-slate-700 font-semibold mb-1">
                Reason for Override <span className="text-rose-500">*</span>
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-medium focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 focus:outline-none"
                required
              >
                <option value="Incorrect Match">Incorrect Match</option>
                <option value="Amount Difference">Amount Difference</option>
                <option value="Wrong Supplier">Wrong Supplier</option>
                <option value="Wrong Reference">Wrong Reference</option>
                <option value="Manual Reconciliation">Manual Reconciliation</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Comment Textarea */}
            <div>
              <label className="block text-slate-700 font-semibold mb-1">
                Auditor Comments & Justification <span className="text-rose-500">*</span>
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Explain the reason for overriding AI matching and provide cross-reference note..."
                rows={3}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 focus:outline-none text-xs"
              />
            </div>

            <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 flex items-start gap-2 text-[11px]">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Overriding will flag this record in the Exception & Audit logs for senior supervisor sign-off.
              </span>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onClose}
              className="bg-white hover:bg-slate-100 text-slate-700 border-slate-300"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="primary"
              size="md"
              leftIcon={<Save className="w-4 h-4" />}
              className="bg-purple-700 hover:bg-purple-800 text-white font-semibold"
            >
              Save Override
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
