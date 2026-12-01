import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  FileText,
  AlertTriangle,
  Sparkles,
  Layers,
} from 'lucide-react';
import { useToast } from '../../components/common/ToastContext';
import {
  WorkflowInvoiceItem,
  PROJECT_BUDGET_STATUS,
  loadWorkflowInvoices,
  saveWorkflowInvoices,
  getUploadedFileUrl,
} from '../../mocks/invoiceWorkflowStore';

export const InvoiceReviewPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const { showToast } = useToast();

  const [allInvoices, setAllInvoices] = useState<WorkflowInvoiceItem[]>(() =>
    loadWorkflowInvoices()
  );

  const initialSelected = useMemo(() => {
    if (id) {
      const match = allInvoices.find((inv) => inv.id === id);
      if (match) return match;
    }
    return (
      allInvoices.find((inv) => inv.status === 'Pending Review') || allInvoices[0]
    );
  }, [id, allInvoices]);

  const [selectedId, setSelectedId] = useState<string>(initialSelected?.id || 'inv-1');

  const currentInvoice = useMemo(
    () => allInvoices.find((inv) => inv.id === selectedId) || allInvoices[0],
    [allInvoices, selectedId]
  );

  const [invoiceNumber, setInvoiceNumber] = useState(currentInvoice?.invoiceNumber || '');
  const [invoiceDate, setInvoiceDate] = useState(currentInvoice?.invoiceDate || '');
  const [poNumber, setPoNumber] = useState(currentInvoice?.poNumber || '');
  const [doReference, setDoReference] = useState(currentInvoice?.doReference || '');
  const [vendorName, setVendorName] = useState(currentInvoice?.vendorName || '');
  const [invoiceAmount, setInvoiceAmount] = useState(
    currentInvoice ? currentInvoice.amount.toFixed(2) : '0.00'
  );
  const [project, setProject] = useState(
    currentInvoice?.project || 'TG Melt-Shop Operations'
  );
  const [costCenter, setCostCenter] = useState(
    currentInvoice?.costCenter || 'CC-4102 Melt-Shop Operations'
  );
  const [glAccount, setGlAccount] = useState(
    currentInvoice?.glAccount || '6120 • Industrial Gas & Consumables'
  );
  const [reviewComment, setReviewComment] = useState(
    currentInvoice?.reviewComment || ''
  );
  const uploadedFileUrl = currentInvoice ? getUploadedFileUrl(currentInvoice.id) : undefined;
  const [viewerMode, setViewerMode] = useState<'original' | 'summary'>(
    uploadedFileUrl ? 'original' : 'summary'
  );

  useEffect(() => {
    if (!currentInvoice) return;
    setInvoiceNumber(currentInvoice.invoiceNumber);
    setInvoiceDate(currentInvoice.invoiceDate);
    setPoNumber(currentInvoice.poNumber);
    setDoReference(currentInvoice.doReference);
    setVendorName(currentInvoice.vendorName);
    setInvoiceAmount(currentInvoice.amount.toFixed(2));
    setProject(currentInvoice.project);
    setCostCenter(currentInvoice.costCenter);
    setGlAccount(currentInvoice.glAccount);
    setReviewComment(currentInvoice.reviewComment || '');
    setViewerMode(getUploadedFileUrl(currentInvoice.id) ? 'original' : 'summary');
  }, [currentInvoice]);

  const persistUpdate = (
    patch: Partial<WorkflowInvoiceItem>,
    toastTitle: string,
    toastDesc: string,
    navigateBack: boolean = false
  ) => {
    const parsedAmt = parseFloat(invoiceAmount.replace(/,/g, '')) || currentInvoice.amount;
    const gstRate = currentInvoice.gstRate ?? 9;
    const subtotal = +(parsedAmt / (1 + gstRate / 100)).toFixed(2);
    const gstAmount = +(parsedAmt - subtotal).toFixed(2);

    const updated = allInvoices.map((inv) =>
      inv.id === currentInvoice.id
        ? {
            ...inv,
            invoiceNumber,
            invoiceDate,
            poNumber,
            doReference,
            vendorName,
            subtotal,
            gstAmount,
            amount: parsedAmt,
            project,
            costCenter,
            glAccount,
            reviewComment,
            ...patch,
          }
        : inv
    );
    setAllInvoices(updated);
    saveWorkflowInvoices(updated);
    showToast('success', toastTitle, toastDesc);
    if (navigateBack) {
      setTimeout(() => navigate('/invoices/upload'), 500);
    }
  };

  const handleSaveEdits = () => {
    persistUpdate({}, 'Edits Saved', `Updated extracted fields for ${currentInvoice.fileName}.`);
  };

  const handleApprove = () => {
    persistUpdate(
      { status: 'Approved' },
      'Invoice Approved',
      `${invoiceNumber} (${vendorName}) approved and posted to ${project}.`,
      true
    );
  };

  const handleReject = () => {
    if (!reviewComment.trim()) {
      showToast(
        'error',
        'Review Comment Required',
        'Please enter a reason in Review Comment before rejecting.'
      );
      return;
    }
    persistUpdate(
      { status: 'Rejected' },
      'Invoice Rejected',
      `${invoiceNumber} marked as Rejected.`,
      true
    );
  };

  if (!currentInvoice) return null;

  const budgetInfo = PROJECT_BUDGET_STATUS[project];
  const numericAmount = parseFloat(invoiceAmount.replace(/,/g, '')) || 0;
  const gstRate = currentInvoice.gstRate ?? 9;
  const subtotal = numericAmount / (1 + gstRate / 100);
  const tax = numericAmount - subtotal;

  return (
    <div className="w-full bg-white dark:bg-[#0f1117] min-h-[calc(100vh-4rem)] p-3 sm:p-4 lg:p-5 font-sans transition-colors duration-200">
      <div className="w-full flex flex-col gap-4">
        {/* Top Header Bar */}
        <div className="bg-white/95 dark:bg-[#181b24] rounded-2xl p-4 sm:p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/invoices/upload')}
              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Invoice Review
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {currentInvoice.fileName} &middot; Uploaded {currentInvoice.uploadDate}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              aria-label="Select Invoice"
              className="text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f1117] text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 cursor-pointer"
            >
              {allInvoices.map((inv) => (
                <option key={inv.id} value={inv.id}>
                  {inv.fileName} (S${inv.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })})
                </option>
              ))}
            </select>

            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                currentInvoice.status === 'Approved'
                  ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                  : currentInvoice.status === 'Rejected'
                    ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300'
                    : 'bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300'
              }`}
            >
              {currentInvoice.status}
            </span>
          </div>
        </div>

        {/* 2-Column Split View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Column: Document Preview */}
          <div className="lg:col-span-6 bg-white/95 dark:bg-[#181b24] rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden flex flex-col">
            <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/60 dark:bg-[#1e2230]">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                <span className="text-xs font-bold text-slate-800 dark:text-white truncate">
                  {currentInvoice.fileName}
                </span>
              </div>

              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-800 shrink-0">
                <button
                  type="button"
                  onClick={() => setViewerMode('original')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                    viewerMode === 'original'
                      ? 'bg-purple-700 text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Original
                </button>
                <button
                  type="button"
                  onClick={() => setViewerMode('summary')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                    viewerMode === 'summary'
                      ? 'bg-purple-700 text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Summary
                </button>
              </div>
            </div>

            <div className="px-5 py-2 bg-purple-50/60 dark:bg-purple-950/20 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-[11px] text-purple-800 dark:text-purple-300 font-medium">
              <div className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 shrink-0" />
                <span>Packet: {currentInvoice.packetSummary}</span>
              </div>
              <span className="font-mono text-slate-500 dark:text-slate-400 shrink-0">
                {currentInvoice.fileSize}
              </span>
            </div>

            {viewerMode === 'original' ? (
              uploadedFileUrl ? (
                currentInvoice.fileType === 'PDF' ? (
                  <iframe
                    src={uploadedFileUrl}
                    title={currentInvoice.fileName}
                    className="w-full h-[560px] border-0 bg-white"
                  />
                ) : (
                  <div className="p-4 bg-slate-100/70 dark:bg-[#0f1117] flex items-center justify-center min-h-[560px]">
                    <img
                      src={uploadedFileUrl}
                      alt={currentInvoice.fileName}
                      className="max-h-[540px] w-auto object-contain rounded-lg shadow-sm"
                    />
                  </div>
                )
              ) : (
                <div className="p-8 bg-slate-100/70 dark:bg-[#0f1117]/80 flex flex-col items-center justify-center text-center min-h-[500px] gap-3">
                  <FileText className="w-10 h-10 text-slate-400" />
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-white">
                      Sample Invoice (No local PDF attached)
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
                      Upload a real PDF or image on the Upload Invoice page to view the original document here, or switch to Summary view.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewerMode('summary')}
                    className="px-3.5 py-1.5 rounded-lg bg-purple-700 text-white text-xs font-bold cursor-pointer"
                  >
                    View Extracted Summary
                  </button>
                </div>
              )
            ) : (
            <div className="p-6 bg-slate-100/70 dark:bg-[#0f1117]/80 flex items-center justify-center min-h-[500px]">
              <div className="w-full max-w-md bg-white dark:bg-[#181b24] rounded-xl shadow-md p-6 border border-slate-200/80 dark:border-slate-800 space-y-5">
                <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {vendorName}
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      PO: <span className="font-mono font-semibold">{poNumber}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 px-2 py-0.5 rounded uppercase tracking-wider">
                      Tax Invoice
                    </span>
                    <p className="text-xs font-mono font-bold text-slate-800 dark:text-white mt-1.5">
                      {invoiceNumber}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">
                      Billed To
                    </span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                      NatSteel Holdings Pte Ltd
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      DO / Ref: {doReference}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">
                      Invoice Date
                    </span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 font-mono">
                      {invoiceDate}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Due: {currentInvoice.dueDate}
                    </p>
                  </div>
                </div>

                <div className="border-t border-b border-slate-100 dark:border-slate-800 py-3 space-y-2 text-xs">
                  <div className="flex justify-between font-semibold text-slate-400 text-[10px] uppercase">
                    <span>Description</span>
                    <span>Amount (SGD)</span>
                  </div>
                  <div className="flex justify-between gap-3 text-slate-800 dark:text-slate-200">
                    <span className="text-[11px]">{currentInvoice.lineDescription}</span>
                    <span className="font-mono font-semibold shrink-0">
                      S${subtotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>GST ({gstRate}%)</span>
                    <span className="font-mono">
                      S${tax.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    Total Incl. GST
                  </span>
                  <span className="text-xl font-black font-mono text-slate-900 dark:text-white">
                    S${numericAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
            )}
          </div>

          {/* Right Column: Extracted Details & Approval Controls */}
          <div className="lg:col-span-6 bg-white/95 dark:bg-[#181b24] rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Extracted Bill Details
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Verify AI-parsed invoice data, PO/DO match, and FinOps budget allocation
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 text-[11px] font-mono font-bold">
                <Sparkles className="w-3 h-3" />
                {currentInvoice.confidence}% AI
              </span>
            </div>

            {budgetInfo && (
              <div
                className={`flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl text-xs border ${
                  budgetInfo.overBudget
                    ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300'
                    : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300'
                }`}
              >
                {budgetInfo.overBudget ? (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>
                  <strong>Budget Check ({project}):</strong> {budgetInfo.note}
                </span>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Invoice Number
                  </label>
                  <input
                    type="text"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono text-slate-900 dark:text-white bg-slate-50/70 dark:bg-[#0f1117]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Invoice Date
                  </label>
                  <input
                    type="date"
                    value={invoiceDate}
                    onChange={(e) => setInvoiceDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono text-slate-900 dark:text-white bg-slate-50/70 dark:bg-[#0f1117]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    PO / Contract Number
                  </label>
                  <input
                    type="text"
                    value={poNumber}
                    onChange={(e) => setPoNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono text-slate-900 dark:text-white bg-slate-50/70 dark:bg-[#0f1117]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    DO / Ticket Reference
                  </label>
                  <input
                    type="text"
                    value={doReference}
                    onChange={(e) => setDoReference(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono text-slate-900 dark:text-white bg-slate-50/70 dark:bg-[#0f1117]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Vendor Name
                  </label>
                  <input
                    type="text"
                    value={vendorName}
                    onChange={(e) => setVendorName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white bg-slate-50/70 dark:bg-[#0f1117]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Total Amount (SGD)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-mono">
                      S$
                    </span>
                    <input
                      type="text"
                      value={invoiceAmount}
                      onChange={(e) => setInvoiceAmount(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono font-bold text-slate-900 dark:text-white bg-slate-50/70 dark:bg-[#0f1117]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Project / Department
                  </label>
                  <select
                    value={project}
                    onChange={(e) => setProject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white bg-white dark:bg-[#0f1117]"
                  >
                    {Object.keys(PROJECT_BUDGET_STATUS).map((proj) => (
                      <option key={proj} value={proj}>
                        {proj}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Cost Center
                  </label>
                  <select
                    value={costCenter}
                    onChange={(e) => setCostCenter(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white bg-white dark:bg-[#0f1117]"
                  >
                    <option value="CC-4102 Melt-Shop Operations">CC-4102 Melt-Shop Operations</option>
                    <option value="CC-4310 Scrap & Recycling">CC-4310 Scrap &amp; Recycling</option>
                    <option value="CC-4501 CAPEX Fabrication">CC-4501 CAPEX Fabrication</option>
                    <option value="CC-4200 Marine & Logistics">CC-4200 Marine &amp; Logistics</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  GL Account
                </label>
                <select
                  value={glAccount}
                  onChange={(e) => setGlAccount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white bg-white dark:bg-[#0f1117]"
                >
                  <option value="6120 • Industrial Gas & Consumables">6120 • Industrial Gas &amp; Consumables</option>
                  <option value="6310 • Scrap Material & Crane Haulage">6310 • Scrap Material &amp; Crane Haulage</option>
                  <option value="6410 • CAPEX Tools & Fixture Installation">6410 • CAPEX Tools &amp; Fixture Installation</option>
                  <option value="6240 • Wharfage & Port Handling">6240 • Wharfage &amp; Port Handling</option>
                  <option value="6140 • Repair & Maintenance (Mechanical)">6140 • Repair &amp; Maintenance (Mechanical)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Review Comment (required when rejecting)
                </label>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Add a review note or rejection reason..."
                  rows={2}
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0f1117] text-slate-900 dark:text-white placeholder:text-slate-400 text-xs"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleSaveEdits}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Save Edits
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReject}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </button>

                <button
                  type="button"
                  onClick={handleApprove}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceReviewPage;
