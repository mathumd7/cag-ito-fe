import React from 'react';
import {
  Building2,
  FileText,
  Eye,
  Edit3,
  CheckCircle2,
  Search,
  AlertOctagon,
  ShieldCheck,
} from 'lucide-react';
import { BankTransaction } from '../types/reconciliation.types';
import { formatCurrency } from '../utils/reconciliationUtils';
import { formatDate } from '../../../utils/formatters';
import { Button } from '../../../components/common/Button';
import { AIExplanationPanel } from './AIExplanationPanel';
import { LineItemComparison } from './LineItemComparison';
import { OneToManyMatchTree } from './OneToManyMatchTree';
import { PartialMatchAlert } from './PartialMatchAlert';

interface TransactionExpandedDetailsProps {
  transaction: BankTransaction;
  onViewSourceDoc: (transaction: BankTransaction) => void;
  onViewMatchDetails: (transaction: BankTransaction) => void;
  onOverrideMatch: (transaction: BankTransaction) => void;
  onApproveMatch: (transaction: BankTransaction) => void;
  onMarkException: (transaction: BankTransaction) => void;
  onSearchDocuments: (transaction: BankTransaction) => void;
  highlightedLineItemId?: string;
  highlightedTransactionId?: string;
  onSelectInvoiceLineItem: (transaction: BankTransaction, lineItemId: string) => void;
}

export const TransactionExpandedDetails: React.FC<TransactionExpandedDetailsProps> = ({
  transaction,
  onViewSourceDoc,
  onViewMatchDetails,
  onOverrideMatch,
  onApproveMatch,
  onMarkException,
  onSearchDocuments,
  highlightedLineItemId,
  highlightedTransactionId,
  onSelectInvoiceLineItem,
}) => {
  const isPartial = transaction.matchStatus === 'PARTIAL';
  const isUnmatched = transaction.matchStatus === 'UNMATCHED';
  const isApproved = transaction.matchStatus === 'APPROVED';

  return (
    <div className="p-4 sm:p-5 bg-gradient-to-b from-slate-50/90 to-slate-100/60 border-t border-slate-200 space-y-5">
      {/* Approval Banner if already approved */}
      {isApproved && (
        <div className="bg-teal-50 border border-teal-200 rounded-lg p-3 flex items-center justify-between text-xs text-teal-800">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
            <span>
              <strong>Reconciliation Approved</strong> on {transaction.approvedAt || '01-Oct-2026 12:05 PM'} by {transaction.approvedBy || 'Current User (Sarah Lin)'}
            </span>
          </div>
          <span className="text-[11px] font-mono text-teal-700 bg-teal-100 px-2 py-0.5 rounded">
            Audited & Locked
          </span>
        </div>
      )}

      {/* 3 Main Comparison Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Column 1: BANK TRANSACTION */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-blue-600" />
              Bank Transaction
            </span>
            <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
              Statement
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Transaction Date:</span>
              <span className="font-semibold text-slate-800 font-mono">{formatDate(transaction.transactionDate)}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Value Date:</span>
              <span className="font-semibold text-slate-800 font-mono">{formatDate(transaction.valueDate)}</span>
            </div>
            <div className="py-1 border-b border-slate-50">
              <span className="text-slate-500 block mb-0.5">Description:</span>
              <span className="font-semibold text-slate-900">{transaction.description}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Reference:</span>
              <span className="font-bold text-brand-700 font-mono bg-brand-50 px-1.5 py-0.5 rounded border border-brand-200">
                {transaction.reference}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Amount:</span>
              <span className="font-bold text-slate-900 font-mono text-sm">
                {formatCurrency(transaction.amount, transaction.currency)}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Type:</span>
              <span
                className={`font-semibold px-1.5 py-0.5 rounded text-[11px] ${
                  transaction.type === 'DEPOSIT'
                    ? 'text-emerald-700 bg-emerald-50'
                    : 'text-rose-700 bg-rose-50'
                }`}
              >
                {transaction.type === 'DEPOSIT' ? 'Deposit (+)' : 'Withdrawal (-)'}
              </span>
            </div>
            <div className="flex justify-between py-1 text-[11px] text-slate-400">
              <span>Account:</span>
              <span className="font-mono text-slate-600 truncate max-w-[140px]">{transaction.bankAccount}</span>
            </div>
          </div>
        </div>

        {/* Column 2: MATCHED DOCUMENT */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-amber-600" />
              Matched Document
            </span>
            <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
              Advice / Invoice
            </span>
          </div>

          {transaction.matchedDocumentName ? (
            <div className="space-y-2 text-xs">
              <div className="py-1 border-b border-slate-50">
                <span className="text-slate-500 block mb-0.5">Document File:</span>
                <span className="font-semibold text-slate-900 truncate block">
                  {transaction.matchedDocumentName}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Document Type:</span>
                <span className="font-semibold text-slate-800">{transaction.matchedDocumentType || 'Payment Advice'}</span>
              </div>
              <div className="py-1 border-b border-slate-50">
                <span className="text-slate-500 block mb-0.5">Supplier / Vendor:</span>
                <span className="font-semibold text-slate-900">{transaction.matchedSupplier || '-'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Payment Reference:</span>
                <span className="font-bold text-amber-800 font-mono bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                  {transaction.reference}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Document Amount:</span>
                <span className="font-bold text-slate-900 font-mono text-sm">
                  {formatCurrency(transaction.matchedAmount, transaction.currency)}
                </span>
              </div>
              <div className="flex justify-between py-1 text-[11px]">
                <span className="text-slate-500">Currency:</span>
                <span className="font-mono font-bold text-slate-700">{transaction.currency}</span>
              </div>
            </div>
          ) : (
            <div className="h-44 flex flex-col items-center justify-center text-center p-3">
              <AlertOctagon className="w-8 h-8 text-rose-400 mb-2" />
              <span className="text-xs font-bold text-rose-700">No Matched Document Found</span>
              <p className="text-[11px] text-slate-500 mt-1">
                No matching invoice or payment advice was detected for this transaction.
              </p>
              <div className="mt-3 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Search className="w-3.5 h-3.5" />}
                  onClick={() => onSearchDocuments(transaction)}
                  className="text-xs text-blue-700 border-blue-200 bg-blue-50"
                >
                  Search Repository
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Column 3: AI MATCH ANALYSIS */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs">
          <AIExplanationPanel explanation={transaction.aiExplanation} />
        </div>
      </div>

      {/* Specialised Section: One-to-Many Tree (if applicable) */}
      {transaction.matchType === 'ONE_TO_MANY' && (
        <OneToManyMatchTree transaction={transaction} />
      )}

      {/* Specialised Section: Partial Match Alert (if applicable) */}
      {isPartial && (
        <PartialMatchAlert
          transaction={transaction}
          onReviewDifference={onViewMatchDetails}
        />
      )}

      {/* Specialised Section: Line Item Reconciliation (if line items exist) */}
      {transaction.lineItems && transaction.lineItems.length > 0 && (
        <div id={`invoice-line-items-${transaction.id}`} className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs">
          <LineItemComparison
            lineItems={transaction.lineItems}
            currency={transaction.currency}
            highlightedLineItemId={highlightedLineItemId}
            highlightedTransactionId={highlightedTransactionId}
            onSelectTransaction={(lineItemId) => onSelectInvoiceLineItem(transaction, lineItemId)}
          />
        </div>
      )}

      {/* Action Buttons Footer */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-200">
        <div className="flex items-center gap-2">
          {transaction.matchedDocumentName && (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Eye className="w-3.5 h-3.5" />}
              onClick={() => onViewSourceDoc(transaction)}
              className="bg-white hover:bg-slate-50 text-slate-700 border-slate-300"
            >
              View Source Document
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewMatchDetails(transaction)}
            className="bg-white hover:bg-slate-50 text-brand-700 border-brand-200"
          >
            View Match Details
          </Button>

          <Button
            variant="outline"
            size="sm"
            leftIcon={<Edit3 className="w-3.5 h-3.5 text-slate-600" />}
            onClick={() => onOverrideMatch(transaction)}
            className="bg-white hover:bg-slate-50 text-slate-700 border-slate-300"
          >
            Override Match
          </Button>
        </div>

        <div className="flex items-center justify-end gap-2">
          {isUnmatched ? (
            <>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<AlertOctagon className="w-3.5 h-3.5 text-rose-600" />}
                onClick={() => onMarkException(transaction)}
                className="bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200"
              >
                Mark as Exception
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Search className="w-3.5 h-3.5" />}
                onClick={() => onSearchDocuments(transaction)}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Search Documents
              </Button>
            </>
          ) : (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
              onClick={() => onApproveMatch(transaction)}
              disabled={isApproved}
              className={`${
                isApproved
                  ? 'bg-slate-300 text-slate-600 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isApproved ? 'Approved' : 'Approve Match'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
