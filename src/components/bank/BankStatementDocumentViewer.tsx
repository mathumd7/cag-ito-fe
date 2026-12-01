import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BankStatement, BankTransaction, Invoice } from '../../types';
import {
  ZoomIn,
  ZoomOut,
  Download,
  ChevronLeft,
  ChevronRight,
  Layers,
  Landmark,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { formatCurrency, formatDate } from '../../utils/formatters';

export interface BankStatementDocumentViewerProps {
  statement: BankStatement;
  transactions?: BankTransaction[];
  matchedInvoice?: Invoice | null;
  onSelectMatched?: (tx?: BankTransaction) => void;
  isTargetHighlighted?: boolean;
  className?: string;
}

export const BankStatementDocumentViewer: React.FC<BankStatementDocumentViewerProps> = ({
  statement,
  transactions = [],
  matchedInvoice,
  onSelectMatched,
  isTargetHighlighted = false,
  className,
}) => {
  const navigate = useNavigate();
  const [zoomLevel, setZoomLevel] = useState(100);
  const [currentPage, setCurrentPage] = useState(1);
  const [showBoundingBoxes, setShowBoundingBoxes] = useState(true);
  const totalPages = 1;

  const handleZoom = (delta: number) => {
    setZoomLevel((prev) => Math.min(Math.max(prev + delta, 60), 160));
  };

  const handleGoToInvoice = (tx?: BankTransaction) => {
    if (onSelectMatched) {
      onSelectMatched(tx);
    } else if (matchedInvoice?.id) {
      navigate(`/invoices/${matchedInvoice.id}`);
    } else {
      navigate('/invoices');
    }
  };

  const handleDownload = () => {
    const content = [
      `BANK STATEMENT: ${statement.bankName || 'UOB'}`,
      `Account: ${statement.accountNumber || '4513094722'}`,
      `Period: ${statement.statementPeriod || 'August 2021'}`,
      `Total Deposit: SGD ${statement.totalCredit || 582621.44}`,
      `Total Withdrawal: SGD ${statement.totalDebit || 0.00}`,
      `\nTRANSACTIONS:`,
      ...transactions.map(
        (tx) => `${tx.date} | ${tx.reference} | ${tx.description} | Deposit: ${tx.credit || 0} | Withdrawal: ${tx.debit || 0}`
      ),
    ].join('\n');

    const element = document.createElement('a');
    const file = new Blob([content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = statement.fileName || `${statement.bankName || 'UOB'}_Statement_4Aug2021.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Identify if any transaction is actually matched
  const matchedTx =
    transactions.find(
      (tx) =>
        tx.status === 'Reconciled' ||
        (tx.status as string) === 'MATCHED' ||
        Boolean(tx.matchedInvoiceId)
    ) ||
    (matchedInvoice
      ? transactions.find(
          (tx) =>
            Math.abs((tx.credit || tx.debit || tx.amount || 0) - matchedInvoice.totalAmount) < 0.01 &&
            tx.status !== 'Exception'
        )
      : null) ||
    null;

  const bankNameDisplay = statement.bankName || 'UOB';
  const accountNoDisplay = statement.accountNumber || '4513094722';
  const periodDisplay = statement.statementPeriod || '04/08/2021';

  return (
    <div
      className={cn(
        'flex flex-col h-full bg-slate-900 rounded-xl overflow-hidden border transition-all duration-300 shadow-xl select-none',
        isTargetHighlighted
          ? 'border-emerald-500 ring-4 ring-emerald-400/80 shadow-[0_0_35px_rgba(16,185,129,0.45)]'
          : 'border-slate-800',
        className
      )}
    >
      {/* Target Focus Notification Badge when jumped to */}
      {isTargetHighlighted && (
        <div className="bg-emerald-600 text-white px-3 py-1.5 text-center text-xs font-bold tracking-wide flex items-center justify-center gap-2 animate-pulse shrink-0">
          <CheckCircle2 className="w-4 h-4" />
          <span>MATCH FOCUS ACTIVATED: Jumped to Matched Bank Statement Inflow Record</span>
        </div>
      )}

      {/* Top Toolbar */}
      <div className="h-12 bg-slate-950/90 border-b border-slate-800 px-4 flex items-center justify-between text-slate-300 text-xs shrink-0">
        <div className="flex items-center gap-2 font-mono">
          <Landmark className="w-4 h-4 text-brand-400" />
          <span className="truncate max-w-[180px] font-medium text-slate-200">
            {statement.fileName || `${statement.statementName || '4Aug2021'}.pdf`}
          </span>
          <span className="text-[10px] text-slate-500 px-1.5 py-0.5 rounded bg-slate-800 uppercase">
            PDF &bull; STMT
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          {/* Toggle OCR Bounding Boxes */}
          <button
            type="button"
            onClick={() => setShowBoundingBoxes(!showBoundingBoxes)}
            className={cn(
              'flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors mr-2',
              showBoundingBoxes
                ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            )}
            title="Toggle OCR Detection Bounding Boxes"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">OCR Boxes</span>
          </button>

          {/* Zoom Out */}
          <button
            type="button"
            onClick={() => handleZoom(-15)}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-[11px] text-slate-400 w-9 text-center font-mono">
            {zoomLevel}%
          </span>
          {/* Zoom In */}
          <button
            type="button"
            onClick={() => handleZoom(15)}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <div className="h-4 w-px bg-slate-800 mx-1" />

          {/* Page Pagination */}
          <div className="flex items-center gap-1 text-[11px] text-slate-400 font-mono">
            <button
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="p-1 rounded hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span>
              {currentPage}/{totalPages}
            </span>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="p-1 rounded hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-4 w-px bg-slate-800 mx-1" />

          {/* Download */}
          <button
            type="button"
            onClick={handleDownload}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Download Original File"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Canvas Viewport with Pan & Zoom */}
      <div className="flex-1 overflow-auto p-4 sm:p-8 flex items-center justify-center bg-slate-950/70">
        <div
          style={{
            transform: `scale(${zoomLevel / 100})`,
            transformOrigin: 'center top',
            transition: 'transform 0.15s ease-out',
          }}
          className={cn(
            'relative bg-white text-slate-900 shadow-2xl rounded-sm p-8 sm:p-12 w-[620px] min-h-[780px] font-sans border transition-all duration-300',
            isTargetHighlighted
              ? 'border-emerald-500 ring-2 ring-emerald-400'
              : 'border-slate-300'
          )}
        >
          {/* Subtle Stamp / Status Watermark in neutral slate */}
          <div className="absolute right-12 top-10 pointer-events-none opacity-15 rotate-[-12deg] border-4 border-slate-700 p-2 text-center rounded">
            <span className="text-xl font-black tracking-widest text-slate-800">{bankNameDisplay.toUpperCase()} STATEMENT</span>
          </div>

          {/* Header Section: Standard OCR bounding boxes */}
          <div className="flex justify-between items-start pb-6 border-b-2 border-slate-800 relative">
            <div className="space-y-1">
              <div
                className={cn(
                  'relative rounded p-1 transition-all',
                  showBoundingBoxes && 'ring-1 ring-brand-500/60 bg-brand-50/40'
                )}
              >
                <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <Landmark className="w-5 h-5 text-brand-700" />
                  {bankNameDisplay}
                </h2>
                {showBoundingBoxes && (
                  <span className="absolute -top-2.5 -left-1 text-[9px] bg-brand-600 text-white px-1 rounded font-mono font-bold">
                    Bank
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-600">{bankNameDisplay} &bull; Commercial Banking</p>
              <div
                className={cn(
                  'relative inline-block rounded p-0.5 transition-all mt-1',
                  showBoundingBoxes && 'ring-1 ring-brand-500/60 bg-brand-50/40'
                )}
              >
                <p className="text-[11px] text-slate-800 font-mono font-bold">
                  Account No: {accountNoDisplay}
                </p>
                {showBoundingBoxes && (
                  <span className="absolute -top-2.5 -left-1 text-[8px] bg-brand-600 text-white px-1 rounded font-mono">
                    Acc#
                  </span>
                )}
              </div>
            </div>

            <div className="text-right space-y-1">
              <span className="text-xs font-bold text-slate-400 tracking-widest uppercase">Statement Date</span>
              <div
                className={cn(
                  'relative rounded p-1 transition-all',
                  showBoundingBoxes && 'ring-1 ring-brand-500/60 bg-brand-50/40'
                )}
              >
                <h3 className="text-sm font-bold font-mono text-slate-900">
                  {periodDisplay}
                </h3>
                {showBoundingBoxes && (
                  <span className="absolute -top-2.5 -right-1 text-[9px] bg-brand-600 text-white px-1 rounded font-mono font-bold">
                    Date
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-500 font-mono">
                Currency: <strong className="text-slate-800">SGD</strong> &bull; Records: {transactions.length}
              </p>
            </div>
          </div>

          {/* Account Summary Cards */}
          <div className="grid grid-cols-2 gap-4 my-5 text-xs bg-slate-50 p-3.5 rounded-lg border border-slate-200">
            <div>
              <span className="text-slate-500 block text-[10px] font-semibold uppercase">Total Deposit (Credit)</span>
              <div
                className={cn(
                  'relative inline-block rounded p-0.5 mt-0.5',
                  showBoundingBoxes && 'ring-1 ring-brand-500/60 bg-brand-50/40'
                )}
              >
                <span className="font-mono font-bold text-emerald-800 text-sm">
                  {formatCurrency(statement.totalCredit || 0, 'SGD')}
                </span>
                {showBoundingBoxes && (
                  <span className="absolute -top-2.5 -left-1 text-[8px] bg-brand-600 text-white px-1 rounded font-mono">
                    Deposit
                  </span>
                )}
              </div>
            </div>

            <div>
              <span className="text-slate-500 block text-[10px] font-semibold uppercase">Total Withdrawal (Debit)</span>
              <div
                className={cn(
                  'relative inline-block rounded p-0.5 mt-0.5',
                  showBoundingBoxes && 'ring-1 ring-brand-500/60 bg-brand-50/40'
                )}
              >
                <span className="font-mono font-bold text-slate-900 text-sm">
                  {formatCurrency(statement.totalDebit || 0, 'SGD')}
                </span>
                {showBoundingBoxes && (
                  <span className="absolute -top-2.5 -right-1 text-[8px] bg-brand-600 text-white px-1 rounded font-mono">
                    Withdrawal
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Transactions Ledger Table */}
          <div className="my-5 relative">
            <div
              className={cn(
                'rounded p-1 transition-all',
                showBoundingBoxes && 'ring-1 ring-brand-500/60 bg-brand-50/20'
              )}
            >
              {showBoundingBoxes && (
                <span className="absolute -top-2.5 left-2 text-[8px] bg-brand-600 text-white px-1 rounded font-mono font-bold">
                  Bank Transaction Ledger (Extracted Statement)
                </span>
              )}

              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-300 text-[10px] text-slate-500 uppercase tracking-wider font-mono">
                    <th className="py-2 pr-2">Txn Date</th>
                    <th className="py-2 px-2">Value Date</th>
                    <th className="py-2 px-2">Description</th>
                    <th className="py-2 pl-2 text-right">Deposit (SGD)</th>
                    <th className="py-2 pl-2 text-right">Withdrawal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.length > 0 ? (
                    transactions.map((tx, idx) => {
                      const isMatchedRow = Boolean(
                        matchedInvoice && (
                          (tx.matchedInvoiceId && String(tx.matchedInvoiceId) === String(matchedInvoice.id)) ||
                          (tx.matchedInvoiceNumber && tx.matchedInvoiceNumber === matchedInvoice.invoiceNumber) ||
                          (Math.abs((tx.credit || tx.debit || tx.amount || 0) - matchedInvoice.totalAmount) < 0.01 &&
                            tx.status !== 'Exception')
                        )
                      );

                      return (
                        <tr
                          key={tx.id || idx}
                          className={cn(
                            'transition-colors',
                            isMatchedRow
                              ? 'bg-emerald-50/95 border-l-4 border-l-emerald-500 font-semibold'
                              : 'hover:bg-slate-50/80 text-slate-700'
                          )}
                        >
                          <td className="py-2.5 pr-2 font-mono text-[11px] text-slate-700 whitespace-nowrap">
                            {formatDate(tx.date)}
                          </td>
                          <td className="py-2.5 px-2 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                            {formatDate(tx.date)}
                          </td>
                          <td className="py-2.5 px-2 text-[11px] text-slate-800">
                            <div className="font-mono text-slate-900 font-semibold leading-tight">
                              {tx.description || tx.counterparty || '-'}
                            </div>
                            {tx.reference && (
                              <div className="font-mono text-[10px] text-slate-500 mt-0.5">
                                Ref: <span className="font-bold text-slate-700">{tx.reference}</span>
                              </div>
                            )}
                            {/* ONLY MATCHED RECORD SHOWS THE GREEN INTERACTIVE TOUCH BUTTON */}
                            {isMatchedRow && (
                              <button
                                type="button"
                                onClick={() => handleGoToInvoice(tx)}
                                className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[9px] font-bold shadow-2xs hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                                title="Touch match to view Invoice"
                              >
                                <span>MATCHED &bull; View Invoice &rarr;</span>
                              </button>
                            )}
                          </td>
                          <td className="py-2.5 pl-2 text-right font-mono text-[11px] font-bold text-emerald-800">
                            {tx.credit ? formatCurrency(tx.credit, tx.currency || 'SGD') : '-'}
                          </td>
                          <td className="py-2.5 pl-2 text-right font-mono text-[11px] font-medium text-slate-400">
                            {tx.debit ? formatCurrency(tx.debit, tx.currency || 'SGD') : '-'}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400 font-mono text-xs">
                        No transactions detected in this bank statement.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* INTERACTIVE GREEN MATCHED RESULT BANNER (Only when matchedTx actually matches current matchedInvoice) */}
          {matchedTx && matchedInvoice && (
            (matchedTx.matchedInvoiceId && String(matchedTx.matchedInvoiceId) === String(matchedInvoice.id)) ||
            (matchedTx.matchedInvoiceNumber && matchedTx.matchedInvoiceNumber === matchedInvoice.invoiceNumber) ||
            (Math.abs((matchedTx.credit || matchedTx.debit || matchedTx.amount || 0) - matchedInvoice.totalAmount) < 0.01 &&
              matchedTx.status !== 'Exception')
          ) && (
            <div
              onClick={() => handleGoToInvoice(matchedTx)}
              className={cn(
                'mt-4 p-3.5 rounded-xl border-2 transition-all cursor-pointer shadow-md select-none group',
                isTargetHighlighted
                  ? 'bg-emerald-100 border-emerald-500 ring-4 ring-emerald-400 ring-offset-2 scale-[1.02] shadow-emerald-200'
                  : 'bg-emerald-50/95 border-emerald-500 hover:bg-emerald-100/90 hover:border-emerald-600 hover:shadow-lg hover:scale-[1.01]'
              )}
              title="Touch green match to jump to Invoice"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0 group-hover:scale-110 transition-transform">
                    ✓
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-emerald-950 uppercase tracking-wide">
                        Reconciliation Matched
                      </span>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-600 text-white font-mono">
                        MATCHED
                      </span>
                    </div>
                    <p className="text-[11px] text-emerald-900 font-medium mt-0.5">
                      Amount <span className="font-mono font-bold text-emerald-950">{formatCurrency(matchedTx.amount || matchedTx.debit || matchedTx.credit || 0, matchedTx.currency || 'SGD')}</span> matches Invoice{' '}
                      <span className="font-mono font-bold underline text-emerald-950">{matchedInvoice.invoiceNumber}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-900 bg-emerald-200/90 group-hover:bg-emerald-300 font-bold text-xs px-2.5 py-1.5 rounded-lg shadow-2xs transition-all shrink-0">
                  <span>View Invoice</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          )}

          {/* Statement Footer */}
          <div className="pt-6 border-t border-slate-200 text-center text-[10px] text-slate-400 font-mono mt-4">
            Extracted from source {statement.fileName || statement.statementName || 'Bank Statement'}.
          </div>
        </div>
      </div>
    </div>
  );
};
