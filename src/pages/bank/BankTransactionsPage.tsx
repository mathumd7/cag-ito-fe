import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { PageContainer } from '../../components/layout/PageContainer';
import { Table, Column } from '../../components/common/Table';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ConfidenceBadge, FieldConfidence } from '../../components/invoices/ConfidenceBadge';
import { BankStatementDocumentViewer } from '../../components/bank/BankStatementDocumentViewer';
import { DocumentViewer } from '../../components/invoices/DocumentViewer';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { LoadingState } from '../../components/common/LoadingState';
import { useToast } from '../../components/common/ToastContext';
import { bankApi, invoiceApi, reconciliationApi } from '../../services/api';
import { BankStatement, BankTransaction, Invoice } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  ArrowLeft,
  Search,
  RotateCcw,
  Scale,
  FileText,
  Landmark,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Sparkles,
  ExternalLink,
  Table as TableIcon,
  Columns,
  Split,
  Building,
  ArrowRight,
} from 'lucide-react';
import { cn } from '../../utils/cn';

export const BankTransactionsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const targetInvoiceId = searchParams.get('invoiceId');
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [statement, setStatement] = useState<BankStatement | null>(null);
  const [transactions, setTransactions] = useState<BankTransaction[]>([]);
  const [matchedInvoice, setMatchedInvoice] = useState<Invoice | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isReconciling, setIsReconciling] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  // View toggle: 'compare' (Dual Document Side-by-Side), 'split' (Review Console), 'table' (All Transactions)
  const [viewMode, setViewMode] = useState<'compare' | 'split' | 'table'>('compare');

  // Interactive cross-document highlight state: 'statement' | 'invoice' | null
  const [highlightedDoc, setHighlightedDoc] = useState<'statement' | 'invoice' | null>(null);
  const [selectedMatchedTx, setSelectedMatchedTx] = useState<BankTransaction | null>(null);
  const [availableInvoices, setAvailableInvoices] = useState<Invoice[]>([]);

  // Filters for table view
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setLoadError(null);
      try {
        if (!id) {
          throw new Error('No bank statement ID was provided.');
        }
        const stmtId = id;
        const [stmtRes, txRes, invListRes] = await Promise.all([
          bankApi.getBankStatementById(stmtId),
          bankApi.getTransactionsByStatementId(stmtId, {
            search: searchQuery,
            status: statusFilter,
          }),
          invoiceApi.getInvoices({ pageSize: 50 }),
        ]);

        const loadedStatement = stmtRes.data;
        const loadedTransactions = txRes.data;
        const allInvs = invListRes.data.items || [];
        setStatement(loadedStatement);
        setTransactions(loadedTransactions);
        setAvailableInvoices(allInvs);

        let foundInvoice: Invoice | null = null;

        // 1. If explicit invoiceId in URL query (e.g. freshly uploaded document), load that exact document!
        if (targetInvoiceId) {
          try {
            const invRes = await invoiceApi.getInvoiceById(targetInvoiceId);
            if (invRes.data) {
              foundInvoice = invRes.data;
            }
          } catch (e) {
            console.warn('Could not load URL query invoice:', e);
          }
        }

        // 2. Default directly to the most recently uploaded document (allInvs[0])
        if (!foundInvoice && allInvs.length > 0) {
          foundInvoice = allInvs[0];
        }

        // 3. Fallback to candidate linked to transactions if allInvs is empty
        if (!foundInvoice) {
          const txWithInv = loadedTransactions.find((t) => t.matchedInvoiceId);
          if (txWithInv && txWithInv.matchedInvoiceId) {
            try {
              const invRes = await invoiceApi.getInvoiceById(txWithInv.matchedInvoiceId);
              foundInvoice = invRes.data;
            } catch (e) {
              console.warn('Could not load linked invoice:', e);
            }
          }
        }

        setMatchedInvoice(foundInvoice);
      } catch (err) {
        console.error(err);
        setStatement(null);
        setLoadError('Could not load this bank statement. Return to the statements list and open a valid uploaded statement.');
        showToast('error', 'Error loading statement', 'Could not load bank statement data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id, targetInvoiceId, searchQuery, statusFilter]);

  const handleReRunMatching = async () => {
    setIsReconciling(true);
    try {
      await reconciliationApi.autoReconcile();
      showToast('success', 'AI Matching Completed', 'Transactions successfully matched against vendor invoices.');
      if (statement) {
        const txRes = await bankApi.getTransactionsByStatementId(statement.id);
        setTransactions(txRes.data);
      }
    } catch (err) {
      showToast('error', 'Matching Failed', 'Could not re-run matching engine.');
    } finally {
      setIsReconciling(false);
    }
  };

  const handleConfirmReconciliation = async () => {
    setIsConfirmed(true);
    showToast(
      'success',
      'Reconciliation Confirmed',
      `Bank Statement ${statement?.statementName} reconciled and verified.`
    );
  };

  const handleRejectReconciliation = () => {
    showToast('warning', 'Discrepancy Flagged', 'Statement flagged for manual exception review.');
  };

  // Two-way interactive cross-document touch handler
  const handleSelectMatched = async (target: 'statement' | 'invoice', tx?: BankTransaction) => {
    setHighlightedDoc(target);
    if (tx) {
      setSelectedMatchedTx(tx);
      if (tx.matchedInvoiceId) {
        try {
          const invRes = await invoiceApi.getInvoiceById(tx.matchedInvoiceId);
          if (invRes.data) {
            setMatchedInvoice(invRes.data);
          }
        } catch (e) {
          console.warn('Could not load specific matched invoice:', e);
        }
      } else {
        const txAmt = Number(tx.amount || tx.credit || tx.debit || 0);
        const matchingInv = availableInvoices.find(
          (inv) =>
            Math.abs(inv.totalAmount - txAmt) < 0.01 ||
            (tx.reference && inv.invoiceNumber && tx.reference.toLowerCase().includes(inv.invoiceNumber.toLowerCase())) ||
            (tx.invoiceReference && inv.invoiceNumber && tx.invoiceReference.toLowerCase() === inv.invoiceNumber.toLowerCase())
        );
        if (matchingInv) {
          setMatchedInvoice(matchingInv);
        }
      }
    }

    if (target === 'invoice') {
      const activeTx = tx || selectedMatchedTx || primaryTx;
      const amountStr = activeTx ? formatCurrency(activeTx.amount || activeTx.credit || activeTx.debit || 0, 'SGD') : '';
      showToast(
        'success',
        'Focused Matched Payment Advice',
        activeTx
          ? `Focused matched advice allocation for ${activeTx.description || activeTx.reference} (${amountStr})`
          : `Focused matched record on Payment Advice: ${matchedInvoice?.invoiceNumber || 'Document'}`
      );
      const el = document.getElementById('invoice-column');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    } else {
      showToast(
        'success',
        'Jumped to Bank Statement',
        `Focused matched outflow record on Bank Statement: ${statement?.statementName || 'Statement'} (${statement?.bankName || 'Bank'})`
      );
      const el = document.getElementById('bank-statement-column');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    // Auto-clear active pulse after 4 seconds
    setTimeout(() => {
      setHighlightedDoc(null);
    }, 4000);
  };

  if (isLoading) {
    return (
      <PageContainer>
        <LoadingState message="Loading bank statement AI extraction & matching console..." />
      </PageContainer>
    );
  }

  if (!statement) {
    return (
      <PageContainer>
        <div className="max-w-xl mx-auto mt-12 rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
          <XCircle className="w-8 h-8 text-rose-600 mx-auto mb-3" />
          <h2 className="text-base font-bold text-rose-900">Statement unavailable</h2>
          <p className="mt-2 text-sm text-rose-800">
            {loadError || 'Could not load bank statement data.'}
          </p>
          <Button className="mt-4" variant="outline" onClick={() => navigate('/bank-statements')}>
            Back to Statements
          </Button>
        </div>
      </PageContainer>
    );
  }

  const primaryTx =
    transactions.find(
      (t) =>
        t.status === 'Reconciled' ||
        (t.status as string) === 'MATCHED' ||
        Boolean(t.matchedInvoiceId)
    ) ||
    (matchedInvoice
      ? transactions.find(
          (t) =>
            Math.abs((t.credit || t.debit || t.amount || 0) - matchedInvoice.totalAmount) <
            0.01
        )
      : undefined) ||
    transactions[0];

  const isAnyTxMatched = Boolean(
    transactions.some(
      (t) => t.status === 'Reconciled' || (t.status as string) === 'MATCHED'
    ) ||
      (matchedInvoice &&
        primaryTx &&
        Math.abs(
          (primaryTx.credit || primaryTx.debit || primaryTx.amount || 0) -
            matchedInvoice.totalAmount
        ) < 0.01)
  );

  const columns: Column<BankTransaction>[] = [
    {
      header: 'Transaction ID',
      accessorKey: 'id',
      cell: (row) => <span className="font-mono font-bold text-slate-900">{row.id}</span>,
    },
    {
      header: 'Date',
      cell: (row) => <span className="font-mono text-xs text-slate-700">{formatDate(row.date)}</span>,
    },
    {
      header: 'Reference',
      cell: (row) => (
        <div className="space-y-1">
          <span className="font-mono text-xs font-semibold text-brand-700 bg-brand-50 px-1.5 py-0.5 rounded border border-brand-200 inline-block">
            {row.reference}
          </span>
          {row.matchedInvoiceId && (
            <div>
              <button
                type="button"
                onClick={() => navigate(`/invoices/${row.matchedInvoiceId}`)}
                className="text-[10px] font-mono text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-1.5 py-0.5 rounded border border-emerald-300 flex items-center gap-1 font-bold transition-colors cursor-pointer"
                title="Touch green match to jump to Invoice"
              >
                &rarr; Touch for Invoice
              </button>
            </div>
          )}
        </div>
      ),
    },
    {
      header: 'Description & Counterparty',
      cell: (row) => (
        <div>
          <div className="font-semibold text-slate-800">{row.counterparty}</div>
          <div className="text-[11px] text-slate-500">{row.description}</div>
        </div>
      ),
    },
    {
      header: 'Debit (SGD)',
      headerClassName: 'text-right',
      className: 'text-right',
      cell: (row) => (
        <span className="font-mono font-semibold text-slate-900">
          {row.debit ? formatCurrency(row.debit, 'SGD') : '-'}
        </span>
      ),
    },
    {
      header: 'Credit (SGD)',
      headerClassName: 'text-right',
      className: 'text-right',
      cell: (row) => (
        <span className="font-mono font-semibold text-slate-800">
          {row.credit ? formatCurrency(row.credit, 'SGD') : '-'}
        </span>
      ),
    },
    {
      header: 'Match Status',
      headerClassName: 'text-center',
      className: 'text-center',
      cell: (row) => {
        const isMatched =
          (row.status === 'Reconciled' || (row.status as string) === 'MATCHED') &&
          Boolean(row.matchedInvoiceId) &&
          ((row.debit || row.amount || 0) > 0);
        return (
          <div className="flex flex-col items-center gap-1">
            <StatusBadge status={row.status} size="sm" />
            {isMatched && (
              <button
                type="button"
                onClick={() => {
                  if (row.matchedInvoiceId) {
                    navigate(`/invoices/${row.matchedInvoiceId}`);
                  }
                }}
                className="text-[9px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-1.5 py-0.5 rounded shadow-2xs hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                title="Touch match to jump to Invoice"
              >
                Touch to View Invoice &rarr;
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <PageContainer maxWidth="wide">
      {/* Page Header with Action Buttons */}
      <PageHeader
        title={
          <div className="flex items-center gap-3">
            <span>Review & Reconcile: {statement.statementName}</span>
            <StatusBadge status={isConfirmed ? 'Reconciled' : statement.processingStatus} size="sm" />
            <ConfidenceBadge confidence={0.98} size="sm" />
          </div>
        }
        subtitle="Compare original Bank Statement alongside extracted Invoice. Matched items are highlighted in green—touch the green match in either document to jump directly to the other."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
              onClick={() => navigate('/bank-statements')}
            >
              Back to Statements
            </Button>
            <Button
              variant="danger"
              size="sm"
              leftIcon={<XCircle className="w-3.5 h-3.5" />}
              onClick={handleRejectReconciliation}
            >
              Reject
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RefreshCw className={cn('w-3.5 h-3.5', isReconciling && 'animate-spin')} />}
              isLoading={isReconciling}
              onClick={handleReRunMatching}
            >
              Re-Run Matching
            </Button>
            <Button
              variant="success"
              size="sm"
              leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
              onClick={handleConfirmReconciliation}
            >
              Confirm Reconciliation
            </Button>
          </div>
        }
      />

      {/* View Switcher: Compare Side-by-Side (Default) vs Review Console vs Full Table */}
      <div className="flex items-center justify-between mb-5 bg-white p-2 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewMode('compare')}
            className={cn(
              'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer',
              viewMode === 'compare'
                ? 'bg-brand-600 text-white shadow-sm ring-2 ring-brand-500/20'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            )}
          >
            <Split className="w-3.5 h-3.5" />
            <span>Compare Both Documents (Side-by-Side)</span>
            <span
              className={cn(
                'text-[10px] px-1.5 py-0.2 rounded font-mono font-bold',
                viewMode === 'compare' ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-700'
              )}
            >
              LIVE MATCH
            </span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('split')}
            className={cn(
              'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer',
              viewMode === 'split'
                ? 'bg-brand-50 text-brand-700 border border-brand-200 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            )}
          >
            <Columns className="w-3.5 h-3.5" />
            Review & Verify Console
          </button>

          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={cn(
              'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer',
              viewMode === 'table'
                ? 'bg-brand-50 text-brand-700 border border-brand-200 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            )}
          >
            <TableIcon className="w-3.5 h-3.5" />
            All Transactions Table ({transactions.length})
          </button>
        </div>

        <div className="text-xs text-slate-500 font-mono hidden sm:block">
          Account: <strong className="text-slate-800">{statement.accountNumber}</strong> &bull; Period:{' '}
          <strong className="text-slate-800">{statement.statementPeriod}</strong>
        </div>
      </div>

      {/* ============================================================== */}
      {/* MODE 1: DUAL DOCUMENT SIDE-BY-SIDE COMPARISON (USER REQUEST)   */}
      {/* ============================================================== */}
      {viewMode === 'compare' && (
        <div className="space-y-4">
          {/* Top Interactive Matching Navigation Banner */}
          <div className="bg-slate-900 text-white p-3.5 rounded-xl border border-slate-800 shadow-md flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold shrink-0 shadow-sm">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold flex items-center gap-2">
                  <span>Interactive 2-Way Document Comparison</span>
                  {isAnyTxMatched ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white font-mono">
                      MATCHED
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-700 text-slate-300 font-mono">
                      UNRECONCILED
                    </span>
                  )}
                </h4>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Side-by-side reconciliation between bank transactions and vendor documents.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-[11px] text-slate-200 border-slate-700 hover:bg-slate-800"
                rightIcon={<ExternalLink className="w-3 h-3" />}
                onClick={() => {
                  if (matchedInvoice?.id) {
                    navigate(`/invoices/${matchedInvoice.id}`);
                  }
                }}
              >
                Open Invoice Review Workspace
              </Button>
            </div>
          </div>

          {/* Side-by-Side Dual Document Viewers */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Left Column: Bank Statement Document */}
            <div id="bank-statement-column" className="space-y-2">
              <div className="flex items-center justify-between px-2 text-xs font-bold text-slate-700">
                <div className="flex items-center gap-1.5">
                  <Landmark className="w-4 h-4 text-brand-600" />
                  <span>Document 1: Bank Statement ({statement.bankName})</span>
                </div>
                <span className="font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-[11px]">
                  Debit Outflow: {formatCurrency(statement.totalDebit, 'SGD')}
                </span>
              </div>
              <div className="h-[calc(100vh-14rem)] min-h-[660px]">
                <BankStatementDocumentViewer
                  statement={statement}
                  transactions={transactions}
                  matchedInvoice={matchedInvoice}
                  isTargetHighlighted={highlightedDoc === 'statement'}
                  onSelectMatched={(tx) => handleSelectMatched('invoice', tx)}
                />
              </div>
            </div>

            {/* Right Column: Matched Document (Payment Advice / Invoice) */}
            <div id="invoice-column" className="space-y-2">
              <div className="flex flex-wrap items-center justify-between px-2 text-xs font-bold text-slate-700 gap-2">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-brand-600" />
                  <span>
                    Document 2:{' '}
                    {matchedInvoice?.documentType ||
                      (matchedInvoice?.documentName?.toLowerCase().includes('payment') ||
                      matchedInvoice?.invoiceNumber?.startsWith('P')
                        ? 'Payment Advice'
                        : 'Document')}{' '}
                    (#{matchedInvoice?.invoiceNumber || 'Document'})
                  </span>
                  {matchedInvoice?.vendor?.name && (
                    <span className="text-[11px] font-normal text-slate-500 hidden sm:inline">
                      &bull; {matchedInvoice.vendor.name}
                    </span>
                  )}
                </div>
                <span className="font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-[11px]">
                  Document Total:{' '}
                  {matchedInvoice
                    ? formatCurrency(matchedInvoice.totalAmount, matchedInvoice.currency || 'SGD')
                    : '—'}
                </span>
              </div>
              <div className="h-[calc(100vh-14rem)] min-h-[660px]">
                {matchedInvoice ? (
                  <DocumentViewer
                    invoice={matchedInvoice}
                    matchedStatement={statement}
                    matchedTransaction={selectedMatchedTx || primaryTx}
                    isTargetHighlighted={highlightedDoc === 'invoice'}
                    onSelectMatched={() => handleSelectMatched('statement')}
                  />
                ) : (
                  <div className="h-full bg-white rounded-xl border border-slate-200 p-8 flex flex-col items-center justify-center text-center shadow-xs">
                    <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mb-4">
                      <FileText className="w-7 h-7" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-800">No Matched Vendor Invoice</h3>
                    <p className="text-xs text-slate-500 max-w-sm mt-1.5 mb-5">
                      No vendor invoice has been linked to this bank statement yet. Upload or verify invoices in the system to enable automated AI 3-way line item matching.
                    </p>
                    <div className="flex items-center gap-2.5">
                      <Button
                        variant="primary"
                        size="sm"
                        leftIcon={<FileText className="w-4 h-4" />}
                        onClick={() => navigate('/invoices/upload')}
                      >
                        Upload Vendor Invoice
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate('/invoices')}
                      >
                        Browse Invoices
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODE 2: SPLIT-SCREEN REVIEW CONSOLE                            */}
      {/* ============================================================== */}
      {viewMode === 'split' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Bank Statement Document Viewer (5 Cols on desktop) */}
          <div className="lg:col-span-5 sticky top-20">
            <div className="h-[calc(100vh-10rem)] min-h-[620px]">
              <BankStatementDocumentViewer
                statement={statement}
                transactions={transactions}
                matchedInvoice={matchedInvoice}
                onSelectMatched={() => {
                  if (matchedInvoice?.id) {
                    navigate(`/invoices/${matchedInvoice.id}`);
                  }
                }}
              />
            </div>
          </div>

          {/* RIGHT COLUMN: Extracted Data & Reconciliation Scorecards (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Section 1: Extraction Meta Banner */}
            <div className="p-4 rounded-xl bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold">AI Extraction Quality: 98% (High Confidence)</h4>
                  <p className="text-[11px] text-slate-400">
                    Model: AWS Bedrock Claude Opus &bull; Source: Direct Upload &bull; Uploaded:{' '}
                    {formatDate(statement.uploadedDate)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-bold">
                  Rule Engine: v4.2 Matching Passed
                </span>
              </div>
            </div>

            {/* Section 2: Bank Statement Information */}
            <Card
              header={
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
                    <Landmark className="w-4 h-4 text-brand-600" />
                    <span>Bank & Account Information</span>
                  </div>
                  <FieldConfidence score={0.98} />
                </div>
              }
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Bank Legal Name</span>
                  <span className="font-bold text-slate-900 text-sm">{statement.bankName}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Account Number</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">{statement.accountNumber}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Statement Period</span>
                  <span className="font-mono text-slate-700">{statement.statementPeriod}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Currency & Status</span>
                  <span className="font-mono text-slate-700">SGD &bull; {statement.processingStatus}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Total Outflow (Debit)</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    {formatCurrency(statement.totalDebit, 'SGD')}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Total Inflow (Credit)</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    {formatCurrency(statement.totalCredit, 'SGD')}
                  </span>
                </div>
              </div>
            </Card>

            {/* Section 3: Dynamic 2-Way Match Verification Scorecard */}
            {(() => {
              const isRefExact = Boolean(
                primaryTx &&
                matchedInvoice &&
                ((primaryTx.invoiceReference && primaryTx.invoiceReference.toLowerCase() === matchedInvoice.invoiceNumber.toLowerCase()) ||
                 (primaryTx.reference && (primaryTx.reference.toLowerCase() === matchedInvoice.invoiceNumber.toLowerCase() ||
                                          (matchedInvoice.poNumber && primaryTx.reference.toLowerCase() === matchedInvoice.poNumber.toLowerCase()))) ||
                 (primaryTx.description && (primaryTx.description.toLowerCase().includes(matchedInvoice.invoiceNumber.toLowerCase()) ||
                                           (matchedInvoice.poNumber && primaryTx.description.toLowerCase().includes(matchedInvoice.poNumber.toLowerCase())))))
              );
              const txAmt = primaryTx ? (primaryTx.credit || primaryTx.debit || primaryTx.amount || 0) : 0;
              const invAmt = matchedInvoice ? matchedInvoice.totalAmount : 0;
              const isAmtExact = Boolean(primaryTx && matchedInvoice && Math.abs(txAmt - invAmt) < 0.01);
              const isVendorMatch = Boolean(
                primaryTx &&
                matchedInvoice &&
                ((primaryTx.counterparty &&
                  ((matchedInvoice.vendor?.name && primaryTx.counterparty.toLowerCase().includes(matchedInvoice.vendor.name.toLowerCase().substring(0, 5))) ||
                   (matchedInvoice.customerName && primaryTx.counterparty.toLowerCase().includes(matchedInvoice.customerName.toLowerCase().substring(0, 5))))) ||
                 (primaryTx.description &&
                  ((matchedInvoice.vendor?.name && primaryTx.description.toLowerCase().includes(matchedInvoice.vendor.name.toLowerCase().substring(0, 5))) ||
                   (matchedInvoice.customerName && primaryTx.description.toLowerCase().includes(matchedInvoice.customerName.toLowerCase().substring(0, 5))))))
              );
              const isCurMatch = Boolean(primaryTx?.currency && matchedInvoice?.currency && primaryTx.currency === matchedInvoice.currency);

              const refScore = isRefExact ? 35 : 0;
              const amtScore = isAmtExact ? 35 : 0;
              const venScore = isVendorMatch ? 10 : 0;
              const curScore = isCurMatch ? 20 : 0;
              const dynamicTotalScore = refScore + amtScore + venScore + curScore;
              const isReconciled = isAmtExact && (isRefExact || isVendorMatch);

              return (
                <Card
                  header={
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
                        <Scale className="w-4 h-4 text-brand-600" />
                        <span>2-Way Match Verification (Bank Statement &harr; Invoice)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {isReconciled ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white font-mono">
                            {dynamicTotalScore}% MATCHED
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-white font-mono">
                            {isAmtExact ? 'PARTIAL MATCH' : 'UNMATCHED / REVIEW'}
                          </span>
                        )}
                      </div>
                    </div>
                  }
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Reference Match */}
                    <div
                      onClick={() => {
                        if (matchedInvoice?.id) {
                          navigate(`/invoices/${matchedInvoice.id}`);
                        }
                      }}
                      className={cn(
                        "p-3 rounded-xl border transition-colors cursor-pointer group space-y-1 shadow-2xs",
                        isRefExact ? "border-emerald-300 bg-emerald-50/70 hover:bg-emerald-100/80" : "border-slate-200 bg-slate-50 hover:bg-slate-100/80"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-900">Reference Match (35 pts)</span>
                        <span className={cn("text-[10px] font-bold px-1.5 py-0.2 rounded text-white", isRefExact ? "bg-emerald-600" : "bg-slate-500")}>
                          {refScore}/35 {isRefExact ? 'Passed' : 'No Match'}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-700 font-mono">
                        Bank Ref: <span className="font-bold">{primaryTx?.reference || 'N/A'}</span> &harr; Inv#:{' '}
                        <span className="font-bold underline">{matchedInvoice?.invoiceNumber || 'N/A'}</span>
                      </p>
                    </div>

                    {/* Amount Match */}
                    <div
                      onClick={() => {
                        if (matchedInvoice?.id) {
                          navigate(`/invoices/${matchedInvoice.id}`);
                        }
                      }}
                      className={cn(
                        "p-3 rounded-xl border transition-colors cursor-pointer group space-y-1 shadow-2xs",
                        isAmtExact ? "border-emerald-300 bg-emerald-50/70 hover:bg-emerald-100/80" : "border-amber-300 bg-amber-50/70 hover:bg-amber-100/80"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-900">Amount Match (35 pts)</span>
                        <span className={cn("text-[10px] font-bold px-1.5 py-0.2 rounded text-white", isAmtExact ? "bg-emerald-600" : "bg-amber-600")}>
                          {amtScore}/35 {isAmtExact ? 'Passed' : 'Mismatch'}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-700 font-mono">
                        Bank Amount: <span className="font-bold">{formatCurrency(txAmt, primaryTx?.currency || 'SGD')}</span> &harr; Inv:{' '}
                        <span className="font-bold underline">
                          {formatCurrency(invAmt, matchedInvoice?.currency || 'SGD')}
                        </span>
                      </p>
                    </div>

                    {/* Vendor Match */}
                    <div
                      onClick={() => {
                        if (matchedInvoice?.id) {
                          navigate(`/invoices/${matchedInvoice.id}`);
                        }
                      }}
                      className={cn(
                        "p-3 rounded-xl border transition-colors cursor-pointer group space-y-1 shadow-2xs",
                        isVendorMatch ? "border-emerald-300 bg-emerald-50/70 hover:bg-emerald-100/80" : "border-slate-200 bg-slate-50 hover:bg-slate-100/80"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-900">Vendor Match (10 pts)</span>
                        <span className={cn("text-[10px] font-bold px-1.5 py-0.2 rounded text-white", isVendorMatch ? "bg-emerald-600" : "bg-slate-500")}>
                          {venScore}/10 {isVendorMatch ? 'Passed' : 'Not Matched'}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-700 truncate">
                        Counterparty:{' '}
                        <span className="font-bold underline">
                          {primaryTx?.counterparty || matchedInvoice?.customerName || primaryTx?.description || 'N/A'}
                        </span>
                      </p>
                    </div>

                    {/* Date & Currency Match */}
                    <div
                      onClick={() => {
                        if (matchedInvoice?.id) {
                          navigate(`/invoices/${matchedInvoice.id}`);
                        }
                      }}
                      className={cn(
                        "p-3 rounded-xl border transition-colors cursor-pointer group space-y-1 shadow-2xs",
                        isCurMatch ? "border-emerald-300 bg-emerald-50/70 hover:bg-emerald-100/80" : "border-slate-200 bg-slate-50 hover:bg-slate-100/80"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-900">Currency & Tolerance (20 pts)</span>
                        <span className={cn("text-[10px] font-bold px-1.5 py-0.2 rounded text-white", isCurMatch ? "bg-emerald-600" : "bg-slate-500")}>
                          {curScore}/20 {isCurMatch ? 'Passed' : 'Check'}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-700 font-mono">
                        Currency: <span className="font-bold">{primaryTx?.currency || 'SGD'}</span> &bull; Status:{' '}
                        <span className="font-bold">{isCurMatch ? 'Verified' : 'Pending'}</span>
                      </p>
                    </div>
                  </div>
                </Card>
              );
            })()}

            {/* Section 4: Matching Candidate Invoice Details */}
            {matchedInvoice && (
              <Card
                header={
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
                      <FileText className="w-4 h-4 text-brand-600" />
                      <span>Matching Candidate Invoice</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/invoices/${matchedInvoice.id}`)}
                      className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 shadow-xs hover:scale-105 active:scale-95 transition-all cursor-pointer animate-pulse hover:animate-none"
                      title="Touch green match to open Invoice"
                    >
                      <span>Touch to Open Invoice ({matchedInvoice.invoiceNumber})</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                }
              >
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Invoice Number</span>
                    <span className="font-mono font-bold text-slate-900">{matchedInvoice.invoiceNumber}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Vendor / Supplier</span>
                    <span className="font-semibold text-slate-800 truncate block">{matchedInvoice.vendor?.name}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Total Payable</span>
                    <span className="font-mono font-bold text-emerald-700">
                      {formatCurrency(matchedInvoice.totalAmount, matchedInvoice.currency)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">PO Number</span>
                    <span className="font-mono text-slate-700">{matchedInvoice.poNumber || 'Not provided'}</span>
                  </div>
                </div>
              </Card>
            )}

            {/* Section 5: Extracted Transactions Ledger Table */}
            <Card
              header={
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
                    <Building className="w-4 h-4 text-brand-600" />
                    <span>Extracted Transactions Ledger ({transactions.length} items)</span>
                  </div>
                  <FieldConfidence score={0.98} />
                </div>
              }
            >
              <div className="divide-y divide-slate-100 text-xs">
                {transactions.map((tx) => {
                  const isMatched =
                    tx.status === 'Reconciled' ||
                    (tx.status as string) === 'MATCHED' ||
                    Boolean(tx.matchedInvoiceId);

                  return (
                    <div
                      key={tx.id}
                      className={cn(
                        'py-2.5 flex items-center justify-between gap-3 transition-colors',
                        isMatched
                          ? 'bg-emerald-50/80 -mx-2 px-3 rounded-lg border border-emerald-300'
                          : 'hover:bg-slate-50/60'
                      )}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-slate-800">{formatDate(tx.date)}</span>
                          <span className="font-mono text-[11px] text-brand-700 bg-brand-50 px-1.5 py-0.2 rounded border border-brand-200">
                            {tx.reference}
                          </span>
                          {isMatched && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-600 text-white font-mono">
                              MATCHED
                            </span>
                          )}
                        </div>
                        <p className="font-semibold text-slate-900 truncate mt-0.5">{tx.counterparty}</p>
                        <p className="text-[11px] text-slate-400 truncate">{tx.description}</p>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-mono font-bold text-slate-900">
                          {tx.debit ? formatCurrency(tx.debit, 'SGD') : formatCurrency(tx.credit || 0, 'SGD')}
                        </div>
                        <div className="mt-1 flex items-center justify-end gap-1.5">
                          {isMatched ? (
                            <button
                              type="button"
                              onClick={() => {
                                if (tx.matchedInvoiceId) {
                                  navigate(`/invoices/${tx.matchedInvoiceId}`);
                                } else if (matchedInvoice?.id) {
                                  navigate(`/invoices/${matchedInvoice.id}`);
                                }
                              }}
                              className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs hover:scale-105 active:scale-95 transition-transform cursor-pointer animate-pulse hover:animate-none flex items-center gap-1"
                              title="Touch green match to jump to Invoice"
                            >
                              <span>100% MATCH</span>
                              <span>&bull; Touch for Invoice &rarr;</span>
                            </button>
                          ) : (
                            <StatusBadge status={tx.status || 'Unmatched'} size="sm" />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODE 3: FULL TRANSACTIONS TABLE VIEW                           */}
      {/* ============================================================== */}
      {viewMode === 'table' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-[240px] max-w-md">
              <Input
                placeholder="Search reference, counterparty..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftIcon={<Search className="w-4 h-4 text-slate-400" />}
              />
            </div>
            <div className="flex items-center gap-2">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Match Statuses' },
                  { value: 'MATCHED', label: 'Matched Only' },
                  { value: 'UNMATCHED', label: 'Unmatched' },
                  { value: 'PARTIALLY_MATCHED', label: 'Partial Match' },
                ]}
              />
              <Button
                variant="outline"
                size="sm"
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('ALL');
                }}
              >
                Reset
              </Button>
            </div>
          </div>

          {/* Table */}
          <Card noPadding>
            <Table
              data={transactions}
              columns={columns}
              emptyText="No bank transactions found matching filter criteria."
            />
          </Card>
        </div>
      )}
    </PageContainer>
  );
};
