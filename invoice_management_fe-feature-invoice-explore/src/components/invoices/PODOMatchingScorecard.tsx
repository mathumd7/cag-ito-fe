import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { cn } from '../../utils/cn';

interface PODOMatchingScorecardProps {
  invoicePO: string;
  matchedPO?: string;
  poStatus?: 'Matched' | 'Partial Match' | 'Not Matched';
  invoiceDO: string;
  matchedDO?: string;
  doStatus?: 'Matched' | 'Partial Match' | 'Not Matched';
  mismatchReason?: string;
  className?: string;
}

export const PODOMatchingScorecard: React.FC<PODOMatchingScorecardProps> = ({
  invoicePO,
  matchedPO = invoicePO,
  poStatus = 'Matched',
  invoiceDO,
  matchedDO = invoiceDO,
  doStatus = 'Matched',
  mismatchReason,
  className,
}) => {
  const renderStatusPill = (status: 'Matched' | 'Partial Match' | 'Not Matched') => {
    switch (status) {
      case 'Matched':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Matched
          </span>
        );
      case 'Partial Match':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
            <AlertTriangle className="w-3 h-3 text-amber-600" /> Partial Match
          </span>
        );
      case 'Not Matched':
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
            <XCircle className="w-3 h-3 text-rose-600" /> Not Matched
          </span>
        );
    }
  };

  return (
    <div className={cn('grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs', className)}>
      {/* Purchase Order Card */}
      <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-700 text-xs">
            Purchase Order (PO)
          </span>
          {renderStatusPill(poStatus)}
        </div>
        <div className="space-y-0.5 font-mono text-slate-800">
          <div className="flex justify-between text-[11px]">
            <span className="text-slate-400 font-sans">Invoice PO:</span>
            <span className="font-bold">{invoicePO}</span>
          </div>
          <div className="flex justify-between text-[11px]">
            <span className="text-slate-400 font-sans">SAP ERP PO:</span>
            <span className="text-slate-600">{matchedPO}</span>
          </div>
        </div>
      </div>

      {/* Delivery Order Card */}
      <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-700 text-xs">
            Delivery Order (DO)
          </span>
          {renderStatusPill(doStatus)}
        </div>
        <div className="space-y-0.5 font-mono text-slate-800">
          <div className="flex justify-between text-[11px]">
            <span className="text-slate-400 font-sans">Invoice DO:</span>
            <span className="font-bold">{invoiceDO}</span>
          </div>
          <div className="flex justify-between text-[11px]">
            <span className="text-slate-400 font-sans">Warehouse DO:</span>
            <span className="text-slate-600">{matchedDO}</span>
          </div>
        </div>
      </div>

      {mismatchReason && (
        <div className="sm:col-span-2 p-2 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[11px]">
          <strong>Discrepancy Note:</strong> {mismatchReason}
        </div>
      )}
    </div>
  );
};
