import { ProcessingHistory } from '../../types';
import { CheckCircle2, Clock, AlertTriangle, XCircle } from 'lucide-react';
import { cn } from '../../utils/cn';
import { formatDateTime } from '../../utils/formatters';

interface ProcessingTimelineProps {
  history: ProcessingHistory[];
  currentStatus?: string;
  className?: string;
}

export const ProcessingTimeline: React.FC<ProcessingTimelineProps> = ({
  history,
  className,
}) => {

  const getStepIcon = (item?: ProcessingHistory) => {
    if (!item) {
      return <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 bg-white shrink-0" />;
    }
    if (item.status === 'Success') {
      return <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />;
    }
    if (item.status === 'In Progress') {
      return <Clock className="w-4 h-4 text-amber-500 animate-spin shrink-0" />;
    }
    if (item.status === 'Warning') {
      return <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />;
    }
    return <XCircle className="w-4 h-4 text-rose-500 shrink-0" />;
  };

  return (
    <div className={cn('relative space-y-4', className)}>
      <div className="space-y-4">
        {history.map((hist, idx) => {
          const isLast = idx === history.length - 1;
          return (
            <div key={hist.id || idx} className="relative flex items-start gap-3 group">
              {/* Connector line */}
              {!isLast && (
                <div className="absolute left-2 top-4 bottom-[-16px] w-0.5 bg-slate-200" />
              )}

              {/* Icon */}
              <div className="relative z-10 pt-0.5">{getStepIcon(hist)}</div>

              {/* Text metadata */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h5 className="text-xs font-semibold text-slate-800 tracking-tight">
                    {hist.step}
                  </h5>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {formatDateTime(hist.timestamp)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  by <span className="font-medium text-slate-700">{hist.performedBy}</span>
                </p>
                {hist.notes && (
                  <p className="text-[11px] text-slate-600 bg-slate-50 p-1.5 rounded mt-1 border border-slate-100">
                    {hist.notes}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
