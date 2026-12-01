import React from 'react';
import { MatchFactor, MatchEvidence } from '../types/reconciliation.types';
import { Sparkles, CheckCircle, XCircle, HelpCircle } from 'lucide-react';

interface MatchExplanationProps {
  factors: MatchFactor[];
  explanation?: string;
  evidence?: MatchEvidence;
  confidenceScore?: number;
  className?: string;
}

export const MatchExplanation: React.FC<MatchExplanationProps> = ({
  factors,
  explanation,
  confidenceScore,
  className = '',
}) => {
  const getFactorStatus = (matched: boolean) => {
    if (matched) {
      return (
        <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-xs font-semibold">
          <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
          MATCH
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded text-xs font-semibold">
        <XCircle className="w-3.5 h-3.5 text-rose-600" />
        MISMATCH
      </span>
    );
  };

  return (
    <div className={`bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden ${className}`}>
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 bg-gradient-to-r from-purple-50/50 via-slate-50 to-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-purple-100 text-purple-700 rounded-lg border border-purple-200">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Why did this match?</h3>
            <p className="text-xs text-slate-500">
              Field-by-field algorithmic cross-verification based on extracted source data
            </p>
          </div>
        </div>

        {/* AI Analysis Tag */}
        <div className="flex items-center gap-2">
          {confidenceScore !== undefined && (
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
              {Math.round(confidenceScore * 100)}% Confidence
            </span>
          )}
          <span className="text-[11px] font-semibold text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-0.5 rounded-full">
            AI Match Analysis
          </span>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Factors Comparison Grid */}
        {factors.length === 0 ? (
          <div className="py-6 text-center text-slate-400">
            <HelpCircle className="w-6 h-6 mx-auto mb-1 text-slate-300" />
            <p className="text-xs text-slate-500">No match factors available for this transaction</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {factors.map((factor) => (
              <div
                key={factor.factor}
                className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-slate-50/50"
              >
                <div className="min-w-0 pr-3">
                  <span className="text-xs font-semibold text-slate-700 capitalize">
                    {factor.factor.replace('_', ' ')}:
                  </span>
                  <div className="text-xs text-slate-600 mt-0.5 font-mono truncate">
                    <span>{factor.sourceValue || '—'}</span>
                    <span className="mx-1.5 text-slate-400">↔</span>
                    <span>{factor.targetValue || '—'}</span>
                  </div>
                </div>
                <div>{getFactorStatus(factor.matched)}</div>
              </div>
            ))}
          </div>
        )}

        {/* Match Explanation Narrative */}
        {explanation && (
          <div className="p-3.5 rounded-lg bg-purple-50/40 border border-purple-100">
            <div className="text-xs font-bold text-purple-900 mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              Match Explanation
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {explanation}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
