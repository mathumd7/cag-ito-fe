import React from 'react';
import { CheckCircle2, Search, ShieldAlert } from 'lucide-react';
import { ReconciliationException } from '../types/reconciliation.types';
import { formatCurrency } from '../utils/reconciliationUtils';
import { Button } from '../../../components/common/Button';

interface ExceptionQueueViewProps {
  exceptions: ReconciliationException[];
  onResolveException: (exception: ReconciliationException) => void;
  onSearchDoc: (ref: string) => void;
}

export const ExceptionQueueView: React.FC<ExceptionQueueViewProps> = ({
  exceptions,
  onResolveException,
  onSearchDoc,
}) => {
  const getSeverityBadge = (severity?: string) => {
    switch (severity) {
      case 'High':
        return (
          <span className="text-[10.5px] font-bold uppercase px-2 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-300">
            High Severity
          </span>
        );
      case 'Medium':
        return (
          <span className="text-[10.5px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300">
            Medium Severity
          </span>
        );
      case 'Low':
      default:
        return (
          <span className="text-[10.5px] font-bold uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
            Low Severity
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 border border-rose-100">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              Reconciliation Exceptions Queue ({exceptions.length} Active Items)
            </h3>
            <p className="text-xs text-slate-500">
              Transactions requiring accountant intervention, manual cross-referencing, or ledger adjustment.
            </p>
          </div>
        </div>

        <span className="text-xs font-mono font-semibold text-rose-700 bg-rose-50 px-3 py-1 rounded-lg border border-rose-200 self-start sm:self-center">
          Total Discrepancy Volume: SGD 72,621.44
        </span>
      </div>

      {/* Exception Cards List */}
      <div className="space-y-3">
        {exceptions.map((exc) => {
          return (
            <div
              key={exc.id}
              className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs hover:border-slate-300 transition-all space-y-3"
            >
              {/* Top Row: Exception Type & Severity */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                    {exc.id}
                  </span>
                  <span className="text-xs font-bold text-slate-900">{exc.type}</span>
                  {getSeverityBadge(exc.severity)}
                </div>

                <div className="text-[11px] text-slate-400 font-mono">
                  Detected: {exc.detectedAt}
                </div>
              </div>

              {/* Transaction & Discrepancy Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
                {/* Transaction Info */}
                <div className="md:col-span-4 space-y-1">
                  <span className="text-[10.5px] uppercase font-bold text-slate-400 tracking-wider block">
                    Bank Transaction
                  </span>
                  <div className="font-semibold text-slate-900">{exc.transactionDescription}</div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    Ref: <strong className="text-brand-700 font-semibold">{exc.transactionRef}</strong> • {exc.transactionDate}
                  </div>
                </div>

                {/* Amount Values */}
                <div className="md:col-span-3 space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-200/80 font-mono">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-500 font-sans">Actual:</span>
                    <span className="font-bold text-slate-900">
                      {formatCurrency(exc.actualAmount, exc.currency)}
                    </span>
                  </div>
                  {exc.expectedAmount !== undefined && (
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-500 font-sans">Expected:</span>
                      <span className="font-semibold text-slate-700">
                        {formatCurrency(exc.expectedAmount, exc.currency)}
                      </span>
                    </div>
                  )}
                  {exc.difference !== undefined && (
                    <div className="flex justify-between text-[11px] pt-1 border-t border-slate-200">
                      <span className="text-rose-600 font-sans font-semibold">Variance:</span>
                      <span className="font-bold text-rose-700">
                        {formatCurrency(exc.difference, exc.currency)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Suggested Resolution & Action */}
                <div className="md:col-span-5 flex flex-col justify-between gap-2">
                  <div>
                    <span className="text-[10.5px] uppercase font-bold text-slate-400 tracking-wider block mb-0.5">
                      Suggested AI Resolution
                    </span>
                    <p className="text-[11.5px] text-slate-600 leading-relaxed">
                      {exc.suggestedResolution}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Search className="w-3.5 h-3.5" />}
                      onClick={() => onSearchDoc(exc.transactionRef)}
                      className="text-xs text-blue-700 bg-blue-50 border-blue-200"
                    >
                      Search Invoices
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                      onClick={() => onResolveException(exc)}
                      className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                    >
                      Resolve Exception
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
