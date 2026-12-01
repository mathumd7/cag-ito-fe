import React from 'react';
import { cn } from '../../utils/cn';
import { formatConfidence } from '../../utils/formatters';

interface ConfidenceBadgeProps {
  confidence: number; // 0 to 1
  size?: 'sm' | 'md';
  showLabel?: boolean;
  className?: string;
}

export const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({
  confidence,
  size = 'md',
  showLabel = true,
  className,
}) => {
  const getLevel = (score: number) => {
    if (score >= 0.9) {
      return {
        label: 'High Confidence',
        bg: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
        dot: 'bg-emerald-500',
      };
    }
    if (score >= 0.75) {
      return {
        label: 'Medium Confidence',
        bg: 'bg-amber-50 text-amber-700 border-amber-200/90',
        dot: 'bg-amber-500',
      };
    }
    return {
      label: 'Low Confidence',
      bg: 'bg-rose-50 text-rose-700 border-rose-200/90',
      dot: 'bg-rose-500',
    };
  };

  const info = getLevel(confidence);

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-medium rounded-lg border tracking-tight shrink-0 select-none justify-center whitespace-nowrap shadow-2xs',
        size === 'sm'
          ? 'text-[11px] px-2.5 py-1 min-h-[26px]'
          : 'text-xs px-3 py-1.5 min-h-[30px]',
        info.bg,
        className
      )}
      title={`AI OCR Extraction Quality: ${formatConfidence(confidence)}`}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', info.dot)} />
      <span className="font-mono font-semibold">{formatConfidence(confidence)}</span>
      {showLabel && (
        <span className="opacity-80 font-normal pl-0.5">
          ({info.label.split(' ')[0]})
        </span>
      )}
    </span>
  );
};

export const FieldConfidence: React.FC<{ score?: number }> = ({ score }) => {
  if (score === undefined) return null;
  const percentage = Math.round(score * 100);
  const color = percentage >= 90 ? 'text-emerald-600 bg-emerald-50' : percentage >= 75 ? 'text-amber-600 bg-amber-50' : 'text-rose-600 bg-rose-50';

  return (
    <span
      className={cn('text-[10px] font-mono font-medium px-1.5 py-0.2 rounded border border-current/20', color)}
      title={`Extracted with ${percentage}% OCR confidence`}
    >
      {percentage}%
    </span>
  );
};
