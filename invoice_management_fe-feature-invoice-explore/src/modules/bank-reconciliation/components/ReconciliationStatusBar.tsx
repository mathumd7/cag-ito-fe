import React from 'react';
import { ReconciliationKPIs } from '../types/reconciliation.types';

interface ReconciliationStatusBarProps {
  kpis: ReconciliationKPIs;
}

export const ReconciliationStatusBar: React.FC<ReconciliationStatusBarProps> = ({ kpis }) => {
  return (
    <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-2xs mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">
            Reconciliation Progress & Health
          </h3>
          <p className="text-xs text-slate-500">
            Automated match distribution across current statement batch
          </p>
        </div>

        {/* Quick Percentages */}
        <div className="flex items-center gap-4 text-xs font-mono font-semibold">
          <span className="text-emerald-700 flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
            Matched: {kpis.matchedPercentage}%
          </span>
          <span className="text-amber-700 flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
            Partial: {kpis.partialPercentage}%
          </span>
          <span className="text-rose-700 flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
            Unmatched: {kpis.unmatchedPercentage}%
          </span>
        </div>
      </div>

      {/* Horizontal Segmented Progress Bar */}
      <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden flex shadow-inner">
        <div
          className="h-full bg-emerald-500 transition-all duration-700 hover:opacity-90 relative group"
          style={{ width: `${kpis.matchedPercentage}%` }}
          title={`Matched: ${kpis.matchedPercentage}% (${kpis.matchedCount} items)`}
        />
        <div
          className="h-full bg-amber-500 transition-all duration-700 hover:opacity-90 relative group"
          style={{ width: `${kpis.partialPercentage}%` }}
          title={`Partial: ${kpis.partialPercentage}% (${kpis.partialCount} items)`}
        />
        <div
          className="h-full bg-rose-500 transition-all duration-700 hover:opacity-90 relative group"
          style={{ width: `${kpis.unmatchedPercentage}%` }}
          title={`Unmatched: ${kpis.unmatchedPercentage}% (${kpis.unmatchedCount} items)`}
        />
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-600">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-medium text-slate-700">Green</span>
            <span className="text-slate-400">= Matched</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span className="font-medium text-slate-700">Amber</span>
            <span className="text-slate-400">= Partial</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            <span className="font-medium text-slate-700">Red</span>
            <span className="text-slate-400">= Unmatched</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-slate-400" />
            <span className="font-medium text-slate-700">Gray</span>
            <span className="text-slate-400">= Not Reviewed</span>
          </div>
        </div>

        <div className="text-slate-500 font-medium">
          Target Reconciliation Threshold: <span className="font-bold text-slate-700 font-mono">95.0%</span>
        </div>
      </div>
    </div>
  );
};
