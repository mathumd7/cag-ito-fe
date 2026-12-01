import React from 'react';
import { Layers, CheckCircle2, AlertTriangle, XCircle, DollarSign, Wallet, ArrowUpRight } from 'lucide-react';
import { ReconciliationKPIs } from '../types/reconciliation.types';
import { formatCurrency } from '../utils/reconciliationUtils';

interface ReconciliationSummaryCardsProps {
  kpis: ReconciliationKPIs;
  activeTab?: string;
  onSelectStatusFilter?: (status: string) => void;
}

export const ReconciliationSummaryCards: React.FC<ReconciliationSummaryCardsProps> = ({
  kpis,
  onSelectStatusFilter,
}) => {
  return (
    <div className="space-y-4 mb-6">
      {/* 4 Transaction Count KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Transactions */}
        <div
          onClick={() => onSelectStatusFilter && onSelectStatusFilter('ALL')}
          className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Transactions
            </span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-100 transition-colors">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 tracking-tight">
            {kpis.totalTransactions}
          </div>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
            <span>Extracted from bank statement</span>
          </p>
        </div>

        {/* Matched */}
        <div
          onClick={() => onSelectStatusFilter && onSelectStatusFilter('MATCHED')}
          className="bg-white rounded-xl p-4 border border-emerald-200/80 shadow-2xs hover:shadow-md hover:border-emerald-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">
              Matched
            </span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100 transition-colors">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">
              {kpis.matchedCount}
            </span>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
              {kpis.matchedPercentage}% of total
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Exact 1:1 and 1:Many AI matches
          </p>
        </div>

        {/* Partial Matches */}
        <div
          onClick={() => onSelectStatusFilter && onSelectStatusFilter('PARTIAL')}
          className="bg-white rounded-xl p-4 border border-amber-200/80 shadow-2xs hover:shadow-md hover:border-amber-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-amber-700 uppercase tracking-wider">
              Partial Matches
            </span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600 group-hover:bg-amber-100 transition-colors">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">
              {kpis.partialCount}
            </span>
            <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
              {kpis.partialPercentage}% of total
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Requires variance confirmation
          </p>
        </div>

        {/* Unmatched */}
        <div
          onClick={() => onSelectStatusFilter && onSelectStatusFilter('UNMATCHED')}
          className="bg-white rounded-xl p-4 border border-rose-200/80 shadow-2xs hover:shadow-md hover:border-rose-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-rose-700 uppercase tracking-wider">
              Unmatched
            </span>
            <div className="p-2 rounded-lg bg-rose-50 text-rose-600 group-hover:bg-rose-100 transition-colors">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">
              {kpis.unmatchedCount}
            </span>
            <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded">
              {kpis.unmatchedPercentage}% of total
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            No matching invoice found in batch
          </p>
        </div>
      </div>

      {/* 3 Financial Volume Amount Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Bank Amount */}
        <div className="bg-slate-900 text-white rounded-xl p-4 border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider block mb-1">
              Total Bank Amount
            </span>
            <div className="text-xl font-bold font-mono tracking-tight text-white">
              {formatCurrency(kpis.totalBankAmount, 'SGD')}
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">
              Active statement clearing volume
            </span>
          </div>
          <div className="p-3 rounded-xl bg-slate-800 text-slate-300">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        {/* Matched Amount */}
        <div className="bg-gradient-to-br from-emerald-950 to-slate-900 text-white rounded-xl p-4 border border-emerald-800/50 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-emerald-400 uppercase tracking-wider block mb-1 flex items-center gap-1">
              Matched Amount <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
            <div className="text-xl font-bold font-mono tracking-tight text-emerald-300">
              {formatCurrency(kpis.matchedAmount, 'SGD')}
            </div>
            <span className="text-[11px] text-emerald-400/80 mt-1 block">
              87.5% reconciled value
            </span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-900/60 text-emerald-300">
            <Wallet className="w-5 h-5" />
          </div>
        </div>

        {/* Unreconciled Amount */}
        <div className="bg-gradient-to-br from-amber-950 to-slate-900 text-white rounded-xl p-4 border border-amber-800/50 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-amber-400 uppercase tracking-wider block mb-1">
              Unreconciled Amount
            </span>
            <div className="text-xl font-bold font-mono tracking-tight text-amber-300">
              {formatCurrency(kpis.unreconciledAmount, 'SGD')}
            </div>
            <span className="text-[11px] text-amber-400/80 mt-1 block">
              Pending review & manual offset
            </span>
          </div>
          <div className="p-3 rounded-xl bg-amber-900/60 text-amber-300">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>
    </div>
  );
};
