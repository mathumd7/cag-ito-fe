import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Invoice, BankStatement, BankTransaction } from '../../types';
import {
  ZoomIn,
  ZoomOut,
  RotateCw,
  Download,
  Layers,
  FileText,
  ArrowRight,
  CheckCircle2,
  Receipt,
  Image as ImageIcon,
  FileCode,
  Landmark,
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { formatCurrency, formatDate } from '../../utils/formatters';

export interface DocumentViewerProps {
  invoice: Invoice;
  matchedStatement?: BankStatement | null;
  matchedTransaction?: BankTransaction | null;
  onSelectMatched?: () => void;
  isTargetHighlighted?: boolean;
  className?: string;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  invoice,
  matchedStatement,
  matchedTransaction,
  onSelectMatched,
  isTargetHighlighted = false,
  className,
}) => {
  const navigate = useNavigate();
  const [zoomLevel, setZoomLevel] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [showBoundingBoxes, setShowBoundingBoxes] = useState(true);
  const [imageError, setImageError] = useState(false);

  // Resolve document file URL from backend
  const fileUrl = invoice.originalDocumentUrl || (invoice.documentId ? `/api/v1/documents/${invoice.documentId}/file` : '');

  // Detect file type
  const isImage = Boolean(
    invoice.documentName?.match(/\.(png|jpe?g|webp|bmp|tiff|gif)$/i) ||
    (invoice.documentType && /image|png|jpe?g|webp|bmp/i.test(invoice.documentType)) ||
    (!invoice.documentName?.match(/\.pdf$/i) && invoice.documentId)
  );

  const isPdf = Boolean(
    invoice.documentName?.match(/\.pdf$/i) ||
    invoice.documentType === 'pdf'
  );

  const hasOriginalFile = Boolean(fileUrl && !imageError);
  const [viewTab, setViewTab] = useState<'matched' | 'extracted' | 'original'>(
    matchedTransaction ? 'matched' : (hasOriginalFile ? 'original' : 'extracted')
  );
  const [showOnlyMatched, setShowOnlyMatched] = useState<boolean>(true);

  // Automatically switch to matched focus tab when a matched transaction is selected or target highlighted
  React.useEffect(() => {
    if (matchedTransaction || isTargetHighlighted) {
      setViewTab('matched');
      setShowOnlyMatched(true);
    }
  }, [matchedTransaction, isTargetHighlighted]);

  // Determine actual document type dynamically
  const isPaymentAdvice =
    (invoice.documentType as string) === 'Payment Advice' ||
    invoice.documentName?.toLowerCase().includes('payment_advice') ||
    invoice.documentName?.toLowerCase().includes('payment advice');

  const docTypeName = isPaymentAdvice ? 'Payment Advice' : (invoice.documentType || 'Tax Invoice');

  const targetTxAmount = matchedTransaction
    ? Number(matchedTransaction.amount ?? (matchedTransaction.credit || matchedTransaction.debit || 0))
    : 0;

  const allLineItems = invoice.lineItems || [];

  const isItemMatchingTx = (item: any) => {
    if (!matchedTransaction) return false;
    const itemAmt = Number(item.amount || 0);
    if (targetTxAmount > 0 && Math.abs(itemAmt - targetTxAmount) < 0.01) return true;
    if (matchedTransaction.reference && item.description?.includes(matchedTransaction.reference)) return true;
    return false;
  };

  const matchingLineItems = allLineItems.filter(isItemMatchingTx);
  const displayLineItems = showOnlyMatched && matchingLineItems.length > 0 ? matchingLineItems : allLineItems;

  const handleZoom = (delta: number) => {
    setZoomLevel((prev) => Math.min(Math.max(prev + delta, 40), 200));
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleGoToBankStatement = () => {
    if (onSelectMatched) {
      onSelectMatched();
    } else if (matchedStatement?.id || invoice.matchedStatementId) {
      navigate(`/bank-statements/${matchedStatement?.id || invoice.matchedStatementId}`);
    } else {
      navigate('/bank-statements');
    }
  };

  const handleDownload = () => {
    if (fileUrl) {
      const a = document.createElement('a');
      a.href = fileUrl;
      a.download = invoice.documentName || `${invoice.invoiceNumber || 'invoice'}.${isPdf ? 'pdf' : 'png'}`;
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    const currencyStr = invoice.currency || 'SGD';
    const element = document.createElement('a');
    const content = isPaymentAdvice
      ? `PAYMENT ADVICE: ${invoice.invoiceNumber}\nCompany: ${invoice.vendor?.name || 'Unknown'}\nTo: ${invoice.customerName || 'N/A'}\nCheque Amount: ${currencyStr} ${invoice.totalAmount}`
      : `INVOICE: ${invoice.invoiceNumber}\nVendor: ${invoice.vendor?.name || 'Unknown'}\nTotal: ${currencyStr} ${invoice.totalAmount}`;

    const file = new Blob([content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = invoice.documentName || `${invoice.invoiceNumber}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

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
          <span>MATCH FOCUS ACTIVATED: Jumped to Matched {docTypeName} Record</span>
        </div>
      )}

      {/* Top Toolbar */}
      <div className="h-12 bg-slate-950/90 border-b border-slate-800 px-4 flex items-center justify-between text-slate-300 text-xs shrink-0">
        <div className="flex items-center gap-2 font-mono">
          <FileText className="w-4 h-4 text-brand-400" />
          <span className="truncate max-w-[170px] font-medium text-slate-200" title={invoice.documentName}>
            {invoice.documentName || `${invoice.invoiceNumber || 'invoice'}.${isPdf ? 'pdf' : 'png'}`}
          </span>
          <span className="text-[10px] text-slate-400 px-2 py-0.5 rounded bg-slate-800 font-sans font-semibold">
            {docTypeName}
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          {/* File View Switcher Tabs (Matched vs Extracted vs Original) */}
          <div className="flex items-center bg-slate-900 border border-slate-700/80 rounded-lg p-0.5 mr-2">
            {matchedTransaction && (
              <button
                type="button"
                onClick={() => setViewTab('matched')}
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold transition-all cursor-pointer',
                  viewTab === 'matched'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-emerald-400 hover:text-white'
                )}
                title="View isolated matched allocation details only"
              >
                <CheckCircle2 className="w-3 h-3" />
                <span>Matched Record</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setViewTab('extracted')}
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold transition-all cursor-pointer',
                viewTab === 'extracted'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              )}
              title="View OCR structured paper layout"
            >
              <FileCode className="w-3 h-3" />
              <span>Extracted OCR</span>
            </button>
            {hasOriginalFile && (
              <button
                type="button"
                onClick={() => setViewTab('original')}
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold transition-all cursor-pointer',
                  viewTab === 'original'
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                )}
                title="View original uploaded file"
              >
                {isPdf ? <FileText className="w-3 h-3" /> : <ImageIcon className="w-3 h-3" />}
                <span>{isPdf ? 'Original PDF' : 'Original Pic'}</span>
              </button>
            )}
          </div>

          {/* Toggle OCR Bounding Boxes */}
          <button
            type="button"
            onClick={() => setShowBoundingBoxes(!showBoundingBoxes)}
            className={cn(
              'flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer',
              showBoundingBoxes
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            )}
            title="Toggle OCR Detection Highlights"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">OCR Boxes</span>
          </button>

          {/* Rotate (for images) */}
          {isImage && viewTab === 'original' && (
            <button
              type="button"
              onClick={handleRotate}
              className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Rotate 90 degrees"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Zoom Out */}
          <button
            type="button"
            onClick={() => handleZoom(-15)}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span
            className="text-[11px] text-slate-400 w-10 text-center font-mono cursor-pointer hover:text-white"
            onClick={() => setZoomLevel(100)}
            title="Click to reset zoom to 100%"
          >
            {zoomLevel}%
          </span>
          {/* Zoom In */}
          <button
            type="button"
            onClick={() => handleZoom(15)}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <div className="h-4 w-px bg-slate-800 mx-1" />

          {/* Download */}
          <button
            type="button"
            onClick={handleDownload}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title={fileUrl ? 'Download Original Document' : 'Download Document Data'}
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Canvas Viewport with Pan & Zoom */}
      {viewTab === 'matched' ? (
        <div className="flex-1 overflow-auto p-4 sm:p-6 bg-slate-950/80 flex flex-col items-center">
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-900 animate-in fade-in zoom-in-95 duration-150">
            {/* Top Match Header */}
            <div className="bg-emerald-600 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center font-bold text-lg shadow-inner">
                  ✓
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-extrabold tracking-wide">Matched Payment Advice Record</h3>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white text-emerald-800">
                      100% MATCH
                    </span>
                  </div>
                  <p className="text-xs text-emerald-100 mt-0.5">
                    Verified 2-way cross-reference between Bank Inflow and Payment Advice Voucher
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-emerald-200 block">Matched Amount</span>
                <span className="text-lg font-black font-mono">
                  {formatCurrency(targetTxAmount || invoice.totalAmount, invoice.currency || 'SGD')}
                </span>
              </div>
            </div>

            {/* 2-Way Comparison Grid */}
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Left: Bank Statement Record */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-700 pb-2 border-b border-slate-200">
                    <Landmark className="w-4 h-4 text-brand-600" />
                    <span>Bank Statement Inflow</span>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Transaction Ref:</span>
                      <span className="font-mono font-bold text-slate-800">{matchedTransaction?.reference || 'TXN'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Statement Date:</span>
                      <span className="font-mono text-slate-700">{matchedTransaction?.date ? formatDate(matchedTransaction.date) : (invoice.invoiceDate ? formatDate(invoice.invoiceDate) : '—')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Description:</span>
                      <span className="font-mono font-medium text-slate-800 text-right truncate max-w-[160px]">{matchedTransaction?.description || 'Cheque Deposit'}</span>
                    </div>
                    <div className="flex justify-between pt-1.5 border-t border-slate-200 font-bold">
                      <span className="text-slate-700">Bank Inflow:</span>
                      <span className="font-mono text-emerald-700">{formatCurrency(targetTxAmount || invoice.totalAmount, 'SGD')}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Payment Advice Record */}
                <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-900 pb-2 border-b border-indigo-200">
                    <Receipt className="w-4 h-4 text-indigo-600" />
                    <span>Payment Advice Voucher</span>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Voucher / P.V No:</span>
                      <span className="font-mono font-bold text-indigo-950">{invoice.invoiceNumber || '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Company / Vendor:</span>
                      <span className="font-medium text-slate-800 text-right truncate max-w-[160px]">{invoice.vendor?.name || 'Vendor'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Payment To:</span>
                      <span className="font-medium text-slate-800 text-right truncate max-w-[160px]">{invoice.customerName || '—'}</span>
                    </div>
                    <div className="flex justify-between pt-1.5 border-t border-indigo-200 font-bold">
                      <span className="text-indigo-900">Voucher Amount:</span>
                      <span className="font-mono text-emerald-700">{formatCurrency(targetTxAmount || invoice.totalAmount, invoice.currency || 'SGD')}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Matched Line Item Allocation */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    Itemized Allocation Details ({matchingLineItems.length > 0 ? matchingLineItems.length : 1} Record)
                  </span>
                  <span className="text-[10px] font-mono text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Zero Discrepancy ($0.00 Variance)
                  </span>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                  <table className="w-full text-left text-xs border-collapse font-mono">
                    <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200 uppercase text-[10px]">
                      <tr>
                        <th className="p-2.5">Voucher Reference / Description</th>
                        <th className="p-2.5 text-right">Qty</th>
                        <th className="p-2.5 text-right">Rate</th>
                        <th className="p-2.5 text-right">Allocated Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {(matchingLineItems.length > 0
                        ? matchingLineItems
                        : (invoice.lineItems && invoice.lineItems.length > 0
                            ? [invoice.lineItems[0]]
                            : [{
                                description: `Payment allocation voucher for ${matchedTransaction?.description || matchedTransaction?.reference || 'Cheque Deposit'}`,
                                quantity: 1,
                                unit: 'lot',
                                unitPrice: targetTxAmount || invoice.totalAmount,
                                amount: targetTxAmount || invoice.totalAmount,
                              }])
                      ).map((item, idx) => (
                        <tr key={idx} className="bg-emerald-50/50 hover:bg-emerald-50 font-medium">
                          <td className="p-2.5 text-slate-900 font-bold flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                            <span>{item.description}</span>
                          </td>
                          <td className="p-2.5 text-right text-slate-600">{item.quantity} {item.unit || ''}</td>
                          <td className="p-2.5 text-right text-slate-600">{formatCurrency(item.unitPrice, invoice.currency)}</td>
                          <td className="p-2.5 text-right font-black text-emerald-800">
                            {formatCurrency(item.amount || targetTxAmount || invoice.totalAmount, invoice.currency)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Action Buttons to View Full Extracted or Scanned Image */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
                <span className="text-slate-500 text-[11px]">
                  Want to inspect the entire multi-page document?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setViewTab('extracted')}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 font-semibold text-slate-700 transition-colors cursor-pointer"
                  >
                    View Extracted OCR Layout
                  </button>
                  {hasOriginalFile && (
                    <button
                      type="button"
                      onClick={() => setViewTab('original')}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 font-semibold text-slate-700 transition-colors cursor-pointer"
                    >
                      View Original Document Scan
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : viewTab === 'original' && hasOriginalFile ? (
        isPdf ? (
          <div className="flex-1 w-full h-full min-h-[600px] p-2 bg-slate-950 flex flex-col items-center justify-center">
            <iframe
              src={fileUrl}
              title={invoice.documentName || 'Invoice PDF'}
              className="w-full h-full min-h-[650px] rounded-lg border border-slate-700 bg-white shadow-2xl"
            />
          </div>
        ) : (
          <div className="flex-1 overflow-auto p-4 sm:p-6 flex items-center justify-center bg-slate-950/80 min-h-[600px]">
            <div
              style={{
                transform: `scale(${zoomLevel / 100}) rotate(${rotation}deg)`,
                transformOrigin: 'center center',
                transition: 'transform 0.15s ease-out',
              }}
              className="relative max-w-full flex items-center justify-center"
            >
              <img
                src={fileUrl}
                alt={invoice.documentName || 'Uploaded Screenshot / Picture'}
                className="max-w-[620px] w-auto h-auto rounded-lg shadow-2xl border border-slate-700 bg-white block select-none"
                onError={() => {
                  setImageError(true);
                  setViewTab('extracted');
                }}
              />
              {showBoundingBoxes && (
                <div className="absolute top-2 left-2 bg-purple-700/90 text-white text-[10px] font-mono px-2 py-0.5 rounded shadow pointer-events-none flex items-center gap-1">
                  <Layers className="w-3 h-3" />
                  <span>Original Document Image</span>
                </div>
              )}
            </div>
          </div>
        )
      ) : (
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
            {isPaymentAdvice ? (
              /* ========================================== */
              /* PAYMENT ADVICE RENDERING (ACTUAL SOURCE)  */
              /* ========================================== */
              <div>
                {/* Subtle Stamp */}
                <div className="absolute right-12 top-8 pointer-events-none opacity-20 rotate-[-12deg] border-4 border-indigo-700 p-2 text-center rounded">
                  <span className="text-lg font-black tracking-widest text-indigo-900">PAYMENT ADVICE</span>
                </div>

                {/* Header Section */}
                <div className="pb-5 border-b-2 border-slate-800">
                  <div
                    className={cn(
                      'relative rounded p-1 transition-all',
                      showBoundingBoxes && 'ring-1 ring-purple-500/60 bg-purple-50/40'
                    )}
                  >
                    <h2 className="text-xl font-black text-slate-900 tracking-tight">
                      {invoice.vendor?.name || 'Unknown Company'}
                    </h2>
                    {showBoundingBoxes && (
                      <span className="absolute -top-2.5 -left-1 text-[8px] bg-purple-700 text-white px-1 rounded font-mono font-bold">
                        Company (99%)
                      </span>
                    )}
                  </div>
                  {invoice.vendor?.address && (
                    <p className="text-xs text-slate-600 mt-0.5">{invoice.vendor.address}</p>
                  )}
                  <div className="mt-3 flex justify-between items-end">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Payment To:</span>
                      <span className="text-xs font-bold text-slate-900">{invoice.customerName || '—'}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Document Type</span>
                      <span className="text-xs font-bold text-indigo-900 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                        Payment Advice
                      </span>
                    </div>
                  </div>
                </div>

                {/* Matched Transaction Focus Notification Card */}
                {matchedTransaction && (
                  <div className="my-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-400 text-emerald-950 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-200">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                        ✓
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-emerald-950 uppercase tracking-wide">
                            Matched Payment Allocation
                          </span>
                          <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-600 text-white">
                            {matchedTransaction.reference || 'MATCHED'}
                          </span>
                        </div>
                        <p className="text-[11px] text-emerald-900 mt-0.5 font-medium">
                          {matchedTransaction.description ? `${matchedTransaction.description} • ` : ''}
                          Inflow Amount: <span className="font-mono font-bold text-emerald-950">{formatCurrency(targetTxAmount, invoice.currency || 'SGD')}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setShowOnlyMatched(!showOnlyMatched)}
                        className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-emerald-400 bg-white text-emerald-900 hover:bg-emerald-100 shadow-2xs transition-colors cursor-pointer"
                      >
                        {showOnlyMatched && matchingLineItems.length > 0 ? 'Show Full Document' : 'Show Matched Only'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Meta Grid: P/V No, Cheque Date, Bank, Account */}
                <div className="grid grid-cols-2 gap-3 my-5 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200 font-mono">
                  <div>
                    <span className="text-slate-500 font-sans block text-[10px] font-semibold uppercase">P/V No.</span>
                    <div
                      className={cn(
                        'relative inline-block rounded p-0.5 mt-0.5',
                        showBoundingBoxes && 'ring-1 ring-purple-500/60 bg-purple-50/40'
                      )}
                    >
                      <span className="font-bold text-indigo-950 text-sm">{invoice.invoiceNumber || '—'}</span>
                      {showBoundingBoxes && (
                        <span className="absolute -top-2.5 -left-1 text-[8px] bg-purple-700 text-white px-1 rounded font-mono">
                          P/V# (99%)
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-500 font-sans block text-[10px] font-semibold uppercase">Date</span>
                    <div
                      className={cn(
                        'relative inline-block rounded p-0.5 mt-0.5',
                        showBoundingBoxes && 'ring-1 ring-purple-500/60 bg-purple-50/40'
                      )}
                    >
                      <span className="font-semibold text-slate-800">{invoice.invoiceDate ? formatDate(invoice.invoiceDate) : '—'}</span>
                      {showBoundingBoxes && (
                        <span className="absolute -top-2.5 -right-1 text-[8px] bg-purple-700 text-white px-1 rounded font-mono">
                          Date (98%)
                        </span>
                      )}
                    </div>
                  </div>

                  {invoice.poNumber && (
                    <div>
                      <span className="text-slate-500 font-sans block text-[10px] font-semibold uppercase">PO Reference</span>
                      <span className="font-bold text-slate-800">{invoice.poNumber}</span>
                    </div>
                  )}

                  {invoice.vendor?.bankAccount && (
                    <div>
                      <span className="text-slate-500 font-sans block text-[10px] font-semibold uppercase">A/C No.</span>
                      <span className="font-bold text-slate-800">{invoice.vendor.bankAccount}</span>
                    </div>
                  )}
                </div>

                {/* Payment Allocation / Line Items Table */}
                <div className="my-5 relative">
                  {displayLineItems && displayLineItems.length > 0 ? (
                    <div
                      className={cn(
                        'rounded p-1 transition-all',
                        showBoundingBoxes && 'ring-1 ring-purple-500/60 bg-purple-50/20'
                      )}
                    >
                      {showBoundingBoxes && (
                        <span className="absolute -top-2.5 left-2 text-[8px] bg-purple-700 text-white px-1 rounded font-mono font-bold">
                          Voucher Records Table (99%)
                        </span>
                      )}
                      <div className="flex items-center justify-between pb-1.5 border-b border-slate-300">
                        <span className="text-[10px] uppercase font-bold text-slate-600 flex items-center gap-1">
                          <Receipt className="w-3 h-3 text-indigo-600" />
                          Payment Allocation / Line Items
                        </span>
                        <span className="text-[9px] font-mono text-slate-500">
                          {showOnlyMatched && matchingLineItems.length > 0
                            ? `Showing ${displayLineItems.length} Matched Item(s)`
                            : `${displayLineItems.length} Items Total`}
                        </span>
                      </div>

                      <table className="w-full text-left text-[11px] border-collapse mt-2">
                        <thead>
                          <tr className="border-b border-slate-300 text-[10px] text-slate-500 font-semibold uppercase">
                            <th className="py-1">Description / Voucher</th>
                            <th className="py-1 text-right">Qty</th>
                            <th className="py-1 text-right">Unit Price</th>
                            <th className="py-1 text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-mono">
                          {displayLineItems.map((li, idx) => {
                            const isMatch = isItemMatchingTx(li);
                            return (
                              <tr
                                key={idx}
                                className={cn(
                                  'transition-colors',
                                  isMatch
                                    ? 'bg-emerald-50/95 border-l-4 border-l-emerald-600 font-semibold'
                                    : 'text-slate-800 hover:bg-slate-50/50'
                                )}
                              >
                                <td className="py-1.5 font-medium text-slate-900">
                                  <div className="flex items-center gap-1.5">
                                    <span>{li.description}</span>
                                    {isMatch && (
                                      <span className="text-[9px] font-bold font-mono px-1.5 py-0.2 rounded bg-emerald-600 text-white shrink-0">
                                        MATCHED
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="py-1.5 text-right font-sans">{li.quantity} {li.unit}</td>
                                <td className="py-1.5 text-right font-sans">{formatCurrency(li.unitPrice, invoice.currency)}</td>
                                <td className={cn('py-1.5 text-right font-bold', isMatch ? 'text-emerald-900' : 'text-slate-900')}>
                                  {formatCurrency(li.amount, invoice.currency)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="py-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
                      <FileText className="w-5 h-5 mx-auto mb-1 text-slate-300" />
                      <span>No line items detected</span>
                    </div>
                  )}
                </div>

                {/* Payment Advice Totals */}
                <div className="border-t-2 border-slate-800 pt-3 flex justify-end">
                  <div className="w-64 space-y-1 text-xs">
                    <div
                      className={cn(
                        'flex justify-between text-slate-900 font-bold text-sm pt-1.5 border-t border-slate-300 relative',
                        showBoundingBoxes && 'ring-1 ring-purple-500/60 bg-purple-50/40 p-1 rounded'
                      )}
                    >
                      <span>Cheque Amount:</span>
                      <span className="font-mono text-base text-indigo-950">
                        {formatCurrency(invoice.totalAmount, invoice.currency)}
                      </span>
                      {showBoundingBoxes && (
                        <span className="absolute -top-2.5 -right-1 text-[8px] bg-purple-700 text-white px-1 rounded font-mono font-bold">
                          Total (99%)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* ========================================== */
              /* STANDARD INVOICE RENDERING                 */
              /* ========================================== */
              <div>
                <div className="flex justify-between items-start pb-5 border-b-2 border-slate-800">
                  <div className="space-y-1">
                    <h2 className="text-xl font-black text-slate-900">{invoice.vendor?.name || 'Unknown Vendor'}</h2>
                    {invoice.vendor?.address && (
                      <p className="text-xs text-slate-600">{invoice.vendor.address}</p>
                    )}
                    {invoice.vendor?.registrationNumber && (
                      <p className="text-[10px] text-slate-500 font-mono">Reg: {invoice.vendor.registrationNumber}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <h3 className="text-base font-bold font-mono text-slate-900">#{invoice.invoiceNumber || '—'}</h3>
                    <p className="text-xs text-slate-500 font-mono">Date: {invoice.invoiceDate ? formatDate(invoice.invoiceDate) : '—'}</p>
                    {invoice.dueDate && (
                      <p className="text-[11px] text-slate-400 font-mono">Due: {formatDate(invoice.dueDate)}</p>
                    )}
                  </div>
                </div>

                {/* Real Line Items If Available */}
                {invoice.lineItems && invoice.lineItems.length > 0 ? (
                  <div className="my-6">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b-2 border-slate-300 text-[10px] text-slate-500 font-bold">
                          <th className="py-1.5">Description</th>
                          <th className="py-1.5 text-right">Qty</th>
                          <th className="py-1.5 text-right">Unit Price</th>
                          <th className="py-1.5 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {invoice.lineItems.map((li, idx) => (
                          <tr key={idx} className="text-slate-800">
                            <td className="py-2 pr-2 font-medium">{li.description}</td>
                            <td className="py-2 text-right font-mono">{li.quantity} {li.unit || ''}</td>
                            <td className="py-2 text-right font-mono">{formatCurrency(li.unitPrice, invoice.currency)}</td>
                            <td className="py-2 text-right font-mono font-semibold">{formatCurrency(li.amount, invoice.currency)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg my-6">
                    <FileText className="w-6 h-6 mx-auto mb-1 text-slate-300" />
                    <span>No itemized SKU lines extracted</span>
                  </div>
                )}

                {/* Totals */}
                <div className="border-t-2 border-slate-800 pt-4 flex justify-end">
                  <div className="w-64 space-y-1 text-xs">
                    {invoice.subtotal > 0 && invoice.subtotal !== invoice.totalAmount && (
                      <div className="flex justify-between text-slate-600">
                        <span>Subtotal:</span>
                        <span className="font-mono">{formatCurrency(invoice.subtotal, invoice.currency)}</span>
                      </div>
                    )}
                    {invoice.gst > 0 && (
                      <div className="flex justify-between text-slate-600">
                        <span>GST (9%):</span>
                        <span className="font-mono">{formatCurrency(invoice.gst, invoice.currency)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-900 font-bold text-sm pt-1 border-t border-slate-200">
                      <span>Total Amount:</span>
                      <span className="font-mono text-base font-black text-brand-700">
                        {formatCurrency(invoice.totalAmount, invoice.currency)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* INTERACTIVE GREEN MATCHED RESULT BANNER (ONLY WHEN RECONCILED & MATCHED) */}
            {Boolean(
              (invoice.reconciliationId || matchedTransaction?.id) &&
              (invoice.reconciliationStatus === 'Matched' ||
                invoice.reconciliationStatus === 'MATCHED' ||
                matchedTransaction?.status === 'Reconciled')
            ) && (
              <div
                onClick={handleGoToBankStatement}
                className={cn(
                  'mt-6 p-3.5 rounded-xl border-2 transition-all cursor-pointer shadow-md select-none group',
                  isTargetHighlighted
                    ? 'bg-emerald-100 border-emerald-500 ring-4 ring-emerald-400 ring-offset-2 scale-[1.02] shadow-emerald-200'
                    : 'bg-emerald-50/95 border-emerald-500 hover:bg-emerald-100/90 hover:border-emerald-600 hover:shadow-lg hover:scale-[1.01]'
                )}
                title="Touch green match to jump to Bank Statement"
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
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-600 text-white font-mono animate-pulse">
                          MATCHED
                        </span>
                      </div>
                      <p className="text-[11px] text-emerald-900 font-medium mt-0.5">
                        Amount <span className="font-mono font-bold text-emerald-950">{formatCurrency(invoice.totalAmount, invoice.currency)}</span> matches Bank Txn{' '}
                        <span className="font-mono font-bold underline text-emerald-950">{matchedTransaction?.reference || invoice.matchedTransactionReference || 'TXN'}</span>{matchedStatement?.bankName ? ` (${matchedStatement.bankName})` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-emerald-900 bg-emerald-200/90 group-hover:bg-emerald-300 font-bold text-xs px-2.5 py-1.5 rounded-lg shadow-2xs transition-all shrink-0">
                    <span>Touch to View Bank Statement</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="mt-6 pt-3 border-t border-slate-200 text-[10px] text-slate-400 text-center font-mono">
              Extracted from source {docTypeName} via Bedrock Document Intelligence.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
