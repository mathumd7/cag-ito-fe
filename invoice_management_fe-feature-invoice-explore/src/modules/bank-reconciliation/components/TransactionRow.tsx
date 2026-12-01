import React from 'react';
import {
  ChevronDown,
  ChevronRight,
  Eye,
  CheckCircle2,
  Sparkles,
  FileText,
  Layers,
} from 'lucide-react';
import { BankTransaction } from '../types/reconciliation.types';
import { formatCurrency } from '../utils/reconciliationUtils';
import { formatDate } from '../../../utils/formatters';
import { MatchStatusBadge } from './MatchStatusBadge';
import { ConfidenceIndicator } from './ConfidenceIndicator';
import { TransactionExpandedDetails } from './TransactionExpandedDetails';

interface TransactionRowProps {
  transaction: BankTransaction;
  isExpanded: boolean;
  isSelected: boolean;
  onToggleExpand: (id: string) => void;
  onToggleSelect: (id: string) => void;
  onViewSourceDoc: (transaction: BankTransaction) => void;
  onViewMatchDetails: (transaction: BankTransaction) => void;
  onOverrideMatch: (transaction: BankTransaction) => void;
  onApproveMatch: (transaction: BankTransaction) => void;
  onMarkException: (transaction: BankTransaction) => void;
  onSearchDocuments: (transaction: BankTransaction) => void;
  onSelectMatchedTransaction: (transaction: BankTransaction) => void;
  onSelectInvoiceLineItem: (transaction: BankTransaction, lineItemId: string) => void;
  isLinkedHighlighted: boolean;
  highlightedLineItemId?: string;
}

export const TransactionRow: React.FC<TransactionRowProps> = ({
  transaction,
  isExpanded,
  isSelected,
  onToggleExpand,
  onToggleSelect,
  onViewSourceDoc,
  onViewMatchDetails,
  onOverrideMatch,
  onApproveMatch,
  onMarkException,
  onSearchDocuments,
  onSelectMatchedTransaction,
  onSelectInvoiceLineItem,
  isLinkedHighlighted,
  highlightedLineItemId,
}) => {
  const hasDeposit = transaction.deposit !== undefined;
  const hasWithdrawal = transaction.withdrawal !== undefined;

  const isMatched = transaction.matchStatus === 'MATCHED' || transaction.matchStatus === 'APPROVED';
  const isUnmatched = transaction.matchStatus === 'UNMATCHED';

  let rowBgClass = 'hover:bg-slate-50/90';
  if (isExpanded) {
    rowBgClass = 'bg-blue-50/50 hover:bg-blue-50/70 border-b-0';
  } else if (isSelected) {
    rowBgClass = 'bg-brand-50/40 hover:bg-brand-50/60';
  } else if (isMatched) {
    rowBgClass = 'bg-emerald-50/30 hover:bg-emerald-50/60 border-l-4 border-l-emerald-500';
  } else if (isUnmatched) {
    rowBgClass = 'bg-rose-50/20 hover:bg-rose-50/40 border-l-4 border-l-rose-400';
  }

  return (
    <>
      <tr
        id={`bank-transaction-${transaction.id}`}
        onClick={() => {
          onToggleExpand(transaction.id);
          if (isMatched && transaction.matchedDocumentId) onSelectMatchedTransaction(transaction);
        }}
        className={`group transition-colors cursor-pointer text-xs select-none ${rowBgClass} ${isLinkedHighlighted ? 'relative z-10 ring-2 ring-blue-500 ring-inset bg-blue-100/80' : ''}`}
        aria-label={`${isMatched ? 'Matched' : 'Unmatched'} bank transaction ${transaction.reference}`}
      >
        {/* Expand / Collapse Chevron */}
        <td className="w-9 px-3 py-3 text-center" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => onToggleExpand(transaction.id)}
            className="p-1 rounded hover:bg-slate-200/80 text-slate-500 hover:text-slate-900 transition-colors"
            title={isExpanded ? 'Collapse transaction details' : 'Expand transaction details'}
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-blue-600" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
            )}
          </button>
        </td>

        {/* Selection Checkbox */}
        <td className="w-9 px-2 py-3 text-center" onClick={(e) => e.stopPropagation()}>
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onToggleSelect(transaction.id)}
            className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
          />
        </td>

        {/* Transaction Date */}
        <td className="px-3 py-3 font-mono font-medium text-slate-900 whitespace-nowrap">
          {formatDate(transaction.transactionDate)}
        </td>

        {/* Value Date */}
        <td className="px-3 py-3 font-mono text-slate-500 whitespace-nowrap">
          {formatDate(transaction.valueDate)}
        </td>

        {/* Description & Entity */}
        <td className="px-3 py-3 min-w-[220px] max-w-[320px]">
          <div className="font-semibold text-slate-900 truncate">
            {transaction.description}
          </div>
          <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400">
            <span className="font-mono text-slate-500">{transaction.bankAccount}</span>
            {transaction.matchType === 'ONE_TO_MANY' && (
              <span className="font-sans font-semibold text-[10px] text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-200 inline-flex items-center gap-0.5">
                <Layers className="w-2.5 h-2.5" /> 1-to-Many
              </span>
            )}
          </div>
        </td>

        {/* Reference / Cheque */}
        <td className="px-3 py-3 whitespace-nowrap">
          <span className="font-mono font-semibold text-brand-700 bg-brand-50/80 px-2 py-0.5 rounded border border-brand-200 text-xs">
            {transaction.reference}
          </span>
        </td>

        {/* Deposit Column */}
        <td className="px-3 py-3 text-right whitespace-nowrap font-mono font-bold text-slate-900">
          {hasDeposit ? (
            <span className="text-emerald-700">
              {formatCurrency(transaction.deposit, transaction.currency)}
            </span>
          ) : (
            <span className="text-slate-300">-</span>
          )}
        </td>

        {/* Withdrawal Column */}
        <td className="px-3 py-3 text-right whitespace-nowrap font-mono font-bold text-slate-900">
          {hasWithdrawal ? (
            <span className="text-rose-700">
              {formatCurrency(transaction.withdrawal, transaction.currency)}
            </span>
          ) : (
            <span className="text-slate-300">-</span>
          )}
        </td>

        {/* Matched Document */}
        <td
          className="px-3 py-3 min-w-[170px] max-w-[240px]"
          onClick={(e) => {
            if (isMatched && transaction.matchedDocumentId) {
              e.stopPropagation();
              onSelectMatchedTransaction(transaction);
            }
          }}
        >
          {transaction.matchedDocumentName ? (
            <div
              className={isMatched && transaction.matchedDocumentId ? 'cursor-pointer group/doc hover:text-blue-600 transition-colors' : ''}
              title={isMatched && transaction.matchedDocumentId ? 'Show linked invoice line items' : undefined}
            >
              <div className="font-semibold text-slate-800 group-hover/doc:text-blue-600 group-hover/doc:underline truncate flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">{transaction.matchedDocumentName}</span>
              </div>
              <div className="text-[10.5px] text-slate-500 truncate">
                {transaction.matchedSupplier || 'Vendor verified'}
              </div>
              {isMatched && transaction.matchedDocumentId && (
                <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-semibold text-emerald-700">
                  ↔ Linked invoice line items
                </span>
              )}
            </div>
          ) : (
            <span className="text-slate-400 font-mono text-xs">--</span>
          )}
        </td>

        {/* Match Status */}
        <td className="px-3 py-3 text-center whitespace-nowrap">
          <MatchStatusBadge status={transaction.matchStatus || 'UNMATCHED'} size="sm" />
        </td>

        {/* Confidence Score */}
        <td className="px-3 py-3 text-center whitespace-nowrap">
          <ConfidenceIndicator score={transaction.confidenceScore || 0} size="sm" />
        </td>

        {/* Actions Dropdown / Quick Buttons */}
        <td
          className="px-3 py-3 text-right whitespace-nowrap"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => onViewMatchDetails(transaction)}
              className="p-1.5 rounded-md hover:bg-slate-200 text-slate-600 hover:text-brand-700 transition-colors"
              title="View Match Details & AI Analysis"
            >
              <Sparkles className="w-4 h-4 text-brand-600" />
            </button>

            {transaction.matchedDocumentName && (
              <button
                type="button"
                onClick={() => onViewSourceDoc(transaction)}
                className="p-1.5 rounded-md hover:bg-slate-200 text-slate-600 hover:text-blue-700 transition-colors"
                title="View Source Document"
              >
                <Eye className="w-4 h-4 text-blue-600" />
              </button>
            )}

            {transaction.matchStatus === 'MATCHED' && (
              <button
                type="button"
                onClick={() => onApproveMatch(transaction)}
                className="p-1.5 rounded-md hover:bg-emerald-100 text-emerald-700 transition-colors"
                title="Approve Match"
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </td>
      </tr>

      {/* Expanded Inline Row */}
      {isExpanded && (
        <tr className="border-b border-slate-200 bg-slate-50">
          <td colSpan={12} className="p-0">
            <TransactionExpandedDetails
              transaction={transaction}
              onViewSourceDoc={onViewSourceDoc}
              onViewMatchDetails={onViewMatchDetails}
              onOverrideMatch={onOverrideMatch}
              onApproveMatch={onApproveMatch}
              onMarkException={onMarkException}
              onSearchDocuments={onSearchDocuments}
              highlightedLineItemId={highlightedLineItemId}
              highlightedTransactionId={isLinkedHighlighted ? transaction.id : undefined}
              onSelectInvoiceLineItem={onSelectInvoiceLineItem}
            />
          </td>
        </tr>
      )}
    </>
  );
};
