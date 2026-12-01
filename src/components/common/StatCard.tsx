import React from 'react';
import { Card } from './Card';
import { cn } from '../../utils/cn';

interface StatCardProps {
  label: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral' | 'warning';
  icon?: React.ReactNode;
  iconBg?: string;
  subtext?: string;
  onClick?: () => void;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  change,
  changeType = 'neutral',
  icon,
  iconBg = 'bg-purple-50 text-purple-700',
  subtext,
  onClick,
  className,
}) => {
  const getChangeBadge = () => {
    if (!change) return null;
    const colors = {
      positive: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      negative: 'bg-rose-50 text-rose-700 border-rose-200',
      warning: 'bg-amber-50 text-amber-700 border-amber-200',
      neutral: 'bg-warm-100 text-slate-700 border-[#eee7db]',
    };
    return (
      <span
        className={cn(
          'text-[10px] font-semibold px-1.5 py-0.5 rounded border',
          colors[changeType]
        )}
      >
        {change}
      </span>
    );
  };

  return (
    <Card
      className={cn(
        'transition-all duration-150',
        onClick && 'cursor-pointer hover:border-purple-600 hover:shadow-md',
        className
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-500">
            {label}
          </p>
          <h3 className="text-2xl font-black text-[#1f0426] tracking-tight">
            {value}
          </h3>
        </div>
        {icon && (
          <div
            className={cn(
              'w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs',
              iconBg
            )}
          >
            {icon}
          </div>
        )}
      </div>

      {(change || subtext) && (
        <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
          {getChangeBadge()}
          {subtext && <span className="truncate">{subtext}</span>}
        </div>
      )}
    </Card>
  );
};
