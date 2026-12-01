import React from 'react';
import { LineItemReconciliation } from '../../types';
import { CheckCircle2, XCircle } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

interface LineItemReconciliationTableProps {
  items: LineItemReconciliation[];
  currency?: string;
}

export const LineItemReconciliationTable: React.FC<LineItemReconciliationTableProps> = ({
  items,
  currency = 'SGD',
}) => {
  if (items.length === 0) {
    return (
      <div className="py-6 text-center text-xs text-slate-400 bg-slate-50 rounded-lg border border-dashed border-slate-200">
        No itemized line-item delivery records attached to this reconciliation.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-slate-200 rounded-lg">
      <table className="w-full text-left text-xs border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 font-semibold">
            <th className="py-2.5 px-3">Invoice Line Item</th>
            <th className="py-2.5 px-3 text-right">Expected Qty</th>
            <th className="py-2.5 px-3 text-right">Expected Amount</th>
            <th className="py-2.5 px-3 text-center">Reconciliation Match</th>
            <th className="py-2.5 px-3">Notes</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {items.map((item, idx) => (
            <tr key={item.invoiceItemId || idx} className="hover:bg-slate-50/50">
              <td className="p-3 font-medium text-slate-900">{item.description}</td>
              <td className="p-3 text-right font-mono text-slate-700">
                {item.expectedQuantity} {item.expectedUnit}
              </td>
              <td className="p-3 text-right font-mono font-semibold text-slate-800">
                {formatCurrency(item.expectedAmount, currency)}
              </td>
              <td className="p-3 text-center">
                {item.matched ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Matched
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                    <XCircle className="w-3.5 h-3.5 text-rose-600" /> Mismatch
                  </span>
                )}
              </td>
              <td className="p-3 text-slate-500 text-[11px]">{item.notes || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
