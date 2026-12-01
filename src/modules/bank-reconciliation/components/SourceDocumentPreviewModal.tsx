import React, { useEffect, useState } from 'react';
import {
  X,
  FileText,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  Sparkles,
  Building2,
} from 'lucide-react';
import { BankTransaction, SourceDocument } from '../types/reconciliation.types';
import { Button } from '../../../components/common/Button';
import { formatDate } from '../../../utils/formatters';

interface SourceDocumentPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  document: SourceDocument | null;
  matchedTransaction?: BankTransaction | null;
  highlightedTransactionId?: string;
  highlightedLineItemId?: string;
  onSelectMatchedTransaction?: (transaction: BankTransaction) => void;
  onSelectInvoiceLineItem?: (invoiceId: string, lineItemId: string) => void;
}

export const SourceDocumentPreviewModal: React.FC<SourceDocumentPreviewModalProps> = ({
  isOpen,
  onClose,
  document,
  matchedTransaction,
  highlightedTransactionId,
  highlightedLineItemId,
  onSelectMatchedTransaction,
  onSelectInvoiceLineItem,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(100);

  useEffect(() => {
    if (!isOpen || !document || !highlightedTransactionId) return;
    const targetId = document.documentType === 'Bank Statement'
      ? `preview-bank-transaction-${highlightedTransactionId}`
      : highlightedLineItemId
        ? `preview-invoice-line-item-${highlightedLineItemId}`
        : 'preview-invoice-line-items';
    const frame = window.requestAnimationFrame(() => {
      window.document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [document, highlightedLineItemId, highlightedTransactionId, isOpen]);

  if (!isOpen || !document) return null;

  const totalPages = document.pages || 4;

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };

  const isBankStatement = document.documentType === 'Bank Statement';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/70 backdrop-blur-xs transition-opacity"
      />

      {/* Modal Dialog Container */}
      <div className="relative w-full max-w-5xl bg-slate-900 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[90vh] border border-slate-700/80">
        {/* Top Control Bar */}
        <div className="px-5 py-3.5 bg-slate-950 text-white flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                <span>{document.fileName}</span>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-blue-900/60 text-blue-300 border border-blue-700">
                  {document.documentType}
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                Extracted via OCR Engine • Uploaded {formatDate(document.uploadDate)} • {document.fileSize}
              </p>
            </div>
          </div>

          {/* Page & Zoom Navigation Controls */}
          <div className="flex items-center gap-2">
            {/* Page Nav */}
            <div className="flex items-center gap-1 bg-slate-800 rounded-lg p-1 text-xs">
              <button
                type="button"
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className="p-1 rounded text-slate-300 hover:text-white hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-transparent"
                title="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 font-mono text-slate-300 font-semibold">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="p-1 rounded text-slate-300 hover:text-white hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-transparent"
                title="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-1 bg-slate-800 rounded-lg p-1 text-xs">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(z - 15, 70))}
                className="p-1 rounded text-slate-300 hover:text-white hover:bg-slate-700"
                title="Zoom out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="px-1.5 font-mono text-slate-400 text-[11px]">{zoomLevel}%</span>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(z + 15, 160))}
                className="p-1 rounded text-slate-300 hover:text-white hover:bg-slate-700"
                title="Zoom in"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ml-2"
              title="Close viewer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Document Content Canvas (Simulation with AI OCR Highlight Boxes) */}
        <div className="flex-1 overflow-auto bg-slate-800 p-6 flex justify-center items-start">
          <div
            className="bg-white rounded-lg shadow-2xl text-slate-900 p-8 sm:p-12 w-full max-w-3xl min-h-[800px] relative transition-transform duration-200"
            style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
          >
            {/* Live Document Watermark / Header */}
            {isBankStatement ? (
              /* Bank Statement Layout */
              <div className="space-y-6 font-mono text-xs">
                <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-blue-900 flex items-center gap-2">
                      <Building2 className="w-6 h-6 text-blue-800" />
                      {document.accountOrVendor || document.rawStatement?.bankName || 'Bank statement'}
                    </h2>
                    <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                      Uploaded statement document
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                      Account Statement
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-900">
                      Page {currentPage} of {totalPages}
                    </span>
                  </div>
                </div>

                {/* Account & Statement Details */}
                <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
                  <div>
                    <span className="text-slate-500 block text-[11px]">Account Name & Number:</span>
                    <span className="font-bold text-slate-900">
                      {document.rawStatement?.accountNumber || 'Not extracted'}
                    </span>
                    <div className="font-bold text-blue-700 mt-0.5">
                      Currency: {document.currency || 'Not extracted'}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-500 block text-[11px]">Statement Period:</span>
                    <span className="font-bold text-slate-900">
                      {document.rawStatement?.statementPeriod || 'Not extracted'}
                    </span>
                    <div className="text-slate-500 mt-0.5">
                      Total Debit: {document.currency} {document.totalAmount?.toLocaleString() || '0.00'}
                    </div>
                  </div>
                </div>

                {/* Statement Line Items Table with Highlight Overlay */}
                <div className="border border-slate-300 rounded-md overflow-hidden">
                  <div className="grid grid-cols-12 bg-slate-100 p-2.5 font-bold border-b border-slate-300 text-[11px]">
                    <div className="col-span-2">Date</div>
                    <div className="col-span-5">Description & Reference</div>
                    <div className="col-span-2 text-right">Withdrawal</div>
                    <div className="col-span-3 text-right">Deposit ({document.currency || '—'})</div>
                  </div>

                  {/* Render real statement transactions */}
                  {(document.rawTransactions || []).slice(0, 15).map((tx, idx) => {
                    const isMatched = ['MATCHED', 'APPROVED'].includes(tx.matchStatus || '')
                      && Boolean(tx.matchedDocumentId);
                    return (
                      <div
                        key={tx.id || idx}
                        id={`preview-bank-transaction-${tx.id}`}
                        role={isMatched ? 'button' : undefined}
                        tabIndex={isMatched ? 0 : undefined}
                        onClick={() => {
                          if (isMatched) onSelectMatchedTransaction?.(tx);
                        }}
                        onKeyDown={(event) => {
                          if (isMatched && (event.key === 'Enter' || event.key === ' ')) {
                            event.preventDefault();
                            onSelectMatchedTransaction?.(tx);
                          }
                        }}
                        className={`grid grid-cols-12 p-2.5 border-t border-slate-200 items-center ${
                          isMatched
                            ? 'bg-emerald-50/70 border-l-4 border-l-emerald-500 font-semibold cursor-pointer hover:bg-emerald-100'
                            : 'bg-rose-50/40 border-l-4 border-l-rose-400'
                        } ${highlightedTransactionId === tx.id ? 'ring-2 ring-blue-500 ring-inset bg-blue-100' : ''}`}
                      >
                        <div className="col-span-2 text-slate-700">{formatDate(tx.transactionDate || tx.valueDate)}</div>
                        <div className="col-span-5">
                          <div className="font-bold text-slate-900">{tx.counterparty || tx.description}</div>
                          <div className="text-[10.5px] text-blue-700 font-bold bg-blue-100/80 px-1 rounded inline-block">
                            REF: {tx.reference}
                          </div>
                          <span className={`ml-1.5 text-[9px] font-bold px-1.5 py-0.2 rounded-full uppercase ${isMatched ? 'bg-emerald-600 text-white' : 'bg-rose-100 text-rose-800 border border-rose-200'}`}>
                              {isMatched ? '✓ MATCHED' : '! UNMATCHED'}
                            </span>
                        </div>
                        <div className="col-span-2 text-right font-bold text-slate-900">
                          {tx.withdrawal || (tx.type === 'WITHDRAWAL' ? tx.amount : null)
                            ? (tx.withdrawal || tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })
                            : '-'}
                        </div>
                        <div className="col-span-3 text-right font-bold text-emerald-800">
                          {tx.deposit || (tx.type === 'DEPOSIT' ? tx.amount : null)
                            ? (tx.deposit || tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })
                            : '-'}
                        </div>
                      </div>
                    );
                  })}

                  {(!document.rawTransactions || document.rawTransactions.length === 0) && (
                    <div className="p-4 text-center text-slate-400 italic">
                      {document.extractedRecordsCount} extracted transaction record(s) in this statement feed.
                    </div>
                  )}
                </div>

                <div className="text-[11px] text-slate-400 pt-6 text-center border-t border-slate-200">
                  Extracted and verified from uploaded bank statement document for automated reconciliation.
                </div>
              </div>
            ) : (
              /* Tax Invoice Layout */
              <div className="space-y-6 font-mono text-xs">
                <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-slate-900">
                      {document.accountOrVendor || document.rawInvoice?.vendor?.name || 'Vendor not extracted'}
                    </h2>
                    <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                      {document.rawInvoice?.vendor?.address || 'Address not extracted'}
                    </p>
                    <p className="text-[11px] text-slate-700 font-mono mt-0.5 font-bold">
                      Tax / Reg: {document.rawInvoice?.vendor?.registrationNumber || document.rawInvoice?.vendor?.taxId || 'Not extracted'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-700 block">
                      TAX INVOICE
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-900">
                      #{document.rawInvoice?.invoiceNumber || document.fileName}
                    </span>
                    <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                      Date: {formatDate(document.rawInvoice?.invoiceDate || document.uploadDate)}
                    </p>
                  </div>
                </div>

                {/* PO / DO Grid */}
                <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
                  <div>
                    <span className="text-slate-500 block text-[11px]">Purchase Order (PO):</span>
                    <span className="font-bold text-slate-900 font-mono">
                      {document.rawInvoice?.poNumber || 'Not provided'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-500 block text-[11px]">Delivery Order (DO):</span>
                    <span className="font-bold text-slate-900 font-mono">
                      {document.rawInvoice?.doNumber || 'Not provided'}
                    </span>
                  </div>
                </div>

                {/* Line Items Table */}
                <div id="preview-invoice-line-items" className="border border-slate-300 rounded-md overflow-hidden">
                  <div className="grid grid-cols-12 bg-slate-100 p-2.5 font-bold border-b border-slate-300 text-[11px]">
                    <div className="col-span-6">Description</div>
                    <div className="col-span-2 text-center">Qty</div>
                    <div className="col-span-2 text-right">Unit Price</div>
                    <div className="col-span-2 text-right">Total ({document.currency || '—'})</div>
                  </div>

                  {/* Real Line items from invoice */}
                  {document.rawInvoice?.lineItems && document.rawInvoice.lineItems.length > 0 ? (
                    document.rawInvoice.lineItems.map((li: any, idx: number) => {
                      const isMatched = Boolean(matchedTransaction && (
                        matchedTransaction.matchStatus === 'MATCHED' || matchedTransaction.matchStatus === 'APPROVED'
                      ));
                      return (
                      <div
                        key={li.id || idx}
                        id={li.id ? `preview-invoice-line-item-${li.id}` : undefined}
                        role={isMatched && li.id ? 'button' : undefined}
                        tabIndex={isMatched && li.id ? 0 : undefined}
                        onClick={() => {
                          if (isMatched && li.id) onSelectInvoiceLineItem?.(document.id, li.id);
                        }}
                        onKeyDown={(event) => {
                          if (isMatched && li.id && (event.key === 'Enter' || event.key === ' ')) {
                            event.preventDefault();
                            onSelectInvoiceLineItem?.(document.id, li.id);
                          }
                        }}
                        className={`grid grid-cols-12 p-2.5 border-t border-slate-200 items-center border-l-4 ${
                          isMatched
                            ? 'bg-emerald-50/70 border-l-emerald-500 cursor-pointer hover:bg-emerald-100'
                            : 'bg-rose-50/40 border-l-rose-400'
                        } ${highlightedLineItemId === li.id || (highlightedTransactionId && matchedTransaction?.id === highlightedTransactionId) ? 'ring-2 ring-blue-500 ring-inset bg-blue-100' : ''}`}
                      >
                        <div className="col-span-6 font-semibold text-slate-900">{li.description}</div>
                        <div className="col-span-2 text-center text-slate-700">{li.quantity} {li.unit || 'Lot'}</div>
                        <div className="col-span-2 text-right text-slate-700 font-mono">
                          {Number(li.unitPrice || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </div>
                        <div className="col-span-2 text-right font-bold text-slate-900 font-mono">
                          {Number(li.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </div>
                        <div className="col-span-12 mt-1 flex flex-wrap items-center gap-2">
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${isMatched ? 'text-emerald-800 bg-emerald-100' : 'text-rose-800 bg-rose-100'}`}>
                            {isMatched ? '✓ MATCHED' : '! UNMATCHED'}
                          </span>
                          {isMatched && (
                            <span className="text-[9px] text-emerald-700">
                              ↔ Linked to transaction {matchedTransaction?.reference}
                            </span>
                          )}
                        </div>
                      </div>
                    )})
                  ) : (
                    <div className="p-4 text-center text-slate-500 italic">
                      No invoice line items were extracted.
                    </div>
                  )}
                </div>

                {/* Subtotal & Totals */}
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5 text-right font-mono">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal:</span>
                    <span>{document.rawInvoice?.subtotal != null ? `${document.currency || ''} ${document.rawInvoice.subtotal}` : 'Not extracted'}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Tax:</span>
                    <span>{document.rawInvoice?.gst != null ? `${document.currency || ''} ${document.rawInvoice.gst}` : 'Not extracted'}</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-900 text-sm pt-2 border-t border-slate-300">
                    <span>Total Payable:</span>
                    <span className="text-emerald-800">{document.currency} {Number(document.totalAmount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Bottom Action Bar */}
        <div className="px-6 py-3.5 bg-slate-950 text-white flex items-center justify-between border-t border-slate-800 shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span>Values shown are from the uploaded document extraction.</span>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Download className="w-4 h-4" />}
              onClick={() => alert(`Downloading mock source PDF: ${document.fileName}`)}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700"
            >
              Download PDF
            </Button>

            <Button
              variant="primary"
              size="sm"
              leftIcon={<ExternalLink className="w-4 h-4" />}
              onClick={() => alert(`Opening ${document.fileName} in dedicated browser tab.`)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold"
            >
              Open Full Document
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
