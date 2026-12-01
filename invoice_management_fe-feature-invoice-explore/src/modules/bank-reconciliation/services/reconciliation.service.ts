import { apiClient, ApiResponse, wrapResponse } from '../../../services/api/client';
import {
  BankStatement,
  BankTransaction,
  ReconciliationMatch,
  PaymentAdvice,
  MatchStatus,
  ApprovalStatus,
  MatchedDocument,
  RejectionReason,
} from '../types/reconciliation.types';

export interface ReconciliationFilterCriteria {
  search?: string;
  status?: string;
  approvalStatus?: string;
  supplier?: string;
  dateFrom?: string;
  dateTo?: string;
}

export const reconciliationService = {
  /**
   * Fetches real uploaded bank statements from backend.
   */
  async getBankStatements(): Promise<ApiResponse<BankStatement[]>> {
    const res = await apiClient.get<any[]>('/bank-statements');
    if (!Array.isArray(res.data)) {
      throw new Error('The server returned an invalid bank statement list.');
    }
    return wrapResponse(res.data.map(mapBackendStatement));
  },

  /**
   * Fetches real bank transactions for a specific statement.
   */
  async getStatementTransactions(
    statementId: string,
    filters: { search?: string; status?: string } = {}
  ): Promise<ApiResponse<BankTransaction[]>> {
    const res = await apiClient.get<any[]>(`/bank-statements/${statementId}/transactions`, {
      search: filters.search,
      status: filters.status,
    });
    if (!Array.isArray(res.data)) {
      throw new Error('The server returned an invalid bank transaction list.');
    }
    return wrapResponse(res.data.map((raw) => mapBackendTransaction(raw, statementId)));
  },

  /**
   * Fetches reconciliation match records.
   */
  async getReconciliations(
    filters: ReconciliationFilterCriteria = {}
  ): Promise<ApiResponse<ReconciliationMatch[]>> {
    const res = await apiClient.get<any[]>('/reconciliations', {
      search: filters.search,
      matchStatus: filters.status,
    });
    if (!Array.isArray(res.data)) {
      throw new Error('The server returned an invalid reconciliation result list.');
    }
    return wrapResponse(res.data.map(mapBackendReconciliationMatch));
  },

  /**
   * Fetches single reconciliation match details by ID.
   */
  async getReconciliation(matchId: string): Promise<ReconciliationMatch> {
    const res = await apiClient.get<any>(`/reconciliations/${matchId}`);
    if (res && res.data) {
      return mapBackendReconciliationMatch(res.data);
    }
    throw new Error('No reconciliation data available from backend.');
  },

  /**
   * Fetches payment advice / supporting document by ID.
   */
  async getPaymentAdvice(documentId: string): Promise<PaymentAdvice | null> {
    const res = await apiClient.get<any>(`/invoices/${documentId}`);
    if (!res?.data) throw new Error('The server did not return the linked invoice.');
    return mapBackendPaymentAdvice(res.data);
  },

  /**
   * Finds matching extracted documents for manual linking.
   */
  async findMatchingDocuments(criteria?: { query?: string }): Promise<MatchedDocument[]> {
    try {
      const res = await apiClient.get<any>('/invoices', {
        search: criteria?.query,
        pageSize: 50,
      });
      const items = res?.data?.items || res?.data || [];
      if (Array.isArray(items)) {
        return items.map((raw: any) => ({
          id: String(raw.id),
          documentType: raw.documentType || (raw.originalFilename?.toLowerCase().includes('advice') ? 'Payment Advice' : 'Tax Invoice'),
          documentNumber: raw.invoiceNumber || raw.documentNumber || String(raw.id),
          amount: Number(raw.totalAmount || raw.amount || 0),
          date: raw.invoiceDate || raw.date,
          counterparty: raw.vendor?.name || raw.customerName,
        }));
      }
    } catch (err) {
      console.warn('Find matching documents API unavailable:', err);
      throw err;
    }
    return [];
  },

  /**
   * Confirms reconciliation match (Transition to APPROVED).
   */
  async confirmMatch(matchId: string): Promise<ReconciliationMatch> {
    const res = await apiClient.post<any>(`/reconciliations/${matchId}/confirm`);
    if (res && res.data) {
      return mapBackendReconciliationMatch(res.data);
    }
    throw new Error('Confirmation requires backend connectivity.');
  },

  /**
   * Rejects reconciliation match with required business reason.
   */
  async rejectMatch(
    matchId: string,
    reason: RejectionReason | string,
    comment: string
  ): Promise<ReconciliationMatch> {
    const res = await apiClient.post<any>(`/reconciliations/${matchId}/reject`, {
      reason: `${reason}: ${comment}`,
    });
    if (res && res.data) {
      return mapBackendReconciliationMatch(res.data);
    }
    throw new Error('Rejection requires backend connectivity.');
  },

  /**
   * Links a bank transaction to a payment advice document manually.
   */
  async createManualMatch(request: {
    bankTransactionId: string;
    matchedDocumentId: string;
    matchedDocumentType?: string;
  }): Promise<ReconciliationMatch> {
    const res = await apiClient.post<any>(`/reconciliations/manual-match`, {
      transactionId: request.bankTransactionId,
      documentId: request.matchedDocumentId,
      documentType: request.matchedDocumentType,
      user: 'Current User (Finance Approver)',
    });
    if (res && res.data) {
      return mapBackendReconciliationMatch(res.data);
    }
    throw new Error('Manual match requires backend connectivity.');
  },

  /**
   * Executes AI automatic reconciliation engine on backend.
   */
  async autoReconcile(): Promise<ApiResponse<any>> {
    return apiClient.post<any>('/reconciliations/auto-reconcile');
  },
};

// ==========================================
// DATA MAPPERS (Pure Source -> Domain Model)
// ==========================================

function mapBackendStatement(raw: any): BankStatement {
  return {
    id: String(raw.id),
    statementName: raw.statementName || '',
    bankName: raw.bankName || '',
    accountNumber: raw.accountNumber || '',
    statementPeriod: raw.statementPeriod || '',
    statementDate: raw.uploadedDate,
    transactionCount: Number(raw.transactionCount || (raw.transactions?.length ?? 0)),
    totalDebit: Number(raw.totalDebit || 0),
    totalCredit: Number(raw.totalCredit || 0),
    processingStatus: raw.processingStatus || 'Extraction Review Required',
    uploadedDate: raw.uploadedDate || '',
    fileName: raw.fileName || raw.statementName || '',
    fileSize: raw.fileSize,
    documentId: raw.documentId,
  };
}

function mapBackendTransaction(raw: any, statementId: string): BankTransaction {
  const debit = raw.debit != null ? Number(raw.debit) : undefined;
  const credit = raw.credit != null ? Number(raw.credit) : undefined;
  const amount = Number(raw.amount != null ? raw.amount : debit || credit || 0);

  return {
    id: String(raw.id),
    statementId: String(raw.statementId || statementId),
    statementName: raw.statementName,
    statementDate: raw.statementDate,
    transactionDate: raw.date || raw.transactionDate || '',
    valueDate: raw.valueDate || raw.date || raw.transactionDate || '',
    description: raw.description || raw.counterparty || '',
    reference: raw.reference || '',
    type: debit != null && debit > 0 ? 'WITHDRAWAL' : credit != null && credit > 0 ? 'DEPOSIT' : 'UNKNOWN',
    deposit: credit,
    withdrawal: debit,
    depositAmount: credit,
    withdrawalAmount: debit,
    amount,
    currency: raw.currency || '',
    bankAccount: raw.bankAccount || '',
    bankName: raw.bankName || '',
    counterparty: raw.counterparty,
    invoiceReference: raw.invoiceReference,
    status: raw.status || '',
    matchedDocumentId: raw.matchedInvoiceId ? String(raw.matchedInvoiceId) : undefined,
    matchedDocumentType: 'Invoice',
    matchedReference: raw.invoiceReference || raw.reference,
  };
}

function mapBackendReconciliationMatch(raw: any): ReconciliationMatch {
  const criteria = raw.criteriaMatches || {};
  const criterionPassed = (value?: string) => value?.toUpperCase() === 'PASS';
  const referenceMatch = criterionPassed(criteria.referenceMatch);
  const amountMatch = criterionPassed(criteria.amountMatch);
  const currencyMatch = criterionPassed(criteria.currencyMatch);
  const counterpartyMatch = criterionPassed(criteria.vendorMatch);
  const dateRelationship = criterionPassed(criteria.dateMatch);

  const matchStatus: MatchStatus =
    raw.matchStatus === 'MATCHED'
      ? 'MATCHED'
      : raw.matchStatus === 'PARTIAL MATCH' || raw.matchStatus === 'PARTIAL'
      ? 'PARTIAL'
      : raw.matchStatus === 'MISMATCH' || raw.matchStatus === 'EXCEPTION'
      ? 'EXCEPTION'
      : raw.matchStatus === 'MANUAL REVIEW'
      ? 'EXCEPTION'
      : 'UNMATCHED';

  const approvalStatus: ApprovalStatus = raw.reconciledAt ? 'APPROVED' : 'PENDING_REVIEW';
  const confidence = raw.matchScore != null ? Number(raw.matchScore) / 100 : 0;

  const txAmount = raw.transactionAmount != null ? Number(raw.transactionAmount) : 0;
  const docAmount = raw.invoiceAmount != null ? Number(raw.invoiceAmount) : 0;
  const difference = Math.abs(txAmount - docAmount);
  const currency = raw.currency || '';
  const invoiceId = raw.invoiceId ? String(raw.invoiceId) : undefined;

  const bankTx: BankTransaction = {
    id: String(raw.transactionId || raw.id),
    statementId: String(raw.statementId || ''),
    transactionDate: raw.transactionDate || '',
    valueDate: raw.transactionDate || '',
    description: raw.transactionDescription || raw.counterparty || '',
    reference: raw.transactionReference || '',
    type: 'UNKNOWN',
    amount: txAmount,
    currency,
    bankAccount: raw.bankAccount || '',
    bankName: raw.bankName || '',
    counterparty: raw.counterparty,
    status: matchStatus === 'MATCHED' ? 'Reconciled'
      : matchStatus === 'PARTIAL' ? 'Partially Matched'
      : matchStatus === 'EXCEPTION' ? 'Exception'
      : 'Unmatched',
    matchStatus,
    matchedDocumentId: matchStatus === 'MATCHED' ? invoiceId : undefined,
    matchedDocumentType: invoiceId ? 'Invoice' : undefined,
  };

  const factors = [
    {
      factor: 'Reference Match',
      matched: referenceMatch,
      sourceValue: raw.transactionReference || '—',
      targetValue: raw.invoiceNumber || '—',
    },
    {
      factor: 'Amount Match',
      matched: amountMatch,
      sourceValue: `${currency} ${txAmount.toLocaleString()}`.trim(),
      targetValue: `${currency} ${docAmount.toLocaleString()}`.trim(),
    },
    {
      factor: 'Currency Match',
      matched: currencyMatch,
      sourceValue: currency || '—',
      targetValue: currency || '—',
    },
    {
      factor: 'Counterparty Relationship',
      matched: counterpartyMatch,
      sourceValue: raw.counterparty || '—',
      targetValue: raw.vendorName || '—',
    },
  ];

  const matchedDocs: MatchedDocument[] = invoiceId
    ? [
        {
          id: invoiceId,
          documentType: 'Invoice',
          documentNumber: raw.invoiceNumber || '',
          amount: docAmount,
          date: raw.invoiceDate,
          counterparty: raw.vendorName,
        },
      ]
    : [];

  const paymentAdvice: PaymentAdvice | undefined = invoiceId
    ? {
        id: invoiceId,
        documentName: raw.invoiceNumber || '',
        documentType: 'Invoice',
        pvNumber: raw.invoiceNumber || '',
        company: raw.vendorName || '',
        payeeTo: raw.customerName || '',
        chequeDate: raw.invoiceDate || '',
        chequeAmount: docAmount,
        bank: '',
        accountNumber: '',
        currency,
        totalAmount: docAmount,
        voucherRecords: [],
      }
    : undefined;

  return {
    id: String(raw.id),
    transactionId: String(raw.transactionId || ''),
    documentId: raw.invoiceId ? String(raw.invoiceId) : undefined,
    matchStatus,
    approvalStatus,
    matchType: 'ONE_TO_ONE',
    matchConfidence: confidence,
    confidenceScore: confidence,
    confidenceLevel: confidence >= 0.9 ? 'HIGH' : confidence >= 0.7 ? 'MEDIUM' : 'LOW',
    factors,
    difference,
    differenceAmount: difference,
    matchEvidence: {
      referenceMatch,
      amountMatch,
      currencyMatch,
      counterpartyMatch,
      dateRelationship,
      referenceValueBank: raw.transactionReference,
      referenceValueDocument: raw.invoiceNumber,
      amountValueBank: txAmount,
      amountValueDocument: docAmount,
      currencyValueBank: currency,
      currencyValueDocument: currency,
      counterpartyValueBank: raw.counterparty,
      counterpartyValueDocument: raw.vendorName,
    },
    evidence: {
      referenceMatch,
      amountMatch,
      currencyMatch,
      counterpartyMatch,
      dateRelationship,
      referenceValueBank: raw.transactionReference,
      referenceValueDocument: raw.invoiceNumber,
      amountValueBank: txAmount,
      amountValueDocument: docAmount,
      currencyValueBank: currency,
      currencyValueDocument: currency,
      counterpartyValueBank: raw.counterparty,
      counterpartyValueDocument: raw.vendorName,
    },
    matchExplanation: raw.notes || '',
    bankTransaction: bankTx,
    paymentAdvice,
    matchedDocuments: matchedDocs,
    audit: {
      matchedBy: raw.reconciledBy ? 'Manual Override' : 'Rule Engine',
      matchedAt: raw.reconciledAt || '',
      reviewedBy: raw.reconciledBy,
      reviewedAt: raw.reconciledAt,
    },
    matchedBy: raw.reconciledBy ? 'Manual Override' : 'Rule Engine',
    matchedAt: raw.reconciledAt || '',
    reviewedBy: raw.reconciledBy,
    reviewedAt: raw.reconciledAt,
  };
}

function mapBackendPaymentAdvice(raw: any): PaymentAdvice {
  return {
    id: String(raw.id),
    documentName: raw.originalFilename || raw.documentName || raw.invoiceNumber || '',
    documentType: 'Invoice',
    pvNumber: raw.invoiceNumber || '',
    company: raw.vendor?.name || '',
    payeeTo: raw.customerName || '',
    chequeDate: raw.invoiceDate || '',
    chequeAmount: raw.totalAmount != null ? Number(raw.totalAmount) : undefined,
    bank: raw.vendor?.bankName || '',
    accountNumber: raw.vendor?.bankAccountNumber || '',
    currency: raw.currency || '',
    totalAmount: raw.totalAmount != null ? Number(raw.totalAmount) : undefined,
    voucherRecords: [],
  };
}
