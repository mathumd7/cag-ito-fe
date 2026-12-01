import React from 'react';
import { Play, RotateCw, Download, Sparkles } from 'lucide-react';
import { Button } from '../../../components/common/Button';

interface ReconciliationHeaderProps {
  onRunAIMatch: () => void;
  onRefresh: () => void;
  onExport: () => void;
  isRunningAI: boolean;
}

export const ReconciliationHeader: React.FC<ReconciliationHeaderProps> = ({
  onRunAIMatch,
  onRefresh,
  onExport,
  isRunningAI,
}) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Bank Reconciliation
          </h1>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-200">
            <Sparkles className="w-3 h-3" /> DocuMatch Enterprise
          </span>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Compare bank transactions against invoices and payment records using AI-assisted matching.
        </p>
      </div>

      <div className="flex items-center flex-wrap gap-2.5">
        <Button
          variant="outline"
          size="md"
          leftIcon={<RotateCw className="w-4 h-4 text-slate-600" />}
          onClick={onRefresh}
          className="bg-white hover:bg-slate-50 text-slate-700 border-slate-300 shadow-2xs"
        >
          Refresh
        </Button>

        <Button
          variant="outline"
          size="md"
          leftIcon={<Download className="w-4 h-4 text-slate-600" />}
          onClick={onExport}
          className="bg-white hover:bg-slate-50 text-slate-700 border-slate-300 shadow-2xs"
        >
          Export
        </Button>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Play className="w-4 h-4 fill-white" />}
          onClick={onRunAIMatch}
          isLoading={isRunningAI}
          className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm font-semibold transition-all px-4"
        >
          Run AI Match
        </Button>
      </div>
    </div>
  );
};
