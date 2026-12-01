import React from 'react';
import {
  X,
  Sparkles,
  Building2,
  FileText,
  CheckCircle2,
  Edit3,
  Eye,
} from 'lucide-react';
import { BankTransaction } from '../types/reconciliation.types';
import { formatCurrency } from '../utils/reconciliationUtils';
import { formatDate } from '../../../utils/formatters';
import { ConfidenceIndicator } from './ConfidenceIndicator';
import { MatchStatusBadge } from './MatchStatusBadge';
import { LineItemComparison } from './LineItemComparison';
import { Button } from '../../../components/common/Button';

interface MatchDetailsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: BankTransaction | null;
  onApprove: (transaction: BankTransaction) => void;
  onOverride: (transaction: BankTransaction) => void;
  onViewDoc: (transaction: BankTransaction) => void;
}

export const MatchDetailsDrawer: React.FC<MatchDetailsDrawerProps> = ({
  isOpen,
  onClose,
  transaction,
  onApprove,
  onOverride,
  onViewDoc,
}) => {
  if (!isOpen || !transaction) return null;

  const { aiExplanation } = transaction;
  const isApproved = transaction.matchStatus === 'APPROVED';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-300"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-2xl bg-white shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out">
          {/* Drawer Header */}
          <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-brand-500/20 text-brand-300">
                <Sparkles className="w-5 h-5 text-purple-300" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">
                  Match Analysis
                </h3>
                <p className="text-xs text-slate-400">
                  Transaction #{transaction.reference} • AI Confidence Score & Evidence
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Close match analysis"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body (Scrollable) */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Section 1: Match Summary Card */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  1. Match Summary
                </span>
                <MatchStatusBadge status={transaction.matchStatus || 'UNMATCHED'} size="sm" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div>
                  <span className="text-[11px] text-slate-400 block">Match Score</span>
                  <span className="text-lg font-bold font-mono text-slate-900">
                    {transaction.confidenceScore || 0}%
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Match Type</span>
                  <span className="text-xs font-semibold text-slate-800">
                    {(transaction.matchType || 'ONE_TO_ONE').replace(/_/g, ' ')}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Bank Amount</span>
                  <span className="text-xs font-bold font-mono text-slate-900">
                    {formatCurrency(transaction.amount, transaction.currency)}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Matched Amount</span>
                  <span className="text-xs font-bold font-mono text-slate-900">
                    {formatCurrency(transaction.matchedAmount, transaction.currency)}
                  </span>
                </div>
              </div>
            </div>

            {/* Section 2 & 3: Bank Transaction vs Matched Document Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Bank Transaction */}
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-2">
                <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100 text-xs font-bold uppercase text-blue-700">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>2. Bank Transaction</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Date:</span>
                    <span className="font-mono font-medium text-slate-800">{formatDate(transaction.transactionDate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Value Date:</span>
                    <span className="font-mono text-slate-600">{formatDate(transaction.valueDate)}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Description:</span>
                    <span className="font-semibold text-slate-900">{transaction.description}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Reference:</span>
                    <span className="font-mono font-bold text-slate-800">{transaction.reference}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Account:</span>
                    <span className="font-mono text-slate-600">{transaction.bankAccount}</span>
                  </div>
                </div>
              </div>

              {/* Matched Document */}
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-2">
                <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100 text-xs font-bold uppercase text-amber-700">
                  <FileText className="w-3.5 h-3.5" />
                  <span>3. Matched Document</span>
                </div>
                {transaction.matchedDocumentName ? (
                  <div className="space-y-1.5 text-xs">
                    <div>
                      <span className="text-slate-500 block">Document:</span>
                      <span className="font-semibold text-slate-900 truncate block">
                        {transaction.matchedDocumentName}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Supplier:</span>
                      <span className="font-semibold text-slate-800">{transaction.matchedSupplier}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Reference:</span>
                      <span className="font-mono font-bold text-amber-800">{transaction.reference}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Paid Amount:</span>
                      <span className="font-mono font-bold text-slate-900">
                        {formatCurrency(transaction.matchedAmount, transaction.currency)}
                      </span>
                    </div>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => onViewDoc(transaction)}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 underline flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> View Source Document
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic py-4 text-center">
                    No matching document identified.
                  </p>
                )}
              </div>
            </div>

            {/* Section 6: Confidence Breakdown with Horizontal Progress Bars */}
            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  6. Confidence Breakdown
                </span>
                <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Overall: {transaction.confidenceScore}%
                </span>
              </div>

              {aiExplanation?.criteria ? (
                <div className="space-y-3">
                  <ConfidenceIndicator
                    score={aiExplanation.criteria.referenceScore}
                    showBar={true}
                    label="Payment Reference Exact Match"
                  />
                  <ConfidenceIndicator
                    score={aiExplanation.criteria.amountScore}
                    showBar={true}
                    label="Transaction Amount Alignment"
                  />
                  <ConfidenceIndicator
                    score={aiExplanation.criteria.currencyScore}
                    showBar={true}
                    label="Currency Code Match (SGD)"
                  />
                  <ConfidenceIndicator
                    score={aiExplanation.criteria.supplierScore}
                    showBar={true}
                    label="Supplier Entity & Registration Similarity"
                  />
                  <ConfidenceIndicator
                    score={aiExplanation.criteria.dateScore}
                    showBar={true}
                    label="Transaction Date Clearing Window"
                  />
                </div>
              ) : (
                <div className="space-y-3">
                  <ConfidenceIndicator score={100} showBar={true} label="Reference Match" />
                  <ConfidenceIndicator score={100} showBar={true} label="Amount Match" />
                  <ConfidenceIndicator score={100} showBar={true} label="Currency Match" />
                  <ConfidenceIndicator score={95} showBar={true} label="Supplier Match" />
                  <ConfidenceIndicator score={90} showBar={true} label="Date Match" />
                </div>
              )}
            </div>

            {/* Section 5: AI Match Reasoning */}
            {aiExplanation && (
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block">
                  5. AI Match Reasoning
                </span>
                <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs text-slate-700">
                  <p className="font-semibold text-slate-900 mb-2">
                    Conclusion: {aiExplanation.verdict}
                  </p>
                  <ul className="space-y-1.5 text-slate-600">
                    {aiExplanation.reasoningPoints.map((pt: string, i: number) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Section 4: Line Item Matching */}
            {transaction.lineItems && transaction.lineItems.length > 0 && (
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-2">
                  4. Line Item Matching
                </span>
                <LineItemComparison lineItems={transaction.lineItems} currency={transaction.currency} />
              </div>
            )}
          </div>

          {/* Drawer Footer Actions */}
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
            <Button
              variant="outline"
              size="md"
              leftIcon={<Edit3 className="w-4 h-4" />}
              onClick={() => onOverride(transaction)}
              className="bg-white hover:bg-slate-100 text-slate-700 border-slate-300"
            >
              Override Match
            </Button>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="md"
                onClick={onClose}
                className="bg-white hover:bg-slate-100 text-slate-700 border-slate-300"
              >
                Close
              </Button>

              <Button
                variant="primary"
                size="md"
                leftIcon={<CheckCircle2 className="w-4 h-4" />}
                onClick={() => onApprove(transaction)}
                disabled={isApproved}
                className={`${
                  isApproved
                    ? 'bg-slate-300 text-slate-600 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white font-semibold'
                }`}
              >
                {isApproved ? 'Approved' : 'Approve Match'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
