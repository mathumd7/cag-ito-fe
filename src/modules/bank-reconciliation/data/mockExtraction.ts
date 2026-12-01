// Real extraction summaries are computed dynamically from backend documents.
// No mock/fake financial records are stored here.
import { ExtractionSummaryData } from '../types/reconciliation.types';

export const mockExtractionSummary: ExtractionSummaryData = {
  bankStatement: {
    fileName: 'statement.pdf',
    totalTransactions: 0,
    depositsTotal: 0,
    withdrawalsTotal: 0,
    netCashFlow: 0,
    currency: 'SGD',
    statementPeriod: 'Current Period',
    accountNumber: '',
    bankName: 'UOB',
  },
  paymentAdvice: {
    fileName: 'payment_advice.pdf',
    totalVouchers: 0,
    totalAmount: 0,
    allocatedAmount: 0,
    unallocatedAmount: 0,
    currency: 'SGD',
    supplierName: '',
    paymentReference: '',
    paymentDate: '',
  },
};
