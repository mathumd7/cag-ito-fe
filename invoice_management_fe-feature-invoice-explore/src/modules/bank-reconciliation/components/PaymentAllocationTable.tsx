import React from 'react';
import { PaymentAllocationSummary, VoucherRecord } from '../types/paymentAdvice.types';
import { Receipt, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { formatDate } from '../../../utils/formatters';

interface PaymentAllocationTableProps {
  summary?: PaymentAllocationSummary;
  vouchers: VoucherRecord[];
  currency?: string;
  className?: string;
}

export const PaymentAllocationTable: React.FC<PaymentAllocationTableProps> = ({
  summary,
  vouchers,
  currency = 'SGD',
  className = '',
}) => {
  const formatCurrency = (val?: number) => {
    if (val === undefined || val === null) return '-';
    return `${currency} ${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const getStatusBadge = (status: VoucherRecord['allocationStatus']) => {
    switch (status) {
      case 'ALLOCATED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Allocated
          </span>
        );
      case 'PARTIALLY_ALLOCATED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3 h-3 text-amber-600" />
            Partial
          </span>
        );
      case 'UNALLOCATED':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
            <AlertTriangle className="w-3 h-3 text-slate-500" />
            Unallocated
          </span>
        );
    }
  };

  return (
    <div className={`bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden ${className}`}>
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-indigo-50 text-indigo-700 rounded-lg border border-indigo-100">
            <Receipt className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Payment Allocation / Voucher Records</h3>
            <p className="text-xs text-slate-500">
              Voucher level breakdown extracted directly from source Payment Advice
            </p>
          </div>
        </div>

        {/* Source Tag */}
        <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full">
          Extracted from Payment Advice
        </span>
      </div>

      {/* Summary Totals Bar */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-b border-slate-200 bg-slate-50/30">
          <div className="px-5 py-3">
            <span className="text-xs text-slate-500 font-medium">Payment Advice Total</span>
            <div className="text-base font-bold text-slate-900 mt-0.5">
              {formatCurrency(summary.totalAmount)}
            </div>
          </div>
          <div className="px-5 py-3">
            <span className="text-xs text-slate-500 font-medium">Allocated Total</span>
            <div className="text-base font-bold text-emerald-700 mt-0.5">
              {formatCurrency(summary.allocatedTotal)}
            </div>
          </div>
          <div className="px-5 py-3">
            <span className="text-xs text-slate-500 font-medium">Unallocated Total</span>
            <div className="text-base font-bold text-slate-700 mt-0.5">
              {formatCurrency(summary.unallocatedTotal)}
            </div>
          </div>
        </div>
      )}

      {/* Vouchers Table */}
      {vouchers.length === 0 ? (
        <div className="py-12 text-center text-slate-400">
          <Receipt className="w-8 h-8 mx-auto mb-2 text-slate-300" />
          <p className="text-sm font-medium text-slate-600">No voucher records extracted</p>
          <p className="text-xs text-slate-400 mt-1">
            Voucher records will appear here once the payment advice is processed
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-2.5 px-4">Voucher No.</th>
                <th className="py-2.5 px-4">Supplier Voucher Date</th>
                <th className="py-2.5 px-4">Supplier Voucher No.</th>
                <th className="py-2.5 px-4">Project No.</th>
                <th className="py-2.5 px-4 text-center">Currency</th>
                <th className="py-2.5 px-4 text-right">Voucher Amount</th>
                <th className="py-2.5 px-4 text-right">Paid SGD</th>
                <th className="py-2.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vouchers.map((voucher, idx) => (
                <tr key={voucher.voucherNo || idx} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-slate-900">
                    {voucher.voucherNo || '-'}
                  </td>
                  <td className="py-3 px-4 text-slate-700">
                    {formatDate(voucher.supplierVoucherDate)}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-800">
                    {voucher.supplierVoucherNo || '-'}
                  </td>
                  <td className="py-3 px-4 text-slate-800 font-medium">
                    {voucher.projectNo || '-'}
                  </td>
                  <td className="py-3 px-4 text-center font-mono text-slate-600">
                    {voucher.supplierCurrency || currency}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-medium text-slate-900">
                    {voucher.voucherAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                    {voucher.paidAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-4 text-center">
                    {getStatusBadge(voucher.allocationStatus)}
                  </td>
                </tr>
              ))}
            </tbody>
            {summary && (
              <tfoot className="bg-slate-50/70 border-t-2 border-slate-200 font-bold text-slate-900">
                <tr>
                  <td colSpan={5} className="py-3 px-4 text-right">Total Allocated:</td>
                  <td className="py-3 px-4 text-right font-mono">
                    {summary.allocatedTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-emerald-700">
                    {summary.allocatedTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}
    </div>
  );
};
