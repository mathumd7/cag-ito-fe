import React from 'react';
import { ShieldCheck, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { BankTransaction } from '../types/reconciliation.types';
import { formatCurrency } from '../utils/reconciliationUtils';
import { Button } from '../../../components/common/Button';

interface ApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: BankTransaction | null;
  onConfirmApprove: (transaction: BankTransaction) => void;
}

export const ApprovalModal: React.FC<ApprovalModalProps> = ({
  isOpen,
  onClose,
  transaction,
  onConfirmApprove,
}) => {
  if (!isOpen || !transaction) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Approve Reconciliation?
              </h3>
              <p className="text-xs text-slate-400">
                Confirm ledger reconciliation for transaction #{transaction.reference}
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

        {/* Modal Body */}
        <div className="p-6 space-y-4 text-xs">
          <p className="text-slate-600">
            You are about to approve and lock the following reconciliation match in the general ledger:
          </p>

          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2 font-mono">
            <div className="flex justify-between pb-1.5 border-b border-slate-200">
              <span className="text-slate-500 font-sans">Transaction:</span>
              <span className="font-bold text-slate-900 font-sans truncate max-w-[200px] text-right">
                {transaction.description}
              </span>
            </div>
            <div className="flex justify-between pb-1.5 border-b border-slate-200">
              <span className="text-slate-500 font-sans">Bank Amount:</span>
              <span className="font-bold text-slate-900 text-sm">
                {formatCurrency(transaction.amount, transaction.currency)}
              </span>
            </div>
            <div className="flex justify-between pb-1.5 border-b border-slate-200">
              <span className="text-slate-500 font-sans">Matched Document:</span>
              <span className="font-semibold text-slate-800 truncate max-w-[200px] text-right">
                {transaction.matchedDocumentName || transaction.reference}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">AI Confidence Score:</span>
              <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                {transaction.confidenceScore}%
              </span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <span>
              Once approved, this match will be logged in the audit trail with timestamp and signed by <strong>Current User (Sarah Lin)</strong>.
            </span>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
          <Button
            variant="outline"
            size="md"
            onClick={onClose}
            className="bg-white hover:bg-slate-100 text-slate-700 border-slate-300"
          >
            Cancel
          </Button>

          <Button
            variant="primary"
            size="md"
            leftIcon={<CheckCircle2 className="w-4 h-4" />}
            onClick={() => onConfirmApprove(transaction)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
          >
            Approve
          </Button>
        </div>
      </div>
    </div>
  );
};
