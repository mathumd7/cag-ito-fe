import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { PageContainer } from '../../components/layout/PageContainer';
import { StatCard } from '../../components/common/StatCard';
import { Table, Column } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../components/common/ToastContext';
import { bankApi, invoiceApi } from '../../services/api';
import { BankStatement } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  Landmark,
  UploadCloud,
  FileSpreadsheet,
  FileText,
  FileCheck,
  X,
  Eye,
  CheckCircle2,
  Layers,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { cn } from '../../utils/cn';

export const BankStatementsPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [statements, setStatements] = useState<BankStatement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Upload modal state
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [statementFile, setStatementFile] = useState<File | null>(null);
  const [invoiceFile, setInvoiceFile] = useState<File | null>(null);
  const [isStmtDragging, setIsStmtDragging] = useState(false);
  const [isInvDragging, setIsInvDragging] = useState(false);
  const [selectedBank, setSelectedBank] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadStep, setUploadStep] = useState(0);

  const fetchStatements = async () => {
    setIsLoading(true);
    try {
      const res = await bankApi.getBankStatements();
      setStatements(res.data);
    } catch (err) {
      console.error(err);
      showToast('error', 'Failed to load statements', 'Could not fetch bank statements.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStatements();
  }, []);

  const handleClearAll = async () => {
    try {
      await bankApi.clearAllStatements();
      setStatements([]);
      showToast('success', 'Bank Statements Cleared', 'All bank statements have been removed.');
    } catch (err) {
      showToast('error', 'Clear Failed', 'Could not clear bank statements.');
    }
  };

  const handleDeleteSingle = async (stmtId: string, name: string) => {
    try {
      await bankApi.deleteBankStatement(stmtId);
      setStatements((prev) => prev.filter((s) => s.id !== stmtId));
      showToast('success', 'Statement Deleted', `Statement ${name} has been removed.`);
    } catch (err) {
      showToast('error', 'Delete Failed', 'Could not delete statement.');
    }
  };

  const handleUploadAndProcess = async () => {
    if (!statementFile) {
      showToast('error', 'Bank Statement Required', 'Please select or drop a Bank Statement file.');
      return;
    }

    setIsProcessing(true);
    setUploadStep(1);
    let failedStage = 'bank statement upload';

    try {
      // Step 1: Uploading
      await new Promise((r) => setTimeout(r, 350));
      setUploadStep(2); // AI Processing

      // Real upload to backend
      const res = await bankApi.uploadBankStatement(statementFile, selectedBank);

      let uploadedInvoiceId: string | null = null;
      if (invoiceFile) {
        failedStage = 'invoice upload';
        const invUploadRes = await invoiceApi.uploadInvoice(invoiceFile);
        if (invUploadRes?.data?.invoiceId || invUploadRes?.data?.id) {
          uploadedInvoiceId = invUploadRes.data.invoiceId || invUploadRes.data.id;
        }
      }

      setUploadStep(3); // Extraction Completed
      await new Promise((r) => setTimeout(r, 450));

      setUploadStep(4); // Extracted Data Available
      await new Promise((r) => setTimeout(r, 400));

      setUploadStep(5); // Matching is completed by the existing backend upload services.

      showToast(
        'success',
        invoiceFile ? 'Statement & Payment Advice Processed' : 'Statement Processed',
        `${res.data.statementName} extracted (${res.data.transactionCount} transactions).`
      );
      setIsProcessing(false);
      setUploadModalOpen(false);
      setStatementFile(null);
      setInvoiceFile(null);
      fetchStatements();
      navigate(`/bank-statements/${res.data.id}${uploadedInvoiceId ? `?invoiceId=${uploadedInvoiceId}` : ''}`);
    } catch (err: any) {
      console.error(err);
      const message = err?.message || 'Unexpected error while processing the upload.';
      const traceId = err?.traceId || err?.meta?.traceId;
      showToast(
        'error',
        `${failedStage} failed`,
        traceId ? `${message} (Trace ID: ${traceId})` : message
      );
      setIsProcessing(false);
    }
  };

  const totalTransactions = statements.reduce((acc, s) => acc + s.transactionCount, 0);
  const activeBanks = [...new Set(statements.map((statement) => statement.bankName).filter(Boolean))];
  const needsReviewCount = statements.filter((statement) =>
    statement.processingStatus === 'Failed' || statement.processingStatus === 'Extraction Review Required'
  ).length;

  const columns: Column<BankStatement>[] = [
    {
      header: 'Statement Name',
      cell: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200/80">
            <FileSpreadsheet className="w-4 h-4" />
          </div>
          <div>
            <div className="font-mono font-bold text-slate-900">{row.statementName}</div>
            <div className="text-[10px] text-slate-400">Uploaded {formatDate(row.uploadedDate)} &bull; {row.fileSize}</div>
          </div>
        </div>
      ),
    },
    {
      header: 'Bank / Account',
      cell: (row) => (
        <div>
          <div className="font-semibold text-slate-800">{row.bankName}</div>
          <div className="font-mono text-[10px] text-slate-500">Acc: {row.accountNumber}</div>
        </div>
      ),
    },
    {
      header: 'Statement Period',
      accessorKey: 'statementPeriod',
      cell: (row) => <span className="font-mono text-xs text-slate-700">{row.statementPeriod}</span>,
    },
    {
      header: 'Transactions',
      headerClassName: 'text-right',
      className: 'text-right',
      cell: (row) => (
        <span className="font-mono font-bold text-slate-900 px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
          {row.transactionCount} txs
        </span>
      ),
    },
    {
      header: 'Total Debit (SGD)',
      headerClassName: 'text-right',
      className: 'text-right',
      cell: (row) => (
        <span className="font-mono font-semibold text-slate-800">
          {formatCurrency(row.totalDebit, 'SGD')}
        </span>
      ),
    },
    {
      header: 'Status',
      headerClassName: 'text-center',
      className: 'text-center',
      cell: (row) => <StatusBadge status={row.processingStatus} size="sm" />,
    },
    {
      header: 'Actions',
      headerClassName: 'text-right',
      className: 'text-right',
      cell: (row) => (
        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-[11px] px-2.5"
            onClick={() => navigate(`/bank-statements/${row.id}`)}
          >
            <Eye className="w-3.5 h-3.5 mr-1" />
            View Ledger
          </Button>
          <button
            type="button"
            onClick={() => handleDeleteSingle(row.id, row.statementName)}
            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-slate-100 transition-colors"
            title="Delete Statement"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <PageContainer maxWidth="wide">
      <PageHeader
        title="Bank Statements"
        subtitle="Manage bank statement feeds (CSV, PDF, XLSX). Transactions are automatically parsed for 3-way reconciliation against vendor invoices."
        actions={
          <div className="flex items-center gap-2">
            {statements.length > 0 && (
              <Button
                variant="outline"
                size="md"
                leftIcon={<Trash2 className="w-4 h-4 text-rose-500" />}
                onClick={handleClearAll}
              >
                Clear All Statements
              </Button>
            )}
            <Button
              variant="primary"
              size="md"
              leftIcon={<UploadCloud className="w-4 h-4" />}
              onClick={() => {
                setStatementFile(null);
                setInvoiceFile(null);
                setUploadModalOpen(true);
              }}
            >
              Upload Statement & Payment Advice
            </Button>
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <StatCard
          label="Bank Statements"
          value={statements.length}
          icon={<Landmark className="w-4 h-4 text-brand-600" />}
          iconBg="bg-brand-50"
        />
        <StatCard
          label="Total Transactions"
          value={totalTransactions}
          icon={<Layers className="w-4 h-4 text-indigo-600" />}
          iconBg="bg-indigo-50"
        />
        <StatCard
          label="Active Accounts"
          value={activeBanks.length}
          subtext={activeBanks.join(', ')}
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          iconBg="bg-emerald-50"
        />
        <StatCard
          label="Processing Status"
          value={needsReviewCount > 0 ? `${needsReviewCount} Need Review` : 'Processed'}
          icon={<Sparkles className="w-4 h-4 text-emerald-600" />}
          iconBg="bg-emerald-50"
        />
      </div>

      {/* Table */}
      <Table
        columns={columns}
        data={statements}
        isLoading={isLoading}
        emptyText="No bank statements available"
        onRowClick={(row) => navigate(`/bank-statements/${row.id}`)}
      />

      {/* Upload Statement & Payment Advice Modal (Side-by-Side Compact Design) */}
      <Modal
        isOpen={uploadModalOpen}
        onClose={() => !isProcessing && setUploadModalOpen(false)}
        title="Upload Bank Statement & Payment Advice"
        description="Upload your Bank Statement and matching Payment Advice side by side for AI extraction and two-way reconciliation."
        maxWidth="2xl"
        footer={
          !isProcessing && (
            <div className="flex items-center justify-end gap-2 w-full">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setUploadModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Sparkles className="w-4 h-4" />}
                disabled={!statementFile}
                onClick={handleUploadAndProcess}
              >
                Start AI Extraction & Matching
              </Button>
            </div>
          )
        }
      >
        {!isProcessing ? (
          <div className="space-y-4 text-xs">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">Bank name (optional)</span>
              <input
                value={selectedBank}
                onChange={(event) => setSelectedBank(event.target.value)}
                placeholder="Enter the bank name if known"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
            </label>

            {/* SIDE-BY-SIDE CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              {/* Card 1: Bank Statement */}
              <div className="border border-slate-200/90 rounded-2xl p-3.5 bg-slate-50/50 flex flex-col justify-between shadow-2xs">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                      <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                      1. Bank Statement
                    </span>
                    <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200">
                      Required
                    </span>
                  </div>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsStmtDragging(true);
                    }}
                    onDragLeave={() => setIsStmtDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsStmtDragging(false);
                      if (e.dataTransfer.files?.[0]) setStatementFile(e.dataTransfer.files[0]);
                    }}
                    onClick={() => document.getElementById('stmt-file-input')?.click()}
                    className={cn(
                      'border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all duration-150',
                      isStmtDragging
                        ? 'border-emerald-500 bg-emerald-50/50 scale-[0.99]'
                        : 'border-slate-300 hover:border-emerald-400 bg-white hover:bg-slate-50/80'
                    )}
                  >
                    <input
                      type="file"
                      accept=".csv,.xlsx,.xls,.pdf,.txt"
                      id="stmt-file-input"
                      className="hidden"
                      onChange={(e) => e.target.files && setStatementFile(e.target.files[0])}
                    />

                    {statementFile ? (
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-1.5 border border-emerald-200">
                          <FileCheck className="w-4 h-4" />
                        </div>
                        <p className="text-xs font-bold text-slate-800 max-w-[170px] truncate" title={statementFile.name}>
                          {statementFile.name}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5 font-mono">
                          {(statementFile.size / 1024).toFixed(1)} KB
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setStatementFile(null);
                          }}
                          className="mt-2 text-[11px] text-rose-600 hover:text-rose-700 flex items-center gap-1 font-medium hover:underline"
                        >
                          <X className="w-3 h-3" /> Remove
                        </button>
                      </div>
                    ) : (
                      <div className="py-2">
                        <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-1.5 border border-emerald-100">
                          <FileSpreadsheet className="w-4 h-4" />
                        </div>
                        <p className="text-xs font-bold text-slate-700">
                          Drop Statement or <span className="text-emerald-600 underline">browse</span>
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">CSV, XLSX, PDF (Max: 25MB)</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Card 2: Payment Advice Attachment */}
              <div className="border border-slate-200/90 rounded-2xl p-3.5 bg-slate-50/50 flex flex-col justify-between shadow-2xs">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-brand-600" />
                      2. Payment Advice
                    </span>
                    <span className="text-[10px] font-semibold bg-brand-50 text-brand-700 px-2 py-0.5 rounded-full border border-brand-200">
                      Optional
                    </span>
                  </div>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsInvDragging(true);
                    }}
                    onDragLeave={() => setIsInvDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsInvDragging(false);
                      if (e.dataTransfer.files?.[0]) setInvoiceFile(e.dataTransfer.files[0]);
                    }}
                    onClick={() => document.getElementById('inv-file-input')?.click()}
                    className={cn(
                      'border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all duration-150',
                      isInvDragging
                        ? 'border-brand-500 bg-brand-50/50 scale-[0.99]'
                        : 'border-slate-300 hover:border-brand-400 bg-white hover:bg-slate-50/80'
                    )}
                  >
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.webp,image/*"
                      id="inv-file-input"
                      className="hidden"
                      onChange={(e) => e.target.files && setInvoiceFile(e.target.files[0])}
                    />

                    {invoiceFile ? (
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center mb-1.5 border border-brand-200">
                          <FileCheck className="w-4 h-4" />
                        </div>
                        <p className="text-xs font-bold text-slate-800 max-w-[170px] truncate" title={invoiceFile.name}>
                          {invoiceFile.name}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5 font-mono">
                          {(invoiceFile.size / 1024).toFixed(1)} KB
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setInvoiceFile(null);
                          }}
                          className="mt-2 text-[11px] text-rose-600 hover:text-rose-700 flex items-center gap-1 font-medium hover:underline"
                        >
                          <X className="w-3 h-3" /> Remove
                        </button>
                      </div>
                    ) : (
                      <div className="py-2">
                        <div className="w-8 h-8 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-1.5 border border-brand-100">
                          <FileText className="w-4 h-4" />
                        </div>
                        <p className="text-xs font-bold text-slate-700">
                          Drop Payment Advice or <span className="text-brand-600 underline">browse</span>
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">PDF, PNG, JPG (Max: 25MB)</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-4 space-y-4 text-xs">
            <div className="space-y-2">
              {[
                { step: 1, label: 'Uploading Document Stream to Server' },
                { step: 2, label: 'AI Processing & Entity Extraction (Claude Opus)' },
                { step: 3, label: 'Extraction Completed & Data Validated' },
                { step: 4, label: 'Extracted Data Available in Ledger' },
                { step: 5, label: 'Automated Reconciliation & Two-Way Matching' },
              ].map((st) => (
                <div
                  key={st.step}
                  className={cn(
                    'flex items-center gap-2.5 p-2 rounded-lg border text-xs',
                    uploadStep > st.step && 'bg-emerald-50 text-emerald-900 border-emerald-200',
                    uploadStep === st.step && 'bg-brand-50 text-brand-900 border-brand-300 font-semibold shadow-xs',
                    uploadStep < st.step && 'bg-slate-50 text-slate-400 border-slate-200 opacity-50'
                  )}
                >
                  {uploadStep > st.step ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border-2 border-brand-500 border-t-transparent animate-spin shrink-0" />
                  )}
                  <span>{st.step}. {st.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </PageContainer>
  );
};
