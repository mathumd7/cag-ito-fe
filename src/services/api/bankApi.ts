import { BankStatement, BankTransaction } from '../../types';
import { apiClient, wrapResponse, ApiResponse } from './client';

let statementsState: BankStatement[] = [];

export interface TransactionFilterParams {
  search?: string;
  reference?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
}

export const bankApi = {
  // GET /api/v1/bank-statements
  async getBankStatements(): Promise<ApiResponse<BankStatement[]>> {
    const res = await apiClient.get<any[]>('/bank-statements');
    if (!Array.isArray(res.data)) {
      throw new Error('The server returned an invalid bank statement list.');
    }
    const statements = res.data.map(mapBackendStatement);
    statementsState = statements;
    return {
      data: statements,
      status: 200,
      timestamp: new Date().toISOString(),
    };
  },

  // GET /api/v1/bank-statements/:id
  async getBankStatementById(id: string): Promise<ApiResponse<BankStatement>> {
    const res = await apiClient.get<any>(`/bank-statements/${id}`);
    if (res?.data) {
      return {
        data: mapBackendStatement(res.data),
        status: 200,
        timestamp: new Date().toISOString(),
      };
    }
    throw new Error('The server did not return bank statement data.');
  },

  // GET /api/v1/bank-statements/:id/transactions
  async getTransactionsByStatementId(
    statementId: string,
    filters: TransactionFilterParams = {}
  ): Promise<ApiResponse<BankTransaction[]>> {
    const res = await apiClient.get<any[]>(`/bank-statements/${statementId}/transactions`, {
      search: filters.search,
      status: filters.status,
    });
    if (Array.isArray(res.data)) {
      const txs = res.data.map((t) => mapBackendTransaction(t, statementId));
      return {
        data: txs,
        status: 200,
        timestamp: new Date().toISOString(),
      };
    }
    throw new Error('The server did not return bank transactions.');
  },

  // GET /api/v1/bank-statements/transactions/:txId/matching-invoice
  async getMatchingInvoiceForTransaction(txId: string): Promise<ApiResponse<any>> {
    const res = await apiClient.get<any>(`/bank-statements/transactions/${txId}/matching-invoice`);
    return res;
  },

  // POST /api/v1/bank-statements/upload
  async uploadBankStatement(
    file: File,
    bankName?: string
  ): Promise<ApiResponse<BankStatement>> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (bankName?.trim()) formData.append('bankName', bankName.trim());

      const res = await apiClient.post<any>('/bank-statements/upload', formData);
      if (res && res.data) {
        const stmt = mapBackendStatement(res.data);
        statementsState = [stmt, ...statementsState];
        return {
          data: stmt,
          status: 201,
          timestamp: new Date().toISOString(),
        };
      }
    } catch (err: any) {
      console.error('Backend upload failed:', err);
      const uploadError = new Error(
        err?.message || 'Could not upload bank statement to the server.'
      ) as Error & { traceId?: string };
      uploadError.traceId = err?.traceId || err?.error?.traceId;
      throw uploadError;
    }

    throw new Error('Server did not return bank statement data.');
  },

  // DELETE /api/v1/bank-statements/:id
  async deleteBankStatement(id: string): Promise<ApiResponse<void>> {
    try {
      await apiClient.delete(`/bank-statements/${id}`);
    } catch (err) {
      console.warn(`Backend delete statement ${id} failed:`, err);
    }
    statementsState = statementsState.filter((s) => s.id !== id);
    return wrapResponse(undefined);
  },

  // DELETE /api/v1/bank-statements
  async clearAllStatements(): Promise<ApiResponse<void>> {
    try {
      await apiClient.delete('/bank-statements');
    } catch (err) {
      console.warn('Backend clear all bank statements failed:', err);
    }
    statementsState = [];
    return wrapResponse(undefined);
  },
};

function mapBackendTransaction(raw: any, statementId?: string): BankTransaction {
  const debit = raw.debit != null ? Number(raw.debit) : (raw.amount ? Number(raw.amount) : 0);
  const credit = raw.credit != null ? Number(raw.credit) : 0;
  return {
    id: String(raw.id),
    statementId: String(raw.statementId || statementId || ''),
    date: raw.transactionDate || '',
    reference: raw.reference || '',
    description: raw.description || '',
    debit,
    credit,
    amount: Number(raw.amount || debit || credit || 0),
    currency: raw.currency || '',
    counterparty: raw.counterparty || '',
    status: mapTransactionStatus(raw.status),
    matchedInvoiceId: raw.matchedInvoiceId ? String(raw.matchedInvoiceId) : undefined,
    reconciliationId: raw.reconciliationId ? String(raw.reconciliationId) : undefined,
  };
}

function mapTransactionStatus(status?: string): 'Reconciled' | 'Partially Matched' | 'Unmatched' | 'Exception' {
  if (!status) return 'Unmatched';
  const upper = status.toUpperCase();
  if (upper.includes('RECONCILED') || upper.includes('MATCHED')) return 'Reconciled';
  if (upper.includes('PARTIAL')) return 'Partially Matched';
  if (upper.includes('EXCEPTION') || upper.includes('MANUAL')) return 'Exception';
  return 'Unmatched';
}

function mapBackendStatement(raw: any): BankStatement {
  const txs = (raw.transactions || []).map((t: any) => mapBackendTransaction(t, raw.id));
  return {
    id: String(raw.id),
    statementName: raw.statementName || raw.fileName || 'Bank Statement',
    bankName: raw.bankName || '',
    accountNumber: raw.accountNumber || '',
    statementPeriod: raw.statementPeriod || '',
    transactionCount: raw.transactionCount != null ? Number(raw.transactionCount) : txs.length,
    totalDebit: Number(raw.totalDebit || 0),
    totalCredit: Number(raw.totalCredit || 0),
    processingStatus: raw.processingStatus || 'Extraction Review Required',
    uploadedDate: raw.uploadedDate || '',
    fileName: raw.fileName || raw.statementName || '',
    fileSize: raw.fileSize || '',
    transactions: txs,
  };
}
