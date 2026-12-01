import React from 'react';
import { ReconciliationMatch } from '../../types';
import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { cn } from '../../utils/cn';

interface MatchScoreProps {
  score: number; // 0 to 100
  criteria?: ReconciliationMatch;
  size?: 'sm' | 'md' | 'lg';
  showBreakdown?: boolean;
  className?: string;
}

export const MatchScore: React.FC<MatchScoreProps> = ({
  score,
  criteria,
  size = 'md',
  showBreakdown = false,
  className,
}) => {
  const getScoreColor = (sc: number) => {
    if (sc >= 90) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (sc >= 70) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  const renderCriteriaIcon = (status?: 'Pass' | 'Partial' | 'Fail') => {
    switch (status) {
      case 'Pass':
        return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />;
      case 'Partial':
        return <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />;
      case 'Fail':
      default:
        return <XCircle className="w-3.5 h-3.5 text-rose-600" />;
    }
  };

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center gap-3">
        <div
          className={cn(
            'flex items-center justify-center font-bold rounded-xl border font-mono shrink-0',
            size === 'sm' && 'w-10 h-10 text-sm',
            size === 'md' && 'w-14 h-14 text-lg',
            size === 'lg' && 'w-20 h-20 text-2xl',
            getScoreColor(score)
          )}
        >
          {score}%
        </div>
        <div>
          <h4 className="text-xs font-bold text-slate-800">
            {score >= 90 ? 'High Confidence Match' : score >= 70 ? 'Partial Discrepancy' : 'Mismatch Detected'}
          </h4>
          <p className="text-[11px] text-slate-500">
            {score >= 90
              ? 'Meets 3-way automated settlement threshold'
              : 'Requires manual review of differences'}
          </p>
        </div>
      </div>

      {showBreakdown && criteria && (
        <div className="pt-2 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
          <div className="p-2 rounded bg-slate-50 border border-slate-200 flex items-center justify-between">
            <span className="text-slate-500">Reference:</span>
            <span className="flex items-center gap-1 font-semibold">{renderCriteriaIcon(criteria.referenceMatch)}</span>
          </div>
          <div className="p-2 rounded bg-slate-50 border border-slate-200 flex items-center justify-between">
            <span className="text-slate-500">Vendor:</span>
            <span className="flex items-center gap-1 font-semibold">{renderCriteriaIcon(criteria.vendorMatch)}</span>
          </div>
          <div className="p-2 rounded bg-slate-50 border border-slate-200 flex items-center justify-between">
            <span className="text-slate-500">Amount:</span>
            <span className="flex items-center gap-1 font-semibold">{renderCriteriaIcon(criteria.amountMatch)}</span>
          </div>
          <div className="p-2 rounded bg-slate-50 border border-slate-200 flex items-center justify-between">
            <span className="text-slate-500">Currency:</span>
            <span className="flex items-center gap-1 font-semibold">{renderCriteriaIcon(criteria.currencyMatch)}</span>
          </div>
          <div className="p-2 rounded bg-slate-50 border border-slate-200 flex items-center justify-between col-span-2 sm:col-span-1">
            <span className="text-slate-500">Date:</span>
            <span className="flex items-center gap-1 font-semibold">{renderCriteriaIcon(criteria.dateMatch)}</span>
          </div>
        </div>
      )}
    </div>
  );
};
