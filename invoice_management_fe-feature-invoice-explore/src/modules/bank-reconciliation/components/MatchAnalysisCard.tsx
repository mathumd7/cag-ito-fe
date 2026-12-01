import React from 'react';
import { Sparkles, CheckCircle2, AlertTriangle, XCircle, ShieldAlert } from 'lucide-react';
import { MatchStatus, MatchEvidence, MatchFactor, ConfidenceLevel } from '../types/reconciliation.types';

export interface MatchAnalysisCardProps {
  matchStatus: MatchStatus;
  matchConfidence?: number;
  confidenceScore?: number;
  confidenceLevel?: ConfidenceLevel;
  matchEvidence?: MatchEvidence;
  evidence?: MatchEvidence;
  difference?: number;
  differenceAmount?: number;
  currency?: string;
  factors?: MatchFactor[];
}

export const MatchAnalysisCard: React.FC<MatchAnalysisCardProps> = ({
  matchStatus,
  matchConfidence,
  confidenceScore,
  confidenceLevel,
  matchEvidence,
  evidence,
  difference,
  differenceAmount,
  currency = 'SGD',
}) => {
  const isMatched = matchStatus === 'MATCHED';
  const isPartial = matchStatus === 'PARTIAL';
  const isException = matchStatus === 'EXCEPTION';
  const isUnmatched = matchStatus === 'UNMATCHED';

  const effConfidence = confidenceScore !== undefined ? confidenceScore : (matchConfidence !== undefined ? matchConfidence : 0.98);
  const effDifference = differenceAmount !== undefined ? differenceAmount : (difference !== undefined ? difference : 0);
  const effEvidence = evidence || matchEvidence || {
    referenceMatch: true,
    amountMatch: true,
    currencyMatch: true,
    counterpartyMatch: true,
    dateRelationship: true,
  };

  const confidencePct = Math.round(effConfidence * 100);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide">
              AI Match Analysis
            </h3>
            <span className="text-[10px] font-semibold text-brand-300 bg-brand-900/60 border border-brand-700 px-1.5 py-0.2 rounded inline-block">
              Reconciliation Engine
            </span>
          </div>
        </div>

        {/* Overall Status Badge */}
        <div>
          {isMatched && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              MATCHED
            </span>
          )}
          {isPartial && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              PARTIAL
            </span>
          )}
          {isException && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              EXCEPTION
            </span>
          )}
          {isUnmatched && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-700 text-slate-300 border border-slate-600 flex items-center gap-1">
              <XCircle className="w-3.5 h-3.5 text-slate-400" />
              UNMATCHED
            </span>
          )}
        </div>
      </div>

      {/* Confidence Score Bar */}
      <div className="p-4 border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            Match Confidence
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-brand-700 text-sm">{confidencePct}%</span>
            <span className="text-[10px] uppercase font-bold text-slate-500">
              ({confidenceLevel || (confidencePct >= 90 ? 'High' : confidencePct >= 70 ? 'Medium' : 'Low')})
            </span>
          </div>
        </div>
        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              confidencePct >= 90
                ? 'bg-emerald-500'
                : confidencePct >= 70
                ? 'bg-amber-500'
                : 'bg-rose-500'
            }`}
            style={{ width: `${confidencePct}%` }}
          />
        </div>
      </div>

      {/* 5-Factor Verification Matrix */}
      <div className="p-4 space-y-2.5 text-xs flex-1">
        <div className="flex items-center justify-between py-1 border-b border-slate-100">
          <span className="text-slate-600 font-medium">Reference Match</span>
          <span className="font-mono font-bold text-xs flex items-center gap-1">
            {effEvidence.referenceMatch ? (
              <span className="text-emerald-700 flex items-center gap-1 font-sans font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                MATCH
              </span>
            ) : (
              <span className="text-rose-600 flex items-center gap-1 font-sans font-bold">
                <XCircle className="w-3.5 h-3.5" />
                MISMATCH
              </span>
            )}
          </span>
        </div>

        <div className="flex items-center justify-between py-1 border-b border-slate-100">
          <span className="text-slate-600 font-medium">Amount Match</span>
          <span className="font-mono font-bold text-xs flex items-center gap-1">
            {effEvidence.amountMatch ? (
              <span className="text-emerald-700 flex items-center gap-1 font-sans font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                MATCH
              </span>
            ) : (
              <span className="text-rose-600 flex items-center gap-1 font-sans font-bold">
                <XCircle className="w-3.5 h-3.5" />
                MISMATCH
              </span>
            )}
          </span>
        </div>

        <div className="flex items-center justify-between py-1 border-b border-slate-100">
          <span className="text-slate-600 font-medium">Currency Match</span>
          <span className="font-mono font-bold text-xs flex items-center gap-1">
            {effEvidence.currencyMatch ? (
              <span className="text-emerald-700 flex items-center gap-1 font-sans font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                MATCH
              </span>
            ) : (
              <span className="text-rose-600 flex items-center gap-1 font-sans font-bold">
                <XCircle className="w-3.5 h-3.5" />
                MISMATCH
              </span>
            )}
          </span>
        </div>

        <div className="flex items-center justify-between py-1 border-b border-slate-100">
          <span className="text-slate-600 font-medium">Counterparty Match</span>
          <span className="font-mono font-bold text-xs flex items-center gap-1">
            {effEvidence.counterpartyMatch ? (
              <span className="text-emerald-700 flex items-center gap-1 font-sans font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                MATCH
              </span>
            ) : (
              <span className="text-rose-600 flex items-center gap-1 font-sans font-bold">
                <XCircle className="w-3.5 h-3.5" />
                MISMATCH
              </span>
            )}
          </span>
        </div>

        <div className="flex items-center justify-between py-1">
          <span className="text-slate-600 font-medium">Date Relationship</span>
          <span className="font-mono font-bold text-xs flex items-center gap-1">
            {effEvidence.dateRelationship ? (
              <span className="text-emerald-700 flex items-center gap-1 font-sans font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                MATCH
              </span>
            ) : (
              <span className="text-amber-600 flex items-center gap-1 font-sans font-bold">
                <AlertTriangle className="w-3.5 h-3.5" />
                LAG DETECTED
              </span>
            )}
          </span>
        </div>
      </div>

      {/* Difference / Discrepancy Footer */}
      <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
        <span className="text-slate-500 font-medium">Difference:</span>
        <span
          className={`font-mono font-bold ${
            effDifference === 0 ? 'text-emerald-700' : 'text-rose-600'
          }`}
        >
          {currency} {effDifference.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      </div>
    </div>
  );
};
