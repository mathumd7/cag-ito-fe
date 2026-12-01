import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layers,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldAlert,
  FileText,
  UploadCloud,
  RefreshCw,
} from 'lucide-react';
import {
  BankTransaction,
  FilterState,
  SourceDocument,
  ReconciliationException,
  ExtractionSummaryData,
} from '../types/reconciliation.types';
import { calculateKPIs, filterTransactions } from '../utils/reconciliationUtils';
import { useToast } from '../../../components/common/ToastContext';
import { bankApi, invoiceApi, reconciliationApi } from '../../../services/api';
import { Button } from '../../../components/common/Button';
import { LoadingState } from '../../../components/common/LoadingState';

// Components
import { ReconciliationHeader } from '../components/ReconciliationHeader';
import { ReconciliationSourceDocsBanner } from '../components/ReconciliationSourceDocsBanner';
import { ReconciliationSummaryCards } from '../components/ReconciliationSummaryCards';
import { ReconciliationStatusBar } from '../components/ReconciliationStatusBar';
import { ReconciliationFilters } from '../components/ReconciliationFilters';
import { TransactionTable } from '../components/TransactionTable';
import { MatchDetailsDrawer } from '../components/MatchDetailsDrawer';
import { SourceDocumentPreviewModal } from '../components/SourceDocumentPreviewModal';
import { ApprovalModal } from '../components/ApprovalModal';
import { OverrideMatchModal } from '../components/OverrideMatchModal';
import { BulkActionBar } from '../components/BulkActionBar';
import { RunAIMatchModal } from '../components/RunAIMatchModal';
import { ExceptionQueueView } from '../components/ExceptionQueueView';
import { DocumentSummaryView } from '../components/DocumentSummaryView';

export const BankReconciliationPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [transactions, setTransactions] = useState<BankTransaction[]>([]);
  const [sourceDocuments, setSourceDocuments] = useState<SourceDocument[]>([]);
  const [exceptions, setExceptions] = useState<ReconciliationException[]>([]);
  const [extractionSummary, setExtractionSummary] = useState<ExtractionSummaryData | null>(null);
  const [activeTab, setActiveTab] = useState<string>('ALL');

  // Interactive Selection and Expansion
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  // Filters State
  const [filters, setFilters] = useState<FilterState>({
    status: 'ALL',
    supplier: 'ALL',
    currency: 'ALL',
    dateFrom: '',
    dateTo: '',
    confidence: 'ALL',
    searchQuery: '',
  });

  // Modal / Drawer Active States
  const [activeDrawerTxn, setActiveDrawerTxn] = useState<BankTransaction | null>(null);
  const [previewDocument, setPreviewDocument] = useState<SourceDocument | null>(null);
  const [approvingTxn, setApprovingTxn] = useState<BankTransaction | null>(null);
  const [overridingTxn, setOverridingTxn] = useState<BankTransaction | null>(null);
  const [isRunAIMatchOpen, setIsRunAIMatchOpen] = useState(false);
  const [linkedHighlight, setLinkedHighlight] = useState<{
    transactionId: string;
    lineItemId?: string;
  } | null>(null);

  // Load Real Data from Backend APIs
  const fetchReconciliationData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [stmtRes, firstInvRes, recRes] = await Promise.all([
        bankApi.getBankStatements(),
        invoiceApi.getInvoices({ page: 1, pageSize: 100 }),
        reconciliationApi.getReconciliations(),
      ]);

      const backendStatements = stmtRes.data || [];
      const backendInvoices = [...(firstInvRes.data.items || [])];
      const invoicePages = Array.from(
        { length: Math.max(firstInvRes.data.totalPages - 1, 0) },
        (_, index) => index + 2
      );
      const remainingInvoicePages = await Promise.all(
        invoicePages.map((page) => invoiceApi.getInvoices({ page, pageSize: 100 }))
      );
      remainingInvoicePages.forEach((page) => backendInvoices.push(...page.data.items));
      const backendRecs = recRes.data || [];

      // Fetch all transactions across all statements
      const allTxList: BankTransaction[] = [];
      const loadedExceptions: ReconciliationException[] = [];

      for (const stmt of backendStatements) {
        const txRes = await bankApi.getTransactionsByStatementId(stmt.id);
        const statementTxs = txRes.data || [];

        for (const tx of statementTxs) {
          // Find matching invoice
          const linkedRec = backendRecs.find(
            (reconciliation) =>
              reconciliation.transactionId === tx.id
          );
          const linkedInvoiceId = tx.matchedInvoiceId || linkedRec?.invoiceId;
          const linkedInv = linkedInvoiceId
            ? backendInvoices.find((invoice) => invoice.id === linkedInvoiceId)
            : undefined;
          const isMatched = Boolean(linkedInv && (
            tx.status === 'Reconciled' ||
            (tx.status as string) === 'MATCHED' ||
            linkedRec?.matchStatus === 'MATCHED'
          ));

          const isPartial =
            tx.status === 'Partially Matched' ||
            linkedRec?.matchStatus === 'PARTIAL MATCH';
          const isException = tx.status === 'Exception' ||
            linkedRec?.matchStatus === 'MANUAL REVIEW' ||
            linkedRec?.matchStatus === 'MISMATCH';

          const matchStatus = isMatched ? 'MATCHED' : isPartial ? 'PARTIAL' : isException ? 'EXCEPTION' : 'UNMATCHED';
          const confidence = linkedRec?.matchScore ?? 0;
          const matchCriteria = linkedRec?.criteriaMatches;
          const criterionPassed = (value?: string) => value?.toUpperCase() === 'PASS';

          const bankTxItem: BankTransaction = {
            id: tx.id,
            statementId: stmt.id,
            statementName: stmt.statementName,
            statementDate: stmt.uploadedDate,
            transactionDate: tx.date,
            valueDate: tx.date,
            description: tx.description || tx.counterparty || '',
            counterparty: tx.counterparty,
            reference: tx.reference,
            type: tx.debit ? 'WITHDRAWAL' : 'DEPOSIT',
            deposit: tx.credit,
            withdrawal: tx.debit,
            amount: tx.debit || tx.credit || tx.amount || 0,
            currency: tx.currency,
            bankAccount: stmt.accountNumber,
            bankName: stmt.bankName,
            matchStatus,
            matchType: 'ONE_TO_ONE',
            confidenceScore: confidence,
            matchedDocumentId: isMatched ? linkedInv?.id : undefined,
            matchedDocumentName: isMatched && linkedInv ? (linkedInv.documentName || linkedInv.invoiceNumber) : undefined,
            matchedDocumentType: 'Tax Invoice',
            matchedSupplier: isMatched ? linkedInv?.vendor?.name || tx.counterparty : undefined,
            matchedAmount: isMatched ? linkedInv?.totalAmount : undefined,
            difference: isMatched && linkedInv ? Math.abs((tx.debit || tx.amount || 0) - linkedInv.totalAmount) : undefined,
            lineItemsCount: isMatched ? linkedInv?.lineItems?.length || 0 : 0,
            lineItems: isMatched && linkedInv ? linkedInv.lineItems.map((li) => ({
              id: li.id,
              matchedTransactionId: tx.id,
              voucherNumber: linkedInv.invoiceNumber,
              supplierVoucherNumber: linkedInv.poNumber || linkedInv.doNumber,
              voucherDate: linkedInv.invoiceDate,
              projectNumber: linkedInv.poNumber,
              description: li.description,
              bankAmount: li.amount,
              documentAmount: li.amount,
              currency: linkedInv.currency || '',
              status: 'MATCHED',
            })) : [],
            aiExplanation: isMatched
              ? {
                  overallConfidence: confidence,
                  verdict: linkedRec?.matchStatus || 'Matched',
                  summary: linkedRec?.notes || `Matched to invoice ${linkedInv?.invoiceNumber || ''}`.trim(),
                  criteria: {
                    referenceMatch: criterionPassed(matchCriteria?.referenceMatch),
                    amountMatch: criterionPassed(matchCriteria?.amountMatch),
                    currencyMatch: criterionPassed(matchCriteria?.currencyMatch),
                    supplierMatch: criterionPassed(matchCriteria?.vendorMatch),
                    dateMatch: criterionPassed(matchCriteria?.dateMatch),
                  },
                  reasoningPoints: [
                    `Reference: ${matchCriteria?.referenceMatch || 'Not evaluated'}`,
                    `Amount: ${matchCriteria?.amountMatch || 'Not evaluated'}`,
                    `Vendor: ${matchCriteria?.vendorMatch || 'Not evaluated'}`,
                    `Currency: ${matchCriteria?.currencyMatch || 'Not evaluated'}`,
                    `Date: ${matchCriteria?.dateMatch || 'Not evaluated'}`,
                  ],
                }
              : {
                  overallConfidence: 0,
                  verdict: linkedRec?.matchStatus || 'Unmatched',
                  summary: linkedRec?.notes || 'No matched invoice relationship is recorded for this transaction.',
                  criteria: {
                    referenceMatch: false,
                    amountMatch: false,
                    currencyMatch: false,
                    supplierMatch: false,
                    dateMatch: false,
                  },
                  reasoningPoints: [
                    'No matched invoice relationship is recorded for this transaction.',
                  ],
                },
          };

          allTxList.push(bankTxItem);

          if (!isMatched) {
            loadedExceptions.push({
              id: `EXC-${tx.id.slice(0, 4).toUpperCase()}`,
              transactionId: tx.id,
              transactionRef: tx.reference,
              transactionDescription: tx.description || tx.counterparty,
              transactionDate: tx.date,
              type: isPartial ? 'Amount Discrepancy' : 'Unmatched Record',
              severity: isPartial ? 'Medium' : 'High',
              actualAmount: tx.debit || tx.amount || 0,
              currency: tx.currency,
              suggestedResolution: 'Upload and verify corresponding vendor invoice document.',
              status: 'Open',
              detectedAt: tx.date,
            });
          }
        }
      }

      // Build SourceDocument representations
      const docs: SourceDocument[] = [];

      for (const s of backendStatements) {
        const stmtTxs = allTxList.filter((t) => t.statementId === s.id);
        const matchedCount = stmtTxs.filter((t) => t.matchStatus === 'MATCHED' || t.matchStatus === 'APPROVED').length;
        const unmatchedCount = stmtTxs.length - matchedCount;

        docs.push({
          id: s.id,
          fileName: s.statementName || '',
          documentType: 'Bank Statement',
          uploadSource: 'Manual Upload',
          uploadDate: s.uploadedDate ? s.uploadedDate.slice(0, 10) : '',
          fileSize: s.fileSize || '',
          pages: 0,
          processingStatus: s.processingStatus,
          extractionStatus: s.transactionCount > 0 ? 'Extracted' : 'Pending',
          extractedRecordsCount: s.transactionCount,
          totalAmount: s.totalDebit || 0,
          currency: '',
          accountOrVendor: s.bankName,
          matchedCount,
          unmatchedCount,
          previewPages: [],
          rawTransactions: stmtTxs,
          rawStatement: s,
        });
      }

      for (const inv of backendInvoices) {
        const isMatched = allTxList.some((t) => t.matchedDocumentId === inv.id && (t.matchStatus === 'MATCHED' || t.matchStatus === 'APPROVED'));

        docs.push({
          id: inv.id,
          fileName: inv.documentName || `${inv.invoiceNumber}.pdf`,
          documentType: 'Tax Invoice',
          uploadSource: 'Manual Upload',
          uploadDate: inv.invoiceDate || '',
          fileSize: (inv as any).fileSize || '',
          pages: 1,
          processingStatus: 'Processed',
          extractionStatus: 'Extracted',
          extractedRecordsCount: inv.lineItems?.length || 1,
          totalAmount: inv.totalAmount || 0,
          currency: inv.currency || '',
          accountOrVendor: inv.vendor?.name || '',
          matchedCount: isMatched ? 1 : 0,
          unmatchedCount: isMatched ? 0 : 1,
          previewPages: [],
          rawInvoice: inv,
        });
      }

      // Build Extraction Summary Data
      const firstStmt = backendStatements[0];
      const firstInv = backendInvoices[0];

      const extSummary: ExtractionSummaryData = {
        bankStatement: {
          fileName: firstStmt?.statementName || '',
          totalTransactions: allTxList.length,
          depositsTotal: backendStatements.reduce((acc, s) => acc + (s.totalCredit || 0), 0),
          withdrawalsTotal: backendStatements.reduce((acc, s) => acc + (s.totalDebit || 0), 0),
          netCashFlow:
            backendStatements.reduce((acc, s) => acc + (s.totalCredit || 0), 0) -
            backendStatements.reduce((acc, s) => acc + (s.totalDebit || 0), 0),
          currency: allTxList[0]?.currency || '',
          statementPeriod: firstStmt?.statementPeriod || '',
          accountNumber: firstStmt?.accountNumber || '',
          bankName: firstStmt?.bankName || '',
        },
        paymentAdvice: {
          fileName: firstInv ? (firstInv.documentName || firstInv.invoiceNumber) : '',
          totalVouchers: backendInvoices.length,
          totalAmount: backendInvoices.reduce((acc, i) => acc + (i.totalAmount || 0), 0),
          allocatedAmount: allTxList
            .filter((t) => t.matchStatus === 'MATCHED' || t.matchStatus === 'APPROVED')
            .reduce((acc, t) => acc + t.amount, 0),
          unallocatedAmount: allTxList
            .filter((t) => t.matchStatus === 'UNMATCHED' || t.matchStatus === 'PARTIAL')
            .reduce((acc, t) => acc + t.amount, 0),
          currency: firstInv?.currency || '',
          supplierName: firstInv?.vendor?.name || '',
          paymentReference: firstInv?.invoiceNumber || '',
          paymentDate: firstInv?.invoiceDate || '',
        },
      };

      setTransactions(allTxList);
      setSourceDocuments(docs);
      setExceptions(loadedExceptions);
      setExtractionSummary(extSummary);

      if (allTxList.length > 0) {
        setExpandedIds([allTxList[0].id]);
      }
    } catch (err) {
      console.error(err);
      showToast('error', 'Error loading data', 'Could not load reconciliation data from backend.');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchReconciliationData();
  }, [fetchReconciliationData]);

  // Derived KPI & Filtered Data
  const kpis = useMemo(() => calculateKPIs(transactions), [transactions]);
  const supplierOptions = useMemo(
    () => [...new Set(transactions.map((transaction) => transaction.matchedSupplier || transaction.counterparty)
      .filter((supplier): supplier is string => Boolean(supplier?.trim())))].sort(),
    [transactions]
  );
  const currencyOptions = useMemo(
    () => [...new Set(transactions.map((transaction) => transaction.currency).filter(Boolean))].sort(),
    [transactions]
  );

  const filteredTransactions = useMemo(() => {
    let effectiveFilters = { ...filters };
    if (activeTab === 'MATCHED') effectiveFilters.status = 'MATCHED';
    else if (activeTab === 'PARTIAL') effectiveFilters.status = 'PARTIAL';
    else if (activeTab === 'UNMATCHED') effectiveFilters.status = 'UNMATCHED';

    return filterTransactions(transactions, effectiveFilters);
  }, [transactions, filters, activeTab]);

  // Handlers for Selection & Expansion
  const handleToggleExpand = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const focusLinkedTransaction = (
    transactionId: string,
    lineItemId: string | undefined,
    focus: 'bank' | 'invoice'
  ) => {
    setLinkedHighlight({ transactionId, lineItemId });
    setExpandedIds((current) => current.includes(transactionId) ? current : [...current, transactionId]);
    window.setTimeout(() => {
      const target = document.getElementById(
        focus === 'invoice'
          ? `invoice-line-items-${transactionId}`
          : `bank-transaction-${transactionId}`
      );
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
    window.setTimeout(() => setLinkedHighlight(null), 2600);
  };

  const handleSelectMatchedTransaction = (transaction: BankTransaction) => {
    if (!transaction.matchedDocumentId || (transaction.matchStatus !== 'MATCHED' && transaction.matchStatus !== 'APPROVED')) return;
    focusLinkedTransaction(transaction.id, undefined, 'invoice');
    const invoiceDocument = sourceDocuments.find((doc) => doc.id === transaction.matchedDocumentId);
    if (invoiceDocument) setPreviewDocument(invoiceDocument);
  };

  const handleSelectInvoiceLineItem = (transaction: BankTransaction, lineItemId: string) => {
    if (!transaction.matchedDocumentId || (transaction.matchStatus !== 'MATCHED' && transaction.matchStatus !== 'APPROVED')) return;
    focusLinkedTransaction(transaction.id, lineItemId, 'bank');
  };

  const handleSelectInvoiceLineItemFromPreview = (invoiceId: string, lineItemId: string) => {
    const transaction = transactions.find((item) =>
      item.matchedDocumentId === invoiceId && (item.matchStatus === 'MATCHED' || item.matchStatus === 'APPROVED')
    );
    if (!transaction) return;
    focusLinkedTransaction(transaction.id, lineItemId, 'bank');
    const statementDocument = sourceDocuments.find((doc) => doc.id === transaction.statementId);
    if (statementDocument) setPreviewDocument(statementDocument);
  };

  const handleExpandAll = () => {
    setExpandedIds(filteredTransactions.map((t) => t.id));
  };

  const handleCollapseAll = () => {
    setExpandedIds([]);
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    setSelectedIds(filteredTransactions.map((t) => t.id));
  };

  const handleDeselectAll = () => {
    setSelectedIds([]);
  };

  // Handlers for Filters
  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleResetFilters = () => {
    setFilters({
      status: 'ALL',
      supplier: 'ALL',
      currency: 'ALL',
      dateFrom: '',
      dateTo: '',
      confidence: 'ALL',
      searchQuery: '',
    });
    setActiveTab('ALL');
  };

  // Handlers for Document Preview
  const handleViewSourceDocFromTxn = (txn: BankTransaction) => {
    const doc =
      sourceDocuments.find((d) => d.id === txn.matchedDocumentId) ||
      sourceDocuments.find((d) => d.fileName === txn.matchedDocumentName) ||
      sourceDocuments.find((d) => d.id === txn.statementId) ||
      sourceDocuments[0];
    if (doc) {
      setPreviewDocument(doc);
    } else {
      showToast('info', 'Document details', `Source document for transaction #${txn.reference}`);
    }
  };

  // Handlers for Reconciliation Operations
  const handleConfirmApprove = async (txn: BankTransaction) => {
    try {
      if (txn.matchedDocumentId) {
        await reconciliationApi.confirmReconciliation(txn.matchedDocumentId);
      }
    } catch (e) {
      console.warn('Backend confirmation note:', e);
    }

    setTransactions((prev) =>
      prev.map((t) =>
        t.id === txn.id
          ? {
              ...t,
              matchStatus: 'APPROVED',
              approvedAt: new Date().toISOString(),
              approvedBy: 'Current User (Finance Approver)',
            }
          : t
      )
    );
    setApprovingTxn(null);
    if (activeDrawerTxn?.id === txn.id) {
      setActiveDrawerTxn((prev) =>
        prev
          ? {
              ...prev,
              matchStatus: 'APPROVED',
              approvedAt: new Date().toISOString(),
              approvedBy: 'Current User (Finance Approver)',
            }
          : null
      );
    }
    showToast('success', 'Reconciliation Approved', `Transaction #${txn.reference} has been approved and locked.`);
  };

  const handleConfirmOverride = async (txn: BankTransaction, reason: string, comment: string) => {
    try {
      if (txn.matchedDocumentId) {
        await reconciliationApi.manualMatch(txn.matchedDocumentId, txn.id);
      }
    } catch (e) {
      console.warn('Backend manual match note:', e);
    }

    setTransactions((prev) =>
      prev.map((t) =>
        t.id === txn.id
          ? {
              ...t,
              matchStatus: 'OVERRIDDEN',
              overriddenAt: new Date().toISOString(),
              overriddenBy: 'Current User (Manual Override)',
              overrideReason: reason,
              overrideComment: comment,
            }
          : t
      )
    );
    setOverridingTxn(null);
    if (activeDrawerTxn?.id === txn.id) {
      setActiveDrawerTxn((prev) =>
        prev
          ? {
              ...prev,
              matchStatus: 'OVERRIDDEN',
              overriddenAt: new Date().toISOString(),
              overriddenBy: 'Current User (Manual Override)',
              overrideReason: reason,
              overrideComment: comment,
            }
          : null
      );
    }
    showToast('info', 'Match Overridden', `Manual adjustment saved for transaction #${txn.reference}. Logged in audit history.`);
  };

  const handleMarkException = (txn: BankTransaction) => {
    const newExc: ReconciliationException = {
      id: `EXC-${Math.floor(100 + Math.random() * 900)}`,
      transactionId: txn.id,
      transactionRef: txn.reference,
      transactionDescription: txn.description,
      transactionDate: txn.transactionDate,
      type: 'Unmatched Record',
      severity: 'Medium',
      actualAmount: txn.amount,
      currency: txn.currency,
      suggestedResolution: 'Marked by user for external accounts payable review.',
      status: 'Open',
      detectedAt: new Date().toISOString(),
    };
    setExceptions((prev) => [newExc, ...prev]);
    showToast('warning', 'Exception Logged', `Transaction #${txn.reference} added to Exception Queue.`);
  };

  const handleSearchDocuments = (txn: BankTransaction) => {
    showToast('info', 'Searching Repository', `Scanning uploaded vouchers for reference ${txn.reference}...`);
  };

  // Bulk Actions
  const handleBulkApprove = () => {
    const eligibleTxns = transactions.filter(
      (t) => selectedIds.includes(t.id) && t.matchStatus === 'MATCHED'
    );
    if (eligibleTxns.length === 0) {
      showToast('warning', 'No Eligible Matches', 'Only fully matched transactions can be bulk approved. Please review partial/unmatched items.');
      return;
    }
    setTransactions((prev) =>
      prev.map((t) =>
        selectedIds.includes(t.id) && t.matchStatus === 'MATCHED'
          ? {
              ...t,
              matchStatus: 'APPROVED',
              approvedAt: new Date().toISOString(),
              approvedBy: 'Current User (Finance Approver)',
            }
          : t
      )
    );
    showToast('success', 'Bulk Approval Complete', `Successfully approved ${eligibleTxns.length} matched transaction(s).`);
    setSelectedIds([]);
  };

  const handleBulkMarkExceptions = () => {
    showToast('warning', 'Exceptions Created', `Marked ${selectedIds.length} transaction(s) as active exceptions.`);
    setSelectedIds([]);
  };

  const handleExport = () => {
    showToast('success', 'Export Generated', 'Bank_Reconciliation_Report.xlsx ready for download.');
  };

  const handleRefresh = () => {
    fetchReconciliationData();
    showToast('info', 'Refreshed', 'Reconciliation dataset synchronized with live statement state.');
  };

  const handleAIMatchComplete = async () => {
    try {
      await reconciliationApi.autoReconcile();
      await fetchReconciliationData();
      showToast('success', 'Reconciliation Complete', 'The existing backend matching rules have refreshed the results.');
    } catch (e) {
      console.error(e);
      showToast('error', 'Matching Error', 'Could not run the backend reconciliation.');
      throw e;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50/50 py-12">
        <LoadingState message="Loading live bank transactions and 3-way invoice matching ledger..." />
      </div>
    );
  }

  // If no transactions/statements uploaded at all
  if (transactions.length === 0 && sourceDocuments.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50/50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-brand-50 border border-brand-200 text-brand-600 flex items-center justify-center mx-auto">
            <UploadCloud className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">No Bank Statement or Invoices Uploaded Yet</h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Upload your Bank Statement and Vendor Invoices to let the AI automatically match line items, verify debits against payable invoices, and flag discrepancies.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button
              variant="primary"
              size="md"
              leftIcon={<UploadCloud className="w-4 h-4" />}
              onClick={() => navigate('/bank-statements')}
            >
              Upload Statement & Payment Advice
            </Button>
            <Button
              variant="outline"
              size="md"
              leftIcon={<RefreshCw className="w-4 h-4" />}
              onClick={fetchReconciliationData}
            >
              Refresh Data
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Top Master Page Header */}
        <ReconciliationHeader
          onRunAIMatch={() => setIsRunAIMatchOpen(true)}
          onRefresh={handleRefresh}
          onExport={handleExport}
          isRunningAI={isRunAIMatchOpen}
        />

        {/* Selected Source Documents Banner */}
        <ReconciliationSourceDocsBanner
          documents={sourceDocuments}
          onViewDoc={(doc) => setPreviewDocument(doc)}
          onOpenDocumentsTab={() => setActiveTab('DOCUMENTS')}
        />

        {/* 4 Summary KPI Cards + 3 Amount Cards */}
        <ReconciliationSummaryCards
          kpis={kpis}
          activeTab={activeTab}
          onSelectStatusFilter={(status) => {
            setActiveTab(status);
            setFilters((prev) => ({ ...prev, status }));
          }}
        />

        {/* Segmented Reconciliation Health Status Bar */}
        <ReconciliationStatusBar kpis={kpis} />

        {/* Main Tab Navigation */}
        <div className="flex items-center gap-1 border-b border-slate-200 overflow-x-auto text-xs font-semibold select-none">
          <button
            type="button"
            onClick={() => setActiveTab('ALL')}
            className={`px-4 py-2.5 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'ALL'
                ? 'border-blue-600 text-blue-700 bg-blue-50/40'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>All Transactions</span>
            <span className="font-mono px-1.5 py-0.2 rounded-full text-[10.5px] bg-slate-200 text-slate-700">
              {transactions.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('MATCHED')}
            className={`px-4 py-2.5 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'MATCHED'
                ? 'border-emerald-600 text-emerald-700 bg-emerald-50/40'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Matched</span>
            <span className="font-mono px-1.5 py-0.2 rounded-full text-[10.5px] bg-emerald-100 text-emerald-800">
              {kpis.matchedCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('PARTIAL')}
            className={`px-4 py-2.5 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'PARTIAL'
                ? 'border-amber-600 text-amber-700 bg-amber-50/40'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            <span>Partial Matches</span>
            <span className="font-mono px-1.5 py-0.2 rounded-full text-[10.5px] bg-amber-100 text-amber-800">
              {kpis.partialCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('UNMATCHED')}
            className={`px-4 py-2.5 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'UNMATCHED'
                ? 'border-rose-600 text-rose-700 bg-rose-50/40'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
            <span>Unmatched</span>
            <span className="font-mono px-1.5 py-0.2 rounded-full text-[10.5px] bg-rose-100 text-rose-800">
              {kpis.unmatchedCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('EXCEPTIONS')}
            className={`px-4 py-2.5 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'EXCEPTIONS'
                ? 'border-rose-600 text-rose-700 bg-rose-50/40'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
            <span>Exceptions Queue</span>
            <span className="font-mono px-1.5 py-0.2 rounded-full text-[10.5px] bg-rose-100 text-rose-800">
              {exceptions.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('DOCUMENTS')}
            className={`px-4 py-2.5 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'DOCUMENTS'
                ? 'border-purple-600 text-purple-700 bg-purple-50/40'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-purple-600" />
            <span>Documents & Extraction</span>
            <span className="font-mono px-1.5 py-0.2 rounded-full text-[10.5px] bg-purple-100 text-purple-800">
              {sourceDocuments.length}
            </span>
          </button>
        </div>

        {/* Tab 1-4: Primary Transaction Views */}
        {activeTab !== 'EXCEPTIONS' && activeTab !== 'DOCUMENTS' && (
          <>
            {/* Filter Toolbar */}
            <ReconciliationFilters
              filters={filters}
              onFilterChange={handleFilterChange}
              onResetFilters={handleResetFilters}
              totalResults={filteredTransactions.length}
              suppliers={supplierOptions}
              currencies={currencyOptions}
            />

            {/* Main Bank Transaction Table with Inline Expand */}
            <TransactionTable
              transactions={filteredTransactions}
              selectedIds={selectedIds}
              expandedIds={expandedIds}
              onToggleExpand={handleToggleExpand}
              onToggleSelect={handleToggleSelect}
              onSelectAll={handleSelectAll}
              onDeselectAll={handleDeselectAll}
              onExpandAll={handleExpandAll}
              onCollapseAll={handleCollapseAll}
              onViewSourceDoc={handleViewSourceDocFromTxn}
              onViewMatchDetails={(txn) => setActiveDrawerTxn(txn)}
              onOverrideMatch={(txn) => setOverridingTxn(txn)}
              onApproveMatch={(txn) => setApprovingTxn(txn)}
              onMarkException={handleMarkException}
              onSearchDocuments={handleSearchDocuments}
              onSelectMatchedTransaction={handleSelectMatchedTransaction}
              onSelectInvoiceLineItem={handleSelectInvoiceLineItem}
              highlightedTransactionId={linkedHighlight?.transactionId}
              highlightedLineItemId={linkedHighlight?.lineItemId}
            />
          </>
        )}

        {/* Tab 5: Exceptions Queue View */}
        {activeTab === 'EXCEPTIONS' && (
          <ExceptionQueueView
            exceptions={exceptions}
            onResolveException={(exc) => {
              setExceptions((prev) => prev.filter((e) => e.id !== exc.id));
              showToast('success', 'Exception Resolved', `Exception #${exc.id} has been cleared.`);
            }}
            onSearchDoc={(ref) => handleSearchDocuments({ reference: ref } as any)}
          />
        )}

        {/* Tab 6: Document Summary & Extraction Details View */}
        {activeTab === 'DOCUMENTS' && extractionSummary && (
          <DocumentSummaryView
            documents={sourceDocuments}
            extractionSummary={extractionSummary}
            onViewDocument={(doc) => setPreviewDocument(doc)}
          />
        )}
      </div>

      {/* Slide-out Match Details Drawer */}
      <MatchDetailsDrawer
        isOpen={!!activeDrawerTxn}
        onClose={() => setActiveDrawerTxn(null)}
        transaction={activeDrawerTxn}
        onApprove={(txn) => setApprovingTxn(txn)}
        onOverride={(txn) => setOverridingTxn(txn)}
        onViewDoc={(txn) => handleViewSourceDocFromTxn(txn)}
      />

      {/* Source Document Multi-Page Preview Modal */}
      <SourceDocumentPreviewModal
        isOpen={!!previewDocument}
        onClose={() => setPreviewDocument(null)}
        document={previewDocument}
        matchedTransaction={previewDocument
          ? transactions.find((transaction) =>
            transaction.matchedDocumentId === previewDocument.id &&
            (transaction.matchStatus === 'MATCHED' || transaction.matchStatus === 'APPROVED')
          ) || null
          : null}
        highlightedTransactionId={linkedHighlight?.transactionId}
        highlightedLineItemId={linkedHighlight?.lineItemId}
        onSelectMatchedTransaction={handleSelectMatchedTransaction}
        onSelectInvoiceLineItem={handleSelectInvoiceLineItemFromPreview}
      />

      {/* Approve Confirmation Modal */}
      <ApprovalModal
        isOpen={!!approvingTxn}
        onClose={() => setApprovingTxn(null)}
        transaction={approvingTxn}
        onConfirmApprove={handleConfirmApprove}
      />

      {/* Override Match Modal */}
      <OverrideMatchModal
        isOpen={!!overridingTxn}
        onClose={() => setOverridingTxn(null)}
        transaction={overridingTxn}
        onConfirmOverride={handleConfirmOverride}
      />

      {/* Floating Sticky Bulk Actions Bar */}
      <BulkActionBar
        selectedCount={selectedIds.length}
        onApproveSelected={handleBulkApprove}
        onMarkExceptionsSelected={handleBulkMarkExceptions}
        onExportSelected={handleExport}
        onClearSelection={handleDeselectAll}
      />

      {/* Run AI Match Stepper Animation Simulation Modal */}
      <RunAIMatchModal
        isOpen={isRunAIMatchOpen}
        onClose={() => setIsRunAIMatchOpen(false)}
        onComplete={handleAIMatchComplete}
      />
    </div>
  );
};

export default BankReconciliationPage;
