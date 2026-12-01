import React from 'react';
import { Sparkles } from 'lucide-react';

interface ConfidenceIndicatorProps {
  score: number;
  showBar?: boolean;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export const ConfidenceIndicator: React.FC<ConfidenceIndicatorProps> = ({
  score,
  showBar = false,
  size = 'md',
  label,
}) => {
  if (score === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-mono font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
        -
      </span>
    );
  }

  const getColorTheme = (val: number) => {
    if (val >= 90) {
      return {
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        border: 'border-emerald-200',
        bar: 'bg-emerald-500',
        barTrack: 'bg-emerald-100',
      };
    }
    if (val >= 70) {
      return {
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        border: 'border-amber-200',
        bar: 'bg-amber-500',
        barTrack: 'bg-amber-100',
      };
    }
    return {
      bg: 'bg-rose-50',
      text: 'text-rose-700',
      border: 'border-rose-200',
      bar: 'bg-rose-500',
      barTrack: 'bg-rose-100',
    };
  };

  const theme = getColorTheme(score);

  if (showBar) {
    return (
      <div className="w-full space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-600 font-medium">{label || 'AI Confidence'}</span>
          <span className={`font-mono font-bold ${theme.text}`}>{score}%</span>
        </div>
        <div className={`w-full h-2 rounded-full overflow-hidden ${theme.barTrack}`}>
          <div
            className={`h-full rounded-full transition-all duration-500 ${theme.bar}`}
            style={{ width: `${Math.min(score, 100)}%` }}
          />
        </div>
      </div>
    );
  }

  const sizeClasses = {
    sm: 'text-[11px] px-1.5 py-0.5',
    md: 'text-xs px-2 py-0.5',
    lg: 'text-sm px-2.5 py-1',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 font-mono font-bold rounded border shadow-2xs ${theme.bg} ${theme.text} ${theme.border} ${sizeClasses[size]}`}
      title={`AI Match Confidence: ${score}%`}
    >
      <Sparkles className="w-3 h-3 opacity-80" />
      {score}%
    </span>
  );
};
