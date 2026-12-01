import React, { useState } from 'react';
import { ValidationResult } from '../../types';
import { CheckCircle2, AlertTriangle, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../../utils/cn';

interface ValidationResultsListProps {
  results: ValidationResult[];
  className?: string;
}

export const ValidationResultsList: React.FC<ValidationResultsListProps> = ({
  results,
  className,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getStatusIcon = (status: ValidationResult['status']) => {
    switch (status) {
      case 'Pass':
        return <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />;
      case 'Warning':
        return <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />;
      case 'Fail':
        return <XCircle className="w-4 h-4 text-rose-500 shrink-0" />;
    }
  };

  const getStatusClass = (status: ValidationResult['status']) => {
    switch (status) {
      case 'Pass':
        return 'bg-emerald-50/50 border-emerald-100/80 text-emerald-900';
      case 'Warning':
        return 'bg-amber-50/50 border-amber-100/80 text-amber-900';
      case 'Fail':
        return 'bg-rose-50/50 border-rose-100/80 text-rose-900';
    }
  };

  if (results.length === 0) {
    return (
      <div className="text-center py-6 text-xs text-slate-400">
        No validation results available yet.
      </div>
    );
  }

  return (
    <div className={cn('space-y-2', className)}>
      {results.map((res) => {
        const isExpanded = expandedId === res.id;
        return (
          <div
            key={res.id}
            className={cn(
              'border rounded-lg p-2.5 text-xs transition-colors cursor-pointer',
              getStatusClass(res.status)
            )}
            onClick={() => toggleExpand(res.id)}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {getStatusIcon(res.status)}
                <span className="font-semibold truncate">{res.message}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/80 border border-current/20">
                  {res.category}
                </span>
                {res.details && (
                  <span className="text-slate-400">
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </span>
                )}
              </div>
            </div>

            {/* Expandable Details */}
            {isExpanded && res.details && (
              <div className="mt-2 pt-2 border-t border-current/10 text-[11px] opacity-90 pl-6 leading-relaxed">
                {res.details}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
