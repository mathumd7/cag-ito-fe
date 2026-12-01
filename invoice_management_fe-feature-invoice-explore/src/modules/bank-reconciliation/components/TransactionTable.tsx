import React, { useState, useMemo } from 'react';
import {
  ArrowUp,
  ArrowDown,
  ChevronsUpDown,
  Maximize2,
  Minimize2,
  AlertCircle,
} from 'lucide-react';
import { BankTransaction } from '../types/reconciliation.types';
import { TransactionRow } from './TransactionRow';

interface TransactionTableProps {
  transactions: BankTransaction[];
  selectedIds: string[];
  expandedIds: string[];
  onToggleExpand: (id: string) => void;
  onToggleSelect: (id: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onViewSourceDoc: (transaction: BankTransaction) => void;
  onViewMatchDetails: (transaction: BankTransaction) => void;
  onOverrideMatch: (transaction: BankTransaction) => void;
  onApproveMatch: (transaction: BankTransaction) => void;
  onMarkException: (transaction: BankTransaction) => void;
  onSearchDocuments: (transaction: BankTransaction) => void;
  onSelectMatchedTransaction: (transaction: BankTransaction) => void;
  onSelectInvoiceLineItem: (transaction: BankTransaction, lineItemId: string) => void;
  highlightedTransactionId?: string | null;
  highlightedLineItemId?: string;
}

type SortField = 'date' | 'description' | 'reference' | 'deposit' | 'withdrawal' | 'confidence' | 'status';
type SortOrder = 'asc' | 'desc';

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  selectedIds,
  expandedIds,
  onToggleExpand,
  onToggleSelect,
  onSelectAll,
  onDeselectAll,
  onExpandAll,
  onCollapseAll,
  onViewSourceDoc,
  onViewMatchDetails,
  onOverrideMatch,
  onApproveMatch,
  onMarkException,
  onSearchDocuments,
  onSelectMatchedTransaction,
  onSelectInvoiceLineItem,
  highlightedTransactionId,
  highlightedLineItemId,
}) => {
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedTransactions = useMemo(() => {
    return [...transactions].sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'date':
          comparison = a.transactionDate.localeCompare(b.transactionDate);
          break;
        case 'description':
          comparison = a.description.localeCompare(b.description);
          break;
        case 'reference':
          comparison = a.reference.localeCompare(b.reference);
          break;
        case 'deposit':
          comparison = (a.deposit || 0) - (b.deposit || 0);
          break;
        case 'withdrawal':
          comparison = (a.withdrawal || 0) - (b.withdrawal || 0);
          break;
        case 'confidence':
          comparison = (a.confidenceScore || 0) - (b.confidenceScore || 0);
          break;
        case 'status':
          comparison = (a.matchStatus || '').localeCompare(b.matchStatus || '');
          break;
        default:
          comparison = 0;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [transactions, sortField, sortOrder]);

  const allSelected = transactions.length > 0 && selectedIds.length === transactions.length;
  const someSelected = selectedIds.length > 0 && selectedIds.length < transactions.length;
  const allExpanded = transactions.length > 0 && expandedIds.length === transactions.length;

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ChevronsUpDown className="w-3 h-3 text-slate-400 group-hover:text-slate-600" />;
    }
    return sortOrder === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-blue-600 font-bold" />
    ) : (
      <ArrowDown className="w-3 h-3 text-blue-600 font-bold" />
    );
  };

  if (transactions.length === 0) {
    return (
      <div className="bg-white rounded-xl p-12 border border-slate-200 text-center shadow-2xs">
        <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-900 mb-1">
          No matching transactions found
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Try adjusting your search criteria, clearing active filters, or selecting a different status view.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
      {/* Table Action Bar */}
      <div className="px-4 py-2.5 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-slate-700">
            Bank Statement Transactions ({transactions.length} rows)
          </span>
          {selectedIds.length > 0 && (
            <span className="text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full font-medium border border-blue-200">
              {selectedIds.length} selected
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Expand / Collapse All Toggle */}
          <button
            type="button"
            onClick={allExpanded ? onCollapseAll : onExpandAll}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium transition-colors shadow-2xs"
          >
            {allExpanded ? (
              <>
                <Minimize2 className="w-3.5 h-3.5 text-slate-500" />
                <span>Collapse All</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5 text-slate-500" />
                <span>Expand All</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Responsive Horizontal Scroll Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100/80 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider select-none">
              {/* Expand Header */}
              <th className="w-9 px-3 py-3 text-center"></th>

              {/* Checkbox Header */}
              <th className="w-9 px-2 py-3 text-center">
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={(input) => {
                    if (input) input.indeterminate = someSelected;
                  }}
                  onChange={() => (allSelected ? onDeselectAll() : onSelectAll())}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
                  title="Select / Deselect all visible rows"
                />
              </th>

              {/* Transaction Date */}
              <th
                className="px-3 py-3 cursor-pointer hover:bg-slate-200/60 transition-colors whitespace-nowrap group"
                onClick={() => handleSort('date')}
              >
                <div className="flex items-center gap-1">
                  <span>Txn Date</span>
                  {renderSortIcon('date')}
                </div>
              </th>

              {/* Value Date */}
              <th className="px-3 py-3 whitespace-nowrap">Value Date</th>

              {/* Description */}
              <th
                className="px-3 py-3 cursor-pointer hover:bg-slate-200/60 transition-colors group"
                onClick={() => handleSort('description')}
              >
                <div className="flex items-center gap-1">
                  <span>Description</span>
                  {renderSortIcon('description')}
                </div>
              </th>

              {/* Reference */}
              <th
                className="px-3 py-3 cursor-pointer hover:bg-slate-200/60 transition-colors whitespace-nowrap group"
                onClick={() => handleSort('reference')}
              >
                <div className="flex items-center gap-1">
                  <span>Reference</span>
                  {renderSortIcon('reference')}
                </div>
              </th>

              {/* Deposit */}
              <th
                className="px-3 py-3 text-right cursor-pointer hover:bg-slate-200/60 transition-colors whitespace-nowrap group"
                onClick={() => handleSort('deposit')}
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Deposit (+)</span>
                  {renderSortIcon('deposit')}
                </div>
              </th>

              {/* Withdrawal */}
              <th
                className="px-3 py-3 text-right cursor-pointer hover:bg-slate-200/60 transition-colors whitespace-nowrap group"
                onClick={() => handleSort('withdrawal')}
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Withdrawal (-)</span>
                  {renderSortIcon('withdrawal')}
                </div>
              </th>

              {/* Matched Document */}
              <th className="px-3 py-3 whitespace-nowrap">Matched Document</th>

              {/* Match Status */}
              <th
                className="px-3 py-3 text-center cursor-pointer hover:bg-slate-200/60 transition-colors whitespace-nowrap group"
                onClick={() => handleSort('status')}
              >
                <div className="flex items-center justify-center gap-1">
                  <span>Match Status</span>
                  {renderSortIcon('status')}
                </div>
              </th>

              {/* Confidence */}
              <th
                className="px-3 py-3 text-center cursor-pointer hover:bg-slate-200/60 transition-colors whitespace-nowrap group"
                onClick={() => handleSort('confidence')}
              >
                <div className="flex items-center justify-center gap-1">
                  <span>Confidence</span>
                  {renderSortIcon('confidence')}
                </div>
              </th>

              {/* Actions */}
              <th className="px-3 py-3 text-right whitespace-nowrap">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {sortedTransactions.map((transaction) => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                isExpanded={expandedIds.includes(transaction.id)}
                isSelected={selectedIds.includes(transaction.id)}
                onToggleExpand={onToggleExpand}
                onToggleSelect={onToggleSelect}
                onViewSourceDoc={onViewSourceDoc}
                onViewMatchDetails={onViewMatchDetails}
                onOverrideMatch={onOverrideMatch}
                onApproveMatch={onApproveMatch}
                onMarkException={onMarkException}
                onSearchDocuments={onSearchDocuments}
                onSelectMatchedTransaction={onSelectMatchedTransaction}
                onSelectInvoiceLineItem={onSelectInvoiceLineItem}
                isLinkedHighlighted={highlightedTransactionId === transaction.id}
                highlightedLineItemId={highlightedTransactionId === transaction.id ? highlightedLineItemId : undefined}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
