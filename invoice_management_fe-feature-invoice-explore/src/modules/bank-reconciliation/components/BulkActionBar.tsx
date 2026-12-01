import React from 'react';
import { CheckCircle2, AlertOctagon, Download, X } from 'lucide-react';
import { Button } from '../../../components/common/Button';

interface BulkActionBarProps {
  selectedCount: number;
  onApproveSelected: () => void;
  onMarkExceptionsSelected: () => void;
  onExportSelected: () => void;
  onClearSelection: () => void;
}

export const BulkActionBar: React.FC<BulkActionBarProps> = ({
  selectedCount,
  onApproveSelected,
  onMarkExceptionsSelected,
  onExportSelected,
  onClearSelection,
}) => {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-6 inset-x-0 z-40 flex justify-center px-4 pointer-events-none animate-in fade-in slide-in-from-bottom-4 duration-200">
      <div className="bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-700/80 px-5 py-3 flex flex-wrap items-center justify-between gap-4 pointer-events-auto max-w-2xl w-full">
        {/* Left Side: Count */}
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold font-mono text-xs border border-blue-500/30">
            {selectedCount}
          </div>
          <div>
            <span className="text-xs font-bold text-white block">
              {selectedCount} transaction{selectedCount > 1 ? 's' : ''} selected
            </span>
            <span className="text-[10px] text-slate-400">
              Apply bulk audit reconciliation actions
            </span>
          </div>
        </div>

        {/* Right Side: Bulk Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            onClick={onApproveSelected}
            className="bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-700 text-xs"
          >
            Approve Matches
          </Button>

          <Button
            variant="outline"
            size="sm"
            leftIcon={<AlertOctagon className="w-3.5 h-3.5 text-rose-400" />}
            onClick={onMarkExceptionsSelected}
            className="bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-700 text-xs"
          >
            Mark Exception
          </Button>

          <Button
            variant="outline"
            size="sm"
            leftIcon={<Download className="w-3.5 h-3.5 text-slate-300" />}
            onClick={onExportSelected}
            className="bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-700 text-xs"
          >
            Export
          </Button>

          <button
            type="button"
            onClick={onClearSelection}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ml-1"
            title="Clear selection"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
