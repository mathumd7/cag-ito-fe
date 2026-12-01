import React from 'react';
import { Check, X, Sparkles } from 'lucide-react';
import { AIExplanation } from '../types/reconciliation.types';

interface AIExplanationPanelProps {
  explanation?: AIExplanation;
  compact?: boolean;
}

export const AIExplanationPanel: React.FC<AIExplanationPanelProps> = ({
  explanation,
  compact = false,
}) => {
  if (!explanation) {
    return (
      <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-500 italic">
        No AI match analysis available for this transaction.
      </div>
    );
  }

  const { criteria, reasoningPoints, summary, overallConfidence } = explanation;
  const safeCriteria = criteria || {};

  const criteriaItems = [
    { label: 'Reference Match', match: safeCriteria.referenceMatch, score: safeCriteria.referenceScore },
    { label: 'Amount Match', match: safeCriteria.amountMatch, score: safeCriteria.amountScore },
    { label: 'Currency Match', match: safeCriteria.currencyMatch, score: safeCriteria.currencyScore },
    { label: 'Supplier Match', match: safeCriteria.supplierMatch, score: safeCriteria.supplierScore },
    { label: 'Date Match', match: safeCriteria.dateMatch, score: safeCriteria.dateScore },
  ];

  return (
    <div className="space-y-3">
      {/* Header & Verdict */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-brand-600" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            AI Match Analysis
          </h4>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold font-mono text-brand-700 bg-brand-50 px-2 py-0.5 rounded border border-brand-200">
            {overallConfidence}% Confidence
          </span>
        </div>
      </div>

      {/* Criteria Checklist */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {criteriaItems.map((item, idx) => (
          <div
            key={idx}
            className={`p-2 rounded-lg border text-xs flex flex-col justify-between ${
              item.match
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                : 'bg-rose-50/70 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="font-semibold text-[11px] truncate">{item.label}</span>
              {item.match ? (
                <div className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
              ) : (
                <div className="w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center shrink-0">
                  <X className="w-2.5 h-2.5 stroke-[3]" />
                </div>
              )}
            </div>
            <span className="text-[10px] font-mono text-slate-500">
              Score: {item.score}%
            </span>
          </div>
        ))}
      </div>

      {/* Summary Narrative */}
      <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700">
        <p className="font-medium text-slate-800 italic mb-1.5">
          "{summary}"
        </p>

        {!compact && reasoningPoints && reasoningPoints.length > 0 && (
          <div className="mt-2 pt-2 border-t border-slate-200/80 space-y-1">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 block">
              Validation Evidence
            </span>
            <ul className="space-y-1 text-[11.5px] text-slate-600">
              {reasoningPoints.map((pt: string, i: number) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-brand-600 font-bold mt-0.5">•</span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
