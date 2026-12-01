import React from 'react';
import { AlertTriangle, FileSearch } from 'lucide-react';
import { BankTransaction } from '../types/reconciliation.types';
import { formatCurrency } from '../utils/reconciliationUtils';
import { Button } from '../../../components/common/Button';

interface PartialMatchAlertProps {
  transaction: BankTransaction;
  onReviewDifference: (transaction: BankTransaction) => void;
}

export const PartialMatchAlert: React.FC<PartialMatchAlertProps> = ({
  transaction,
  onReviewDifference,
}) => {
  const expectedAmount = transaction.matchedAmount || 0;
  const receivedAmount = transaction.amount || 0;
  const difference = Math.abs(expectedAmount - receivedAmount);

  return (
    <div className="bg-amber-50/70 border border-amber-200/90 rounded-xl p-4 my-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-200/80">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-amber-100 text-amber-800 shrink-0">
            <AlertTriangle className="w-4 h-4 text-amber-700" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
                Partial Match Variance Detected
              </span>
              <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-amber-200/80 text-amber-900 border border-amber-300">
                Requires Review
              </span>
            </div>
            <p className="text-xs text-amber-800/90 mt-0.5">
              Supplier and reference match, but transaction amount differs from expected advice/invoice amount.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          leftIcon={<FileSearch className="w-3.5 h-3.5 text-amber-800" />}
          onClick={() => onReviewDifference(transaction)}
          className="bg-amber-100/80 hover:bg-amber-200 border-amber-300 text-amber-900 font-semibold shadow-2xs shrink-0 self-start sm:self-center"
        >
          Review Difference
        </Button>
      </div>

      {/* 3 Metric Cards for Discrepancy Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
        <div className="bg-white/80 p-2.5 rounded-lg border border-amber-200/80">
          <span className="text-[11px] text-slate-500 font-medium block">Expected Amount:</span>
          <span className="text-sm font-bold font-mono text-slate-900">
            {formatCurrency(expectedAmount, transaction.currency)}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5 truncate">
            {transaction.matchedDocumentName || 'Document Total'}
          </span>
        </div>

        <div className="bg-white/80 p-2.5 rounded-lg border border-amber-200/80">
          <span className="text-[11px] text-slate-500 font-medium block">Received Bank Amount:</span>
          <span className="text-sm font-bold font-mono text-slate-900">
            {formatCurrency(receivedAmount, transaction.currency)}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5 truncate">
            {transaction.reference}
          </span>
        </div>

        <div className="bg-amber-100/60 p-2.5 rounded-lg border border-amber-300">
          <span className="text-[11px] text-amber-800 font-bold block">Difference / Variance:</span>
          <span className="text-sm font-bold font-mono text-amber-900">
            {formatCurrency(difference, transaction.currency)}
          </span>
          <span className="text-[10px] text-amber-700/80 block mt-0.5">
            {transaction.aiExplanation?.discrepancyNote || 'Disputed deduction / withholding'}
          </span>
        </div>
      </div>
    </div>
  );
};
