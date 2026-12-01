import React from 'react';
import { cn } from '../../utils/cn';

export type EntityStatus =
  // Invoice statuses
  | 'Processing'
  | 'Pending Review'
  | 'Validated'
  | 'Rejected'
  | 'Failed'
  | 'Exception'
  // Reconciliation statuses
  | 'MATCHED'
  | 'PARTIAL MATCH'
  | 'MISMATCH'
  | 'UNMATCHED'
  | 'MANUAL REVIEW'
  // Email statuses
  | 'Received'
  | 'Processed'
  // General
  | 'Active'
  | 'Inactive'
  | 'Open'
  | 'Under Review'
  | 'Resolved'
  | 'Success'
  | 'Warning'
  | 'Error'
  | 'Critical'
  | 'High'
  | 'Medium'
  | 'Low';

interface StatusBadgeProps {
  status: EntityStatus | string;
  size?: 'sm' | 'md';
  showDot?: boolean;
  className?: string;
  label?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  showDot = true,
  className,
  label,
}) => {
  const getStyle = (st: string) => {
    switch (st) {
      // Success / Validated / Matched
      case 'Matched':
      case 'MATCHED':
      case 'Reconciled':
      case 'Validated':
      case 'Approved':
      case 'Processed':
      case 'Resolved':
      case 'Active':
      case 'Success':
        return {
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
          dot: 'bg-emerald-500',
        };

      // In Progress / Processing / Received
      case 'Processing':
        return {
          bg: 'bg-purple-50 text-purple-700 border-purple-200/80 animate-pulse',
          dot: 'bg-purple-500',
        };
      case 'Received':
        return {
          bg: 'bg-purple-50 text-purple-700 border-purple-200/80',
          dot: 'bg-purple-500',
        };

      // Warning / Pending / Possible Match / Review
      case 'Possible Match':
      case 'POSSIBLE MATCH':
      case 'Pending Review':
      case 'Under Review':
      case 'Open':
      case 'PARTIAL MATCH':
      case 'MANUAL REVIEW':
      case 'Medium':
      case 'Warning':
        return {
          bg: 'bg-amber-50 text-amber-700 border-amber-200/80',
          dot: 'bg-amber-500',
        };

      // Danger / Rejected / Failed / Mismatch / Exception / Critical
      case 'Exception':
      case 'Rejected':
      case 'Failed':
      case 'MISMATCH':
      case 'Critical':
      case 'High':
      case 'Error':
        return {
          bg: 'bg-rose-50 text-rose-700 border-rose-200/80',
          dot: 'bg-rose-500',
        };

      // Unmatched
      case 'Unmatched':
      case 'UNMATCHED':
      case 'Low':
        return {
          bg: 'bg-slate-100 text-slate-700 border-slate-300',
          dot: 'bg-slate-400',
        };

      // Default Neutral
      default:
        return {
          bg: 'bg-slate-100 text-slate-700 border-slate-200',
          dot: 'bg-slate-400',
        };
    }
  };

  const style = getStyle(status);

  const sizeClasses = {
    sm: 'text-[11px] px-2.5 py-1 gap-1.5 min-w-[96px] min-h-[26px] rounded-lg justify-center whitespace-nowrap',
    md: 'text-xs px-3 py-1.5 gap-1.5 min-w-[108px] min-h-[30px] rounded-lg justify-center whitespace-nowrap',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center font-semibold rounded-lg border tracking-tight shrink-0 select-none shadow-2xs',
        sizeClasses[size],
        style.bg,
        className
      )}
    >
      {showDot && (
        <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', style.dot)} />
      )}
      <span className="truncate">{label || status}</span>
    </span>
  );
};
