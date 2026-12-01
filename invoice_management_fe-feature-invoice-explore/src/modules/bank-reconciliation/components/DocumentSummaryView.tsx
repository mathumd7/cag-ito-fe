import React from 'react';
import {
  FileText,
  Building2,
  CheckCircle2,
  Eye,
  Sparkles,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { SourceDocument, ExtractionSummaryData } from '../types/reconciliation.types';
import { formatCurrency } from '../utils/reconciliationUtils';
import { Button } from '../../../components/common/Button';

interface DocumentSummaryViewProps {
  documents: SourceDocument[];
  extractionSummary: ExtractionSummaryData;
  onViewDocument: (doc: SourceDocument) => void;
}

export const DocumentSummaryView: React.FC<DocumentSummaryViewProps> = ({
  documents,
  extractionSummary,
  onViewDocument,
}) => {
  return (
    <div className="space-y-6">
      {/* Section 1: Extraction Summary Panels */}
      <div>
        <h3 className="text-sm font-bold text-slate-900 tracking-tight mb-3 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-600" />
          Document Extraction Analytics & Totals
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Bank Statement Extraction Panel */}
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-blue-50 text-blue-700">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Bank Statement Extraction
                  </h4>
                  <p className="text-[11px] text-slate-500 font-mono">
                    {extractionSummary.bankStatement.fileName}
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                100% Extracted
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-[10.5px] text-slate-500 block">Total Transactions</span>
                <span className="text-lg font-bold font-mono text-slate-900">
                  {extractionSummary.bankStatement.totalTransactions}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-[10.5px] text-slate-500 block">Bank Account</span>
                <span className="text-xs font-bold font-mono text-slate-900 truncate block">
                  {extractionSummary.bankStatement.accountNumber}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200">
                <span className="text-[10.5px] text-emerald-800 block flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" /> Deposits
                </span>
                <span className="text-xs font-bold font-mono text-emerald-900 truncate block">
                  {formatCurrency(extractionSummary.bankStatement.depositsTotal, 'SGD')}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-rose-50/70 border border-rose-200">
                <span className="text-[10.5px] text-rose-800 block flex items-center gap-0.5">
                  <TrendingDown className="w-3 h-3" /> Withdrawals
                </span>
                <span className="text-xs font-bold font-mono text-rose-900 truncate block">
                  {formatCurrency(extractionSummary.bankStatement.withdrawalsTotal, 'SGD')}
                </span>
              </div>
            </div>

            <div className="text-[11px] text-slate-500 flex justify-between pt-1">
              <span>Statement Period: <strong>{extractionSummary.bankStatement.statementPeriod}</strong></span>
              <span>Currency: <strong className="font-mono">{extractionSummary.bankStatement.currency}</strong></span>
            </div>
          </div>

          {/* Payment Advice Extraction Panel */}
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-amber-50 text-amber-700">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Payment Advice Extraction
                  </h4>
                  <p className="text-[11px] text-slate-500 font-mono">
                    {extractionSummary.paymentAdvice.fileName}
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                100% Extracted
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-[10.5px] text-slate-500 block">Voucher Records</span>
                <span className="text-lg font-bold font-mono text-slate-900">
                  {extractionSummary.paymentAdvice.totalVouchers}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-[10.5px] text-slate-500 block">Total Amount</span>
                <span className="text-xs font-bold font-mono text-slate-900 truncate block">
                  {formatCurrency(extractionSummary.paymentAdvice.totalAmount, 'SGD')}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200">
                <span className="text-[10.5px] text-emerald-800 block">Allocated Amount</span>
                <span className="text-xs font-bold font-mono text-emerald-900 truncate block">
                  {formatCurrency(extractionSummary.paymentAdvice.allocatedAmount, 'SGD')}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-[10.5px] text-slate-500 block">Unallocated</span>
                <span className="text-xs font-bold font-mono text-slate-700 truncate block">
                  {formatCurrency(extractionSummary.paymentAdvice.unallocatedAmount, 'SGD')}
                </span>
              </div>
            </div>

            <div className="text-[11px] text-slate-500 flex justify-between pt-1">
              <span>Vendor: <strong>{extractionSummary.paymentAdvice.supplierName}</strong></span>
              <span>Advice Ref: <strong className="font-mono">{extractionSummary.paymentAdvice.paymentReference}</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Uploaded Source Document Catalog */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between text-xs">
          <span className="font-bold text-slate-800">
            Uploaded Source Documents Repository ({documents.length} Files)
          </span>
          <span className="text-slate-500">
            Source documents ingested via Email Processing & Direct Portal Upload
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="p-4 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
            >
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-slate-100 text-slate-700 shrink-0">
                  <FileText className="w-5 h-5 text-brand-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{doc.fileName}</span>
                    <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {doc.documentType}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 mt-1 text-[11px] text-slate-500">
                    <span>Source: <strong>{doc.uploadSource}</strong></span>
                    <span>•</span>
                    <span>Uploaded: <strong>{doc.uploadDate}</strong></span>
                    <span>•</span>
                    <span>Pages: <strong>{doc.pages}</strong></span>
                    <span>•</span>
                    <span>Size: <strong>{doc.fileSize}</strong></span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 shrink-0">
                <div className="text-right">
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> {doc.processingStatus}
                  </span>
                  <div className="text-[10.5px] text-slate-400 mt-0.5 font-mono">
                    {doc.extractedRecordsCount} records extracted
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Eye className="w-3.5 h-3.5" />}
                  onClick={() => onViewDocument(doc)}
                  className="bg-white hover:bg-slate-100 text-slate-700 border-slate-300"
                >
                  Preview Document
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
