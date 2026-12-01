export type TransactionType = 'DEPOSIT' | 'WITHDRAWAL' | 'UNKNOWN';

export interface BankTransaction {
  id: string;
  statementId: string;
  statementName?: string;
  statementDate?: string;
  transactionDate: string;
  valueDate: string;
  description: string;
  reference: string;
  type: TransactionType;
  deposit?: number;
  withdrawal?: number;
  depositAmount?: number;
  withdrawalAmount?: number;
  amount: number;
  currency: string;
  bankAccount: string;
  bankName: string;
  counterparty?: string;
  invoiceReference?: string;
  
  // Reconciliation Linkages & Status
  status?: 'Unmatched' | 'Partially Matched' | 'MATCHED' | 'Reconciled' | 'Exception' | string;
  matchStatus?: 'MATCHED' | 'PARTIAL' | 'UNMATCHED' | 'EXCEPTION' | 'APPROVED' | 'OVERRIDDEN' | 'REJECTED' | string;
  approvalStatus?: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED' | 'OVERRIDDEN' | string;
  matchConfidence?: number;
  confidenceScore?: number;
  matchedAmount?: number;
  difference?: number;
  matchedDocumentId?: string;
  matchedDocumentName?: string;
  matchedDocumentType?: 'Payment Advice' | 'Tax Invoice' | 'Invoice' | 'Credit Note' | 'Debit Note' | 'Other Supporting Document' | string;
  matchedReference?: string;
  matchedSupplier?: string;
  matchType?: 'ONE_TO_ONE' | 'ONE_TO_MANY' | 'MANY_TO_ONE' | 'PARTIAL' | 'UNMATCHED' | string;
  hasException?: boolean;
  aiExplanation?: any;
  lineItems?: any[];
  lineItemsCount?: number;
  matchedInvoices?: any[];
  
  // Audit / Action timestamps
  approvedAt?: string;
  approvedBy?: string;
  overriddenAt?: string;
  overriddenBy?: string;
  overrideReason?: string;
  overrideComment?: string;
  rejectedAt?: string;
  rejectedBy?: string;
}
