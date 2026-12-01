import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, ShieldCheck, Edit3 } from 'lucide-react';
import { MatchStatus } from '../types/reconciliation.types';

interface MatchStatusBadgeProps {
  status: MatchStatus | 'APPROVED' | 'OVERRIDDEN' | 'REJECTED' | string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const MatchStatusBadge: React.FC<MatchStatusBadgeProps> = ({
  status,
  size = 'md',
  showIcon = true,
}) => {
  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4',
  };

  switch (status) {
    case 'MATCHED':
      return (
        <span
          className={`inline-flex items-center font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 ${sizeClasses[size]}`}
          title="Fully matched record"
        >
          {showIcon && <CheckCircle2 className={`${iconSizes[size]} text-emerald-600 shrink-0`} />}
          <span>Matched</span>
        </span>
      );

    case 'APPROVED':
      return (
        <span
          className={`inline-flex items-center font-medium rounded-full bg-teal-50 text-teal-800 border border-teal-300 ${sizeClasses[size]}`}
          title="Reconciliation approved by auditor"
        >
          {showIcon && <ShieldCheck className={`${iconSizes[size]} text-teal-600 shrink-0`} />}
          <span>Approved</span>
        </span>
      );

    case 'PARTIAL':
      return (
        <span
          className={`inline-flex items-center font-medium rounded-full bg-amber-50 text-amber-800 border border-amber-300 ${sizeClasses[size]}`}
          title="Partial match with amount or reference discrepancy"
        >
          {showIcon && <AlertTriangle className={`${iconSizes[size]} text-amber-600 shrink-0`} />}
          <span>Partial</span>
        </span>
      );

    case 'OVERRIDDEN':
      return (
        <span
          className={`inline-flex items-center font-medium rounded-full bg-purple-50 text-purple-700 border border-purple-200 ${sizeClasses[size]}`}
          title="Manually adjusted or overridden"
        >
          {showIcon && <Edit3 className={`${iconSizes[size]} text-purple-600 shrink-0`} />}
          <span>Overridden</span>
        </span>
      );

    case 'UNMATCHED':
    default:
      return (
        <span
          className={`inline-flex items-center font-medium rounded-full bg-rose-50 text-rose-700 border border-rose-200/90 ${sizeClasses[size]}`}
          title="Unmatched transaction"
        >
          {showIcon && <XCircle className={`${iconSizes[size]} text-rose-600 shrink-0`} />}
          <span>Unmatched</span>
        </span>
      );
  }
};
