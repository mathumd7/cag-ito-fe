import React from 'react';
import { Layers, CheckCircle2, FileText } from 'lucide-react';
import { BankTransaction } from '../types/reconciliation.types';
import { formatCurrency } from '../utils/reconciliationUtils';

interface OneToManyMatchTreeProps {
  transaction: BankTransaction;
}

export const OneToManyMatchTree: React.FC<OneToManyMatchTreeProps> = ({ transaction }) => {
  const invoices = transaction.matchedInvoices || [];
  const totalAllocated = invoices.reduce((sum: number, item: any) => sum + (item.amount || 0), 0);
  const variance = Math.abs(transaction.amount - totalAllocated);

  return (
    <div className="bg-slate-50 rounded-xl p-4 border border-blue-200/80 my-3">
      <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-md bg-blue-100 text-blue-700">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              One-to-Many Multi-Invoice Settlement Tree
            </h4>
            <p className="text-[11px] text-slate-500">
              1 consolidated bank remittance clears {invoices.length} separate invoice vouchers
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            100% Balanced
          </span>
        </div>
      </div>

      {/* Visual Tree Layout */}
      <div className="space-y-3 font-mono text-xs">
        {/* Root Node: Bank Transaction */}
        <div className="flex items-center gap-3 p-2.5 rounded-lg bg-white border border-slate-300 shadow-2xs">
          <div className="w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0" />
          <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <div>
              <span className="font-bold text-slate-900">BANK TRANSACTION</span>
              <span className="text-slate-500 font-sans ml-2 text-[11px]">({transaction.reference})</span>
            </div>
            <span className="font-bold text-slate-900 text-sm">
              {formatCurrency(transaction.amount, transaction.currency)}
            </span>
          </div>
        </div>

        {/* Tree Branch Lines and Child Nodes */}
        <div className="pl-4 sm:pl-6 space-y-2 border-l-2 border-dashed border-blue-400 ml-3">
          {invoices.map((inv: any) => {
            return (
              <div key={inv.id} className="relative flex items-center gap-3">
                {/* Connector Tee */}
                <div className="absolute -left-[18px] sm:-left-[26px] top-1/2 w-4 sm:w-6 h-0.5 bg-blue-400" />

                <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-white border border-emerald-200 hover:border-emerald-300 transition-colors shadow-2xs">
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-800">{inv.invoiceNumber}</span>
                      {inv.voucherNumber && (
                        <span className="text-[11px] text-slate-500 font-sans ml-2">
                          Voucher: {inv.voucherNumber}
                        </span>
                      )}
                      {inv.notes && (
                        <div className="text-[10.5px] text-slate-500 font-sans mt-0.5">
                          {inv.notes}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 self-end sm:self-center">
                    <span className="font-bold text-slate-900">
                      {formatCurrency(inv.amount, inv.currency)}
                    </span>
                    <span className="text-[10px] font-sans font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 flex items-center gap-0.5">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Matched
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Total & Variance Footer Summary */}
        <div className="mt-3 pt-2.5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-sans text-slate-600 font-medium">Total Invoices Matched:</span>
            <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              {formatCurrency(totalAllocated, transaction.currency)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-sans text-slate-600 font-medium">Variance / Difference:</span>
            <span
              className={`font-bold px-2 py-0.5 rounded border ${
                variance === 0
                  ? 'text-slate-800 bg-slate-100 border-slate-200'
                  : 'text-amber-800 bg-amber-50 border-amber-300'
              }`}
            >
              {formatCurrency(variance, transaction.currency)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
