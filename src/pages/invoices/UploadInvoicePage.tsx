import React, { useState, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileText,
  ExternalLink,
  Sparkles,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Eye,
  Pencil,
  XCircle,
} from 'lucide-react';
import { useToast } from '../../components/common/ToastContext';
import {
  WorkflowInvoiceItem,
  WorkflowInvoiceStatus,
  PROJECT_BUDGET_STATUS,
  loadWorkflowInvoices,
  saveWorkflowInvoices,
  createExtractedInvoiceFromFile,
  registerUploadedFileUrl,
} from '../../mocks/invoiceWorkflowStore';

export const UploadInvoicePage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [invoices, setInvoices] = useState<WorkflowInvoiceItem[]>(() =>
    loadWorkflowInvoices()
  );
  const [isDragging, setIsDragging] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'ALL' | WorkflowInvoiceStatus>('ALL');
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);

  const updateInvoices = (updater: (prev: WorkflowInvoiceItem[]) => WorkflowInvoiceItem[]) => {
    setInvoices((prev) => {
      const next = updater(prev);
      saveWorkflowInvoices(next);
      return next;
    });
  };

  const processFile = (file: File) => {
    setIsExtracting(true);
    setTimeout(() => {
      const extracted = createExtractedInvoiceFromFile(file);
      registerUploadedFileUrl(extracted.id, file);
      updateInvoices((prev) => [extracted, ...prev]);
      setActiveDraftId(extracted.id);
      setIsExtracting(false);
      showToast(
        'success',
        'AI Extraction Complete',
        `Extracted ${extracted.vendorName} (${extracted.invoiceNumber}) with ${extracted.confidence}% confidence.`
      );
    }, 550);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
      e.target.value = '';
    }
  };

  const activeDraft = useMemo(
    () => invoices.find((i) => i.id === activeDraftId) || null,
    [invoices, activeDraftId]
  );

  const handleDraftFieldChange = (
    id: string,
    field: keyof WorkflowInvoiceItem,
    value: string | number
  ) => {
    updateInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, [field]: value } : inv))
    );
  };

  const handleSubmitForReview = (id: string, openReviewAfter: boolean = false) => {
    updateInvoices((prev) =>
      prev.map((inv) =>
        inv.id === id ? { ...inv, status: 'Pending Review' } : inv
      )
    );
    showToast('success', 'Submitted for Review', 'Invoice routed to the review queue.');
    if (activeDraftId === id) {
      setActiveDraftId(null);
    }
    if (openReviewAfter) {
      navigate(`/invoices/${id}/review`);
    }
  };

  const filteredInvoices = useMemo(() => {
    if (statusFilter === 'ALL') return invoices;
    return invoices.filter((i) => i.status === statusFilter);
  }, [invoices, statusFilter]);

  const firstReviewTarget =
    invoices.find((i) => i.status === 'Pending Review') || invoices[0];

  const draftBudgetInfo = activeDraft
    ? PROJECT_BUDGET_STATUS[activeDraft.project]
    : undefined;

  return (
    <div className="w-full bg-white dark:bg-[#0f1117] min-h-[calc(100vh-4rem)] p-3 sm:p-4 lg:p-5 font-sans transition-colors duration-200">
      <div className="w-full flex flex-col gap-4">
        {/* Top Header */}
        <div className="bg-white/95 dark:bg-[#181b24] rounded-2xl p-4 sm:p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Upload Invoice
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Upload PDF or image bills for AI extraction, FinOps budget tagging, and controller review
            </p>
          </div>

          {firstReviewTarget && (
            <button
              type="button"
              onClick={() => navigate(`/invoices/${firstReviewTarget.id}/review`)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/60 text-xs font-bold border border-purple-200/70 dark:border-purple-800/50 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open Invoice Review
            </button>
          )}
        </div>

        {/* Upload Drop Zone */}
        <div className="bg-white/95 dark:bg-[#181b24] rounded-2xl p-4 sm:p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleFileDrop}
            className={`rounded-xl p-8 sm:p-10 border border-dashed transition-all flex flex-col items-center justify-center text-center ${
              isDragging
                ? 'border-purple-600 bg-purple-50/60 dark:bg-purple-950/20'
                : 'border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-[#0f1117]/60'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept=".pdf,.png,.jpg,.jpeg"
              className="hidden"
            />

            <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-950/70 flex items-center justify-center text-purple-700 dark:text-purple-300 mb-3 shadow-xs">
              {isExtracting ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <UploadCloud className="w-6 h-6" />
              )}
            </div>

            <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
              {isExtracting
                ? 'Extracting invoice fields & checking budget...'
                : 'Drag and drop invoice bill here'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
              Supports PDF, PNG, and JPG files · Powered by configured LLM provider
            </p>

            <button
              type="button"
              disabled={isExtracting}
              onClick={() => fileInputRef.current?.click()}
              className="px-5 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold shadow-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <FileText className="w-3.5 h-3.5" />
              Browse Files
            </button>
          </div>
        </div>

        {/* AI Extraction & Budget Tagging Preview Panel */}
        {activeDraft && (
          <div className="bg-white/95 dark:bg-[#181b24] rounded-2xl p-5 border-2 border-purple-300/80 dark:border-purple-800/70 shadow-sm flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    AI Extraction &amp; FinOps Tagging — {activeDraft.fileName}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Verify extracted bill fields and project allocation before submitting for review
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-mono font-bold">
                {activeDraft.confidence}% AI Confidence
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Vendor Name
                </label>
                <input
                  type="text"
                  value={activeDraft.vendorName}
                  onChange={(e) =>
                    handleDraftFieldChange(activeDraft.id, 'vendorName', e.target.value)
                  }
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0f1117] px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Invoice #
                </label>
                <input
                  type="text"
                  value={activeDraft.invoiceNumber}
                  onChange={(e) =>
                    handleDraftFieldChange(activeDraft.id, 'invoiceNumber', e.target.value)
                  }
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0f1117] px-3 py-2 text-xs font-mono text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Total Amount ($)
                </label>
                <input
                  type="number"
                  value={activeDraft.amount}
                  onChange={(e) =>
                    handleDraftFieldChange(
                      activeDraft.id,
                      'amount',
                      Number(e.target.value) || 0
                    )
                  }
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0f1117] px-3 py-2 text-xs font-mono font-bold text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Project Allocation
                </label>
                <select
                  value={activeDraft.project}
                  onChange={(e) =>
                    handleDraftFieldChange(activeDraft.id, 'project', e.target.value)
                  }
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0f1117] px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  {Object.keys(PROJECT_BUDGET_STATUS).map((proj) => (
                    <option key={proj} value={proj}>
                      {proj}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {draftBudgetInfo && (
              <div
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs border ${
                  draftBudgetInfo.overBudget
                    ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300'
                    : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300'
                }`}
              >
                {draftBudgetInfo.overBudget ? (
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                )}
                <span>
                  <strong>{activeDraft.project}</strong> ({draftBudgetInfo.owner}):{' '}
                  {draftBudgetInfo.note}
                </span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setActiveDraftId(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Save as Draft
              </button>
              <button
                type="button"
                onClick={() => handleSubmitForReview(activeDraft.id, true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-purple-700 hover:bg-purple-800 text-white shadow-xs cursor-pointer"
              >
                Submit &amp; Open Review
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Uploaded Invoices Table */}
        <div className="bg-white/95 dark:bg-[#181b24] rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                Uploaded Invoices
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Inspect AI-extracted bills, tag projects, and route for controller approval
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['ALL', 'Pending Review', 'Approved', 'Rejected'] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      statusFilter === tab
                        ? 'bg-purple-700 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {tab === 'ALL' ? `All (${invoices.length})` : tab}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50/90 dark:bg-[#1e2230] border-b border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs">
                <tr className="divide-x divide-slate-200/60 dark:divide-slate-800">
                  <th className="py-3 px-4 font-bold">File Name</th>
                  <th className="py-3 px-4 font-bold">Uploaded</th>
                  <th className="py-3 px-4 font-bold">Vendor &amp; Invoice #</th>
                  <th className="py-3 px-4 font-bold">Project / Cost Center</th>
                  <th className="py-3 px-4 font-bold text-right">Amount</th>
                  <th className="py-3 px-4 font-bold text-center">Status</th>
                  <th className="py-3 px-4 font-bold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {filteredInvoices.map((inv) => (
                  <tr
                    key={inv.id}
                    className="divide-x divide-slate-100 dark:divide-slate-800/80 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                            inv.fileType === 'PDF'
                              ? 'bg-purple-100 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300'
                              : 'bg-cyan-100 dark:bg-cyan-950/70 text-cyan-700 dark:text-cyan-300'
                          }`}
                        >
                          {inv.fileType}
                        </span>
                        <div>
                          <button
                            type="button"
                            onClick={() => navigate(`/invoices/${inv.id}/review`)}
                            className="font-semibold text-slate-900 dark:text-white hover:text-purple-700 dark:hover:text-purple-300 cursor-pointer block text-left"
                          >
                            {inv.fileName}
                          </button>
                          <span className="text-[11px] text-slate-400 font-mono">
                            {inv.fileSize} &middot; {inv.confidence}% AI
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-800 dark:text-slate-200">
                        {inv.uploadDate}
                        {inv.uploadTime && (
                          <span className="text-slate-400 font-normal"> · {inv.uploadTime}</span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        by {inv.uploadedBy || 'Admin User'}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {inv.vendorName}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">
                        {inv.invoiceNumber} &middot; PO {inv.poNumber}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-800 dark:text-slate-200">
                        {inv.project}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {inv.costCenter} &middot; {inv.pageCount} {inv.pageCount === 1 ? 'pg' : 'pgs'}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      <div>
                        S${inv.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </div>
                      <div className="text-[10px] font-normal text-slate-400">
                        GST {inv.gstRate}% (S${inv.gstAmount.toFixed(2)})
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-semibold border ${
                          inv.status === 'Pending Review'
                            ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-300/80 dark:border-amber-800/60'
                            : inv.status === 'Approved'
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
                              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 border-rose-200 dark:border-rose-800/60'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            inv.status === 'Pending Review'
                              ? 'bg-amber-500'
                              : inv.status === 'Approved'
                                ? 'bg-emerald-500'
                                : 'bg-rose-500'
                          }`}
                        />
                        {inv.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2">
                        {inv.status === 'Pending Review' ? (
                          <button
                            type="button"
                            onClick={() => navigate(`/invoices/${inv.id}/review`)}
                            className="inline-flex w-[88px] items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 text-[11px] font-bold shadow-xs transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Review</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => navigate(`/invoices/${inv.id}/review`)}
                            className="inline-flex w-[88px] items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#202433] text-slate-700 dark:text-slate-200 hover:border-purple-400 hover:text-purple-700 dark:hover:border-purple-500 dark:hover:text-purple-300 text-[11px] font-semibold shadow-2xs transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                        )}

                        <div className="w-7 flex items-center justify-center">
                          {inv.status === 'Pending Review' && (
                            <button
                              type="button"
                              onClick={() => {
                                updateInvoices((prev) => prev.filter((item) => item.id !== inv.id));
                                showToast('info', 'Invoice Removed', `${inv.fileName} removed from queue.`);
                              }}
                              title="Remove from queue"
                              aria-label={`Remove ${inv.fileName} from queue`}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadInvoicePage;
