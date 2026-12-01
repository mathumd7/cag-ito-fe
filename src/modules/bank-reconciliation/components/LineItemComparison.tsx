import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Split } from 'lucide-react';
import { LineItemRecord } from '../types/reconciliation.types';
import { formatCurrency } from '../utils/reconciliationUtils';

interface LineItemComparisonProps {
  lineItems: LineItemRecord[];
  currency?: string;
  highlightedLineItemId?: string;
  highlightedTransactionId?: string;
  onSelectTransaction?: (lineItemId: string) => void;
}

export const LineItemComparison: React.FC<LineItemComparisonProps> = ({
  lineItems,
  currency = 'SGD',
  highlightedLineItemId,
  highlightedTransactionId,
  onSelectTransaction,
}) => {
  if (!lineItems || lineItems.length === 0) {
    return (
      <div className="text-center py-6 bg-slate-50 rounded-lg border border-slate-200">
        <p className="text-xs text-slate-500 italic">No line items extracted for this transaction.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
          <Split className="w-3.5 h-3.5 text-brand-600" />
          Line Item Reconciliation ({lineItems.length} records)
        </h4>
        <span className="text-[11px] text-slate-500 font-medium">
          2-sided voucher verification
        </span>
      </div>

      <div className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-2xs">
        {/* Table Header */}
        <div className="grid grid-cols-12 bg-slate-50 px-3 py-2 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
          <div className="col-span-5 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span>Bank / Payment Transaction</span>
          </div>
          <div className="col-span-2 text-center">Reconciliation</div>
          <div className="col-span-5 flex items-center justify-end gap-1.5">
            <span>Invoice / Payment Document</span>
            <span className="w-2 h-2 rounded-full bg-amber-500" />
          </div>
        </div>

        {/* Line Items List */}
        <div className="divide-y divide-slate-100">
          {lineItems.map((item) => {
            const isMatched = item.status === 'MATCHED' && Boolean(item.matchedTransactionId);
            const isPartial = item.status === 'PARTIAL';
            const isUnmatched = !isMatched && !isPartial;
            const itemId = item.id;

            return (
              <div
                key={item.id}
                id={itemId ? `invoice-line-item-${itemId}` : undefined}
                role={isMatched && itemId && onSelectTransaction ? 'button' : undefined}
                tabIndex={isMatched && itemId && onSelectTransaction ? 0 : undefined}
                onClick={() => {
                  if (isMatched && itemId) onSelectTransaction?.(itemId);
                }}
                onKeyDown={(event) => {
                  if ((event.key === 'Enter' || event.key === ' ') && isMatched && itemId) {
                    event.preventDefault();
                    onSelectTransaction?.(itemId);
                  }
                }}
                className={`grid grid-cols-12 items-center px-3 py-2.5 transition-colors text-xs border-l-4 ${
                  isMatched
                    ? 'bg-emerald-50/40 border-l-emerald-500 hover:bg-emerald-50 cursor-pointer'
                    : isUnmatched
                      ? 'bg-rose-50/40 border-l-rose-400'
                      : 'bg-amber-50/30 border-l-amber-400'
                } ${highlightedLineItemId === itemId || (highlightedTransactionId && item.matchedTransactionId === highlightedTransactionId) ? 'ring-2 ring-blue-500 ring-inset bg-blue-100/80' : ''}`}
              >
                {/* Left Side: Bank Record */}
                <div className="col-span-5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">
                      Voucher {item.voucherNumber}
                    </span>
                    {item.projectNumber && (
                      <span className="text-[10px] text-slate-500 bg-slate-100 px-1 rounded">
                        {item.projectNumber}
                      </span>
                    )}
                  </div>
                  {item.description && (
                    <div className="text-[11px] text-slate-500 truncate max-w-[220px]">
                      {item.description}
                    </div>
                  )}
                  <div className="font-mono font-semibold text-slate-800 text-xs mt-0.5">
                    Bank Amount: {formatCurrency(item.bankAmount, item.currency || currency)}
                  </div>
                </div>

                {/* Center: Visual Status Connector */}
                <div className="col-span-2 flex flex-col items-center justify-center">
                  {isMatched && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      MATCHED
                    </span>
                  )}
                  {isPartial && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                      <AlertTriangle className="w-3 h-3 text-amber-600" />
                      PARTIAL
                    </span>
                  )}
                  {isUnmatched && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                      <XCircle className="w-3 h-3 text-rose-600" />
                      UNMATCHED
                    </span>
                  )}
                  {isMatched && item.matchedTransactionId && (
                    <span className="mt-1 text-[9px] text-emerald-700">
                      ↔ Bank transaction linked
                    </span>
                  )}
                </div>

                {/* Right Side: Document Record */}
                <div className="col-span-5 text-right">
                  {item.documentAmount !== undefined ? (
                    <div>
                      <div className="font-mono font-semibold text-slate-800 text-xs">
                        Doc Amount: {formatCurrency(item.documentAmount, item.currency || currency)}
                      </div>
                      {item.supplierVoucherNumber && (
                        <div className="text-[11px] text-slate-500 font-mono">
                          Ref: {item.supplierVoucherNumber}
                        </div>
                      )}
                      <div className="text-[10.5px] text-slate-400">
                        Date: {item.voucherDate}
                      </div>
                    </div>
                  ) : (
                    <div className="text-right">
                      <span className="text-rose-600 font-medium italic text-xs">
                        Document Record Not Found
                      </span>
                      <div className="text-[10px] text-slate-400">
                        Missing supplier voucher
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
