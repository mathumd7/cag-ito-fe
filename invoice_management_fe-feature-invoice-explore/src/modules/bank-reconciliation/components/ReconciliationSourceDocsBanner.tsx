import React from 'react';
import { FileText, Building2, ArrowRight, Eye, Layers } from 'lucide-react';
import { SourceDocument } from '../types/reconciliation.types';

interface ReconciliationSourceDocsBannerProps {
  documents: SourceDocument[];
  onViewDoc: (doc: SourceDocument) => void;
  onOpenDocumentsTab: () => void;
}

export const ReconciliationSourceDocsBanner: React.FC<ReconciliationSourceDocsBannerProps> = ({
  documents,
  onViewDoc,
  onOpenDocumentsTab,
}) => {
  const bankStatement = documents.find((d) => d.documentType === 'Bank Statement');
  const paymentAdvice = documents.find((d) =>
    ['Payment Advice', 'Invoice', 'Tax Invoice'].includes(d.documentType)
  );
  const bankTransactions = bankStatement?.rawTransactions || [];
  const matchedCount = bankTransactions.filter((transaction) =>
    ['MATCHED', 'APPROVED'].includes(transaction.matchStatus || '')
  ).length;

  return (
    <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-xl p-4 md:p-5 shadow-md border border-slate-700/60 mb-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left Side: Source Pair Overview */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1">
          {/* Bank Statement Card */}
          <div className="bg-white/10 hover:bg-white/15 transition-colors border border-white/15 rounded-lg p-3 min-w-[260px] flex-1">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[10px] font-bold tracking-wider uppercase text-blue-300 flex items-center gap-1">
                <Building2 className="w-3 h-3" /> Bank Statement
              </span>
              <span className="text-[10px] text-slate-300 font-mono">
                {bankStatement?.extractedRecordsCount || 0} transactions
              </span>
            </div>
            <div className="font-semibold text-sm text-white truncate mb-1">
              {bankStatement?.fileName || 'No bank statement uploaded'}
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-300">
              <span className="truncate">
                {bankStatement?.rawStatement?.bankName || 'Bank not extracted'}
                {bankStatement?.rawStatement?.accountNumber
                  ? ` • ${bankStatement.rawStatement.accountNumber}`
                  : ''}
              </span>
              <button
                type="button"
                onClick={() => bankStatement && onViewDoc(bankStatement)}
                className="text-blue-300 hover:text-white underline inline-flex items-center gap-1 font-medium transition-colors"
              >
                <Eye className="w-3 h-3" /> Preview
              </button>
            </div>
          </div>

          <div className="hidden sm:flex items-center justify-center text-slate-400">
            <ArrowRight className="w-5 h-5 text-blue-400" />
          </div>

          {/* Payment Document Card */}
          <div className="bg-white/10 hover:bg-white/15 transition-colors border border-white/15 rounded-lg p-3 min-w-[260px] flex-1">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[10px] font-bold tracking-wider uppercase text-amber-300 flex items-center gap-1">
                <FileText className="w-3 h-3" /> Invoice
              </span>
              <span className="text-[10px] text-slate-300 font-mono">
                {paymentAdvice?.extractedRecordsCount || 0} line items
              </span>
            </div>
            <div className="font-semibold text-sm text-white truncate mb-1">
              {paymentAdvice?.fileName || 'No invoice uploaded'}
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-300">
              <span className="truncate max-w-[170px]">
                {paymentAdvice?.accountOrVendor || 'Vendor not extracted'}
              </span>
              <button
                type="button"
                onClick={() => paymentAdvice && onViewDoc(paymentAdvice)}
                className="text-amber-300 hover:text-white underline inline-flex items-center gap-1 font-medium transition-colors"
              >
                <Eye className="w-3 h-3" /> Preview
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Status Badge & Extraction Quick Link */}
        <div className="flex items-center sm:justify-end gap-3 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-white/10">
          <div className="flex flex-col items-start sm:items-end">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Reconciliation State
            </span>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 mt-0.5">
              <span>
                {bankTransactions.length === 0
                  ? 'Awaiting extracted transactions'
                  : `${matchedCount} of ${bankTransactions.length} transactions matched`}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenDocumentsTab}
            className="px-3 py-2 text-xs font-medium text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-colors flex items-center gap-1.5"
            title="View Extracted Document Records & Metadata"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Extraction Details</span>
          </button>
        </div>
      </div>
    </div>
  );
};
