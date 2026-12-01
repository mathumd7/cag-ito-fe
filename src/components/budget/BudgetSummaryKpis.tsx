import React from 'react';
import { Card } from '../common/Card';
import { BudgetOverviewKPIs } from '../../types/budget.types';
import { formatCurrency } from '../../utils/formatters';
import {
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
} from 'lucide-react';

interface BudgetSummaryKpisProps {
  kpis: BudgetOverviewKPIs;
}

export const BudgetSummaryKpis: React.FC<BudgetSummaryKpisProps> = ({ kpis }) => {
  const isNetOverSpend = kpis.variance < 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* 1. YTD Plan & Total Allocated */}
      <Card className="p-4 border-l-4 border-l-brand-600 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            YTD Planned Budget
          </span>
          <div className="p-2 bg-brand-50 text-brand-600 rounded-lg">
            <DollarSign className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-bold font-mono text-slate-900">
            {formatCurrency(kpis.ytdPlan, 'SGD')}
          </span>
        </div>
        <div className="mt-2 text-xs text-slate-500 flex items-center justify-between">
          <span>Allocated: {formatCurrency(kpis.totalAllocated, 'SGD')}</span>
          <span className="font-medium text-brand-700 bg-brand-50 px-2 py-0.5 rounded">
            Plan YTD 75%
          </span>
        </div>
      </Card>

      {/* 2. YTD Actual Invoiced */}
      <Card className="p-4 border-l-4 border-l-blue-600 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            YTD Actual Spend (Invoiced)
          </span>
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-bold font-mono text-slate-900">
            {formatCurrency(kpis.ytdActual, 'SGD')}
          </span>
        </div>
        <div className="mt-2 text-xs text-slate-500 flex items-center justify-between">
          <span>Matched to invoices</span>
          <span className="font-medium text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
            Live Posted
          </span>
        </div>
      </Card>

      {/* 3. Variance (Plan - Actual) */}
      <Card
        className={`p-4 border-l-4 ${
          isNetOverSpend ? 'border-l-rose-500' : 'border-l-emerald-500'
        } hover:shadow-md transition-shadow`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Variance (Plan − Actual)
          </span>
          <div
            className={`p-2 rounded-lg ${
              isNetOverSpend ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
            }`}
          >
            {isNetOverSpend ? (
              <ArrowDownRight className="w-4 h-4" />
            ) : (
              <ArrowUpRight className="w-4 h-4" />
            )}
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span
            className={`text-2xl font-bold font-mono ${
              isNetOverSpend ? 'text-rose-600' : 'text-emerald-700'
            }`}
          >
            {formatCurrency(Math.abs(kpis.variance), 'SGD')}
          </span>
          <span
            className={`text-xs font-semibold px-1.5 py-0.5 rounded ${
              isNetOverSpend
                ? 'bg-rose-100 text-rose-700'
                : 'bg-emerald-100 text-emerald-700'
            }`}
          >
            {isNetOverSpend ? 'Over Spend' : 'Under Spend'}
          </span>
        </div>
        <div className="mt-2 text-xs text-slate-500">
          {isNetOverSpend
            ? 'Exceeding planned forecast'
            : 'Favorable budget balance remaining'}
        </div>
      </Card>

      {/* 4. % Utilisation */}
      <Card className="p-4 border-l-4 border-l-purple-600 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            % Budget Utilisation
          </span>
          <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
            <PieChart className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-2xl font-bold font-mono text-slate-900">
            {kpis.utilizationRate.toFixed(1)}%
          </span>
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded-full ${
              kpis.utilizationRate > 100
                ? 'bg-rose-100 text-rose-700'
                : kpis.utilizationRate >= 90
                ? 'bg-amber-100 text-amber-800'
                : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {kpis.utilizationRate > 100
              ? 'RED (>100%)'
              : kpis.utilizationRate >= 90
              ? 'AMBER (90-100%)'
              : 'GREEN (<90%)'}
          </span>
        </div>

        {/* Mini Progress Bar */}
        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-3">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              kpis.utilizationRate > 100
                ? 'bg-rose-500'
                : kpis.utilizationRate >= 90
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
            style={{ width: `${Math.min(kpis.utilizationRate, 100)}%` }}
          />
        </div>
      </Card>
    </div>
  );
};
