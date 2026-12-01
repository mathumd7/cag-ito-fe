import { BankTransaction, FilterState, ReconciliationKPIs } from '../types/reconciliation.types';

export const formatCurrency = (amount: number | undefined, currency: string = 'SGD'): string => {
  if (amount === undefined || isNaN(amount)) return '-';
  return `${currency} ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const calculateKPIs = (transactions: BankTransaction[]): ReconciliationKPIs => {
  const total = transactions.length;
  const matched = transactions.filter((t) => t.matchStatus === 'MATCHED' || t.status === 'MATCHED' || t.status === 'Reconciled').length;
  const partial = transactions.filter((t) => t.matchStatus === 'PARTIAL' || t.status === 'Partially Matched').length;
  const unmatched = transactions.filter((t) => t.matchStatus === 'UNMATCHED' || t.status === 'Unmatched').length;
  const exceptions = transactions.filter((t) => t.matchStatus === 'EXCEPTION' || t.hasException || t.status === 'Exception').length;
  const approved = transactions.filter((t) => t.approvalStatus === 'APPROVED').length;
  const pendingReview = transactions.filter((t) => !t.approvalStatus || t.approvalStatus === 'PENDING_REVIEW').length;

  const totalBankAmount = transactions.reduce((sum, t) => sum + (t.depositAmount || t.amount || 0), 0);
  const matchedAmount = transactions
    .filter((t) => t.matchStatus === 'MATCHED' || t.status === 'MATCHED' || t.status === 'Reconciled')
    .reduce((sum, t) => sum + (t.depositAmount || t.amount || 0), 0);
  const unreconciledAmount = Math.max(0, totalBankAmount - matchedAmount);

  const matchedPercentage = total > 0 ? Math.round((matched / total) * 100) : 0;
  const partialPercentage = total > 0 ? Math.round((partial / total) * 100) : 0;
  const unmatchedPercentage = total > 0 ? Math.round((unmatched / total) * 100) : 0;

  return {
    totalTransactions: total,
    matchedCount: matched,
    partialCount: partial,
    unmatchedCount: unmatched,
    exceptionCount: exceptions,
    approvedCount: approved,
    pendingReviewCount: pendingReview,
    totalBankAmount,
    matchedAmount,
    unreconciledAmount,
    matchedPercentage,
    partialPercentage,
    unmatchedPercentage,
  };
};

export const filterTransactions = (
  transactions: BankTransaction[],
  filters: FilterState
): BankTransaction[] => {
  return transactions.filter((t) => {
    // Status filter
    if (filters.status !== 'ALL') {
      if (filters.status === 'EXCEPTIONS') {
        if (!t.hasException && t.matchStatus !== 'PARTIAL' && t.matchStatus !== 'UNMATCHED' && t.matchStatus !== 'EXCEPTION') return false;
      } else if (t.matchStatus && t.matchStatus !== filters.status && t.status !== filters.status) {
        return false;
      }
    }

    // Supplier / Vendor filter
    if (filters.supplier !== 'ALL') {
      const matchSupplier = (t.matchedSupplier || '').toLowerCase();
      const desc = t.description.toLowerCase();
      if (!matchSupplier.includes(filters.supplier.toLowerCase()) && !desc.includes(filters.supplier.toLowerCase())) {
        return false;
      }
    }

    // Currency filter
    if (filters.currency !== 'ALL' && t.currency !== filters.currency) {
      return false;
    }

    // Confidence filter
    if (filters.confidence !== 'ALL' && t.confidenceScore !== undefined) {
      if (filters.confidence === 'HIGH' && t.confidenceScore < 90) return false;
      if (filters.confidence === 'MEDIUM' && (t.confidenceScore < 70 || t.confidenceScore >= 90)) return false;
      if (filters.confidence === 'LOW' && (t.confidenceScore >= 70 || t.confidenceScore === 0)) return false;
      if (filters.confidence === 'ZERO' && t.confidenceScore > 0) return false;
    }

    // Search Query
    if (filters.searchQuery.trim() !== '') {
      const q = filters.searchQuery.toLowerCase().trim();
      const textToSearch = [
        t.description,
        t.reference,
        t.matchedDocumentName || '',
        t.matchedSupplier || '',
        t.amount.toString(),
        t.bankAccount,
        t.matchType || '',
      ].join(' ').toLowerCase();

      if (!textToSearch.includes(q)) return false;
    }

    return true;
  });
};
