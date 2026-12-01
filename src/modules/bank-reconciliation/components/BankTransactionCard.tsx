import React from 'react';
import { Landmark, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { BankTransaction } from '../types/bankTransaction.types';

interface BankTransactionCardProps {
  transaction: BankTransaction;
}

export const BankTransactionCard: React.FC<BankTransactionCardProps> = ({ transaction }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
            <Landmark className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              Bank Transaction
            </h3>
            <span className="text-[10px] font-semibold text-blue-700 bg-blue-100/70 px-1.5 py-0.2 rounded inline-block">
              Extracted from Bank Statement
            </span>
          </div>
        </div>
        <span className="text-[11px] font-mono font-bold text-slate-700">
          {transaction.bankName || 'Bank not extracted'}
        </span>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3 text-xs flex-1">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className="text-[10.5px] text-slate-500 uppercase font-semibold block">Transaction Date</span>
            <span className="font-mono font-bold text-slate-900">{transaction.transactionDate || '—'}</span>
          </div>
          <div>
            <span className="text-[10.5px] text-slate-500 uppercase font-semibold block">Value Date</span>
            <span className="font-mono font-bold text-slate-900">{transaction.valueDate || '—'}</span>
          </div>
        </div>

        <div>
          <span className="text-[10.5px] text-slate-500 uppercase font-semibold block">Description</span>
          <p className="font-medium text-slate-900 whitespace-pre-line bg-slate-50 p-2 rounded border border-slate-100 text-[11.5px]">
            {transaction.description || 'Not extracted'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <div>
            <span className="text-[10.5px] text-slate-500 uppercase font-semibold block">Reference / P-No</span>
            <span className="font-mono font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded border border-brand-200 inline-block text-xs">
              {transaction.reference || 'Not extracted'}
            </span>
          </div>
          <div>
            <span className="text-[10.5px] text-slate-500 uppercase font-semibold block">Account Number</span>
            <span className="font-mono text-slate-700">{transaction.bankAccount || 'Not extracted'}</span>
          </div>
        </div>

        {/* Deposit / Withdrawal Breakdown */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
          <div className="bg-emerald-50/70 p-2 rounded border border-emerald-200">
            <div className="flex items-center gap-1 text-emerald-800 text-[10px] font-bold uppercase">
              <ArrowDownLeft className="w-3 h-3 text-emerald-600" />
              <span>Deposit ({transaction.currency || '—'})</span>
            </div>
            <span className="font-mono font-bold text-emerald-950 text-sm mt-0.5 block">
              {transaction.deposit != null
                ? transaction.deposit.toLocaleString(undefined, { minimumFractionDigits: 2 })
                : transaction.type === 'DEPOSIT'
                ? transaction.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })
                : '—'}
            </span>
          </div>

          <div className="bg-slate-50 p-2 rounded border border-slate-200">
            <div className="flex items-center gap-1 text-slate-600 text-[10px] font-bold uppercase">
              <ArrowUpRight className="w-3 h-3 text-slate-400" />
              <span>Withdrawal ({transaction.currency || '—'})</span>
            </div>
            <span className="font-mono font-bold text-slate-700 text-sm mt-0.5 block">
              {transaction.withdrawal != null
                ? transaction.withdrawal.toLocaleString(undefined, { minimumFractionDigits: 2 })
                : transaction.type === 'WITHDRAWAL'
                ? transaction.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })
                : '—'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
