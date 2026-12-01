import React from 'react';
import { FileText, Building2 } from 'lucide-react';
import { PaymentAdvice } from '../types/paymentAdvice.types';
import { formatDate } from '../../../utils/formatters';

interface PaymentAdviceCardProps {
  paymentAdvice?: PaymentAdvice | null;
}

export const PaymentAdviceCard: React.FC<PaymentAdviceCardProps> = ({ paymentAdvice }) => {
  if (!paymentAdvice) {
    return (
      <div className="bg-white rounded-xl border border-dashed border-slate-300 p-6 flex flex-col items-center justify-center text-center h-full">
        <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-2">
          <FileText className="w-5 h-5" />
        </div>
        <h4 className="text-xs font-bold text-slate-700">No Payment Document Linked</h4>
        <p className="text-[11px] text-slate-400 mt-1 max-w-xs">
          No corresponding payment advice or voucher document was detected for this transaction.
        </p>
      </div>
    );
  }

  const docTypeLabel = paymentAdvice.documentType || 'Payment Advice';
  const isInvoice = docTypeLabel === 'Invoice' || docTypeLabel === 'Tax Invoice';

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              {docTypeLabel}
            </h3>
            <span className="text-[10px] font-semibold text-amber-800 bg-amber-100/70 px-1.5 py-0.2 rounded inline-block">
              Extracted from {docTypeLabel}
            </span>
          </div>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
          {isInvoice ? 'Invoice:' : 'Ref:'} {paymentAdvice.pvNumber || '—'}
        </span>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3 text-xs flex-1">
        <div>
          <span className="text-[10.5px] text-slate-500 uppercase font-semibold block">{isInvoice ? 'Vendor' : 'Company / Payee'}</span>
          <div className="font-bold text-slate-900 text-[12px] flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span>{paymentAdvice.company || 'Not extracted'}</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {isInvoice ? 'Bill to:' : 'To:'} <strong className="text-slate-700">{paymentAdvice.payeeTo || 'Not extracted'}</strong>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <div>
            <span className="text-[10.5px] text-slate-500 uppercase font-semibold block">{isInvoice ? 'Invoice Number' : 'P/V Number'}</span>
            <span className="font-mono font-bold text-slate-900 bg-slate-50 px-2 py-0.5 rounded border border-slate-200 inline-block">
              {paymentAdvice.pvNumber || '—'}
            </span>
          </div>
          <div>
            <span className="text-[10.5px] text-slate-500 uppercase font-semibold block">{isInvoice ? 'Invoice Date' : 'Cheque / Voucher Date'}</span>
            <span className="font-mono font-bold text-slate-900">{formatDate(paymentAdvice.chequeDate)}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className="text-[10.5px] text-slate-500 uppercase font-semibold block">{isInvoice ? 'Vendor Bank' : 'Settlement Bank'}</span>
            <span className="font-semibold text-slate-800">{paymentAdvice.bank || 'Not extracted'}</span>
          </div>
          <div>
            <span className="text-[10.5px] text-slate-500 uppercase font-semibold block">{isInvoice ? 'Vendor Account' : 'Bank Account No.'}</span>
            <span className="font-mono text-slate-700">{paymentAdvice.accountNumber || 'Not extracted'}</span>
          </div>
        </div>

        {/* Total & Allocation Summary */}
        <div className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-200/80 space-y-1 mt-2">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-semibold text-amber-900">{isInvoice ? 'Invoice Total:' : 'Total Settled Amount:'}</span>
            <span className="font-mono font-bold text-amber-950 text-sm">
              {paymentAdvice.currency || ''} {paymentAdvice.chequeAmount != null ? paymentAdvice.chequeAmount.toLocaleString(undefined, { minimumFractionDigits: 2 }) : 'Not extracted'}
            </span>
          </div>
          {paymentAdvice.allocatedTotal != null || paymentAdvice.unallocatedTotal != null ? (
            <div className="flex justify-between items-center text-[10.5px] text-amber-800/90 pt-1 border-t border-amber-200/60">
              <span>Allocated: {paymentAdvice.currency || ''} {paymentAdvice.allocatedTotal?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || 'Not available'}</span>
              <span>Unallocated: {paymentAdvice.currency || ''} {paymentAdvice.unallocatedTotal?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || 'Not available'}</span>
            </div>
          ) : (
            <div className="text-[10.5px] text-amber-800/90 pt-1 border-t border-amber-200/60">
              Payment allocation details were not extracted.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
