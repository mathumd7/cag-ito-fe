import { BankStatement, DocumentProcessingStatus } from './bankStatement.types';
import { BankTransaction } from './bankTransaction.types';
import { PaymentAdvice, SupportingDocumentType, VoucherRecord } from './paymentAdvice.types';

export * from './bankStatement.types';
export * from './bankTransaction.types';
export * from './paymentAdvice.types';

export type MatchStatus = 'MATCHED' | 'PARTIAL' | 'UNMATCHED' | 'EXCEPTION';

export type ApprovalStatus = 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED' | 'OVERRIDDEN';

export type MatchType = 'ONE_TO_ONE' | 'ONE_TO_MANY' | 'MANY_TO_ONE' | 'PARTIAL' | 'UNMATCHED';

export type ConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW';

export type RejectionReason =
  | 'INCORRECT_MATCH'
  | 'AMOUNT_DIFFERENCE'
  | 'REFERENCE_MISMATCH'
  | 'VENDOR_MISMATCH'
  | 'DUPLICATE'
  | 'OTHER';

export interface MatchFactor {
  factor: string;
  matched: boolean;
  sourceValue?: string;
  targetValue?: string;
}

export interface MatchedDocument {
  id: string;
  documentType: SupportingDocumentType | 'Tax Invoice' | 'Payment Advice' | 'Invoice' | string;
  documentNumber: string;
  amount: number;
  date?: string;
  counterparty?: string;
  voucherRecords?: VoucherRecord[];
}

export interface LineItemRecord {
  id?: string;
  matchedTransactionId?: string;
  description?: string;
  quantity?: number;
  unit?: string;
  unitPrice?: number;
  amount?: number;
  matched?: boolean;
  voucherNumber?: string;
  supplierVoucherNumber?: string;
  projectNumber?: string;
  voucherDate?: string;
  bankAmount?: number;
  documentAmount?: number;
  currency?: string;
  status?: string;
}

export interface AIExplanationCriteria {
  referenceMatch?: boolean;
  referenceScore?: number;
  amountMatch?: boolean;
  amountScore?: number;
  currencyMatch?: boolean;
  currencyScore?: number;
  supplierMatch?: boolean;
  supplierScore?: number;
  dateMatch?: boolean;
  dateScore?: number;
}

export interface AIExplanation {
  overallConfidence: number;
  verdict: string;
  summary: string;
  criteria?: AIExplanationCriteria;
  reasoningPoints: string[];
  discrepancyNote?: string;
}

export interface MatchEvidence {
  referenceMatch: boolean;
  amountMatch: boolean;
  currencyMatch: boolean;
  counterpartyMatch: boolean;
  dateRelationship: boolean;
  referenceValueBank?: string;
  referenceValueDocument?: string;
  amountValueBank?: number;
  amountValueDocument?: number;
  currencyValueBank?: string;
  currencyValueDocument?: string;
  counterpartyValueBank?: string;
  counterpartyValueDocument?: string;
}

export interface ReconciliationAudit {
  matchedBy: 'AI / Auto Reconciliation' | 'Manual Override' | 'Rule Engine' | 'AI Reconciliation Engine';
  matchedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface ReconciliationMatch {
  id: string;
  transactionId: string;
  documentId?: string;
  
  // Status Separation
  matchStatus: MatchStatus;
  approvalStatus: ApprovalStatus;
  matchType: MatchType;
  
  // AI Metrics derived from backend
  matchConfidence: number; // 0.0 to 1.0 (e.g. 0.98)
  confidenceScore: number;
  confidenceLevel: ConfidenceLevel;
  factors: MatchFactor[];
  difference: number;
  differenceAmount: number;
  
  matchEvidence?: MatchEvidence;
  evidence?: MatchEvidence;
  matchExplanation?: string;
  
  // Domain records
  bankTransaction: BankTransaction;
  paymentAdvice?: PaymentAdvice;
  matchedDocuments: MatchedDocument[];
  supportingDocuments?: SourceDocument[];
  
  // Audit Trail
  audit?: ReconciliationAudit;
  matchedBy?: 'AI / Auto Reconciliation' | 'Manual Override' | 'Rule Engine' | 'AI Reconciliation Engine';
  matchedAt?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
  rejectionComment?: string;
  overrideReason?: string;
  overrideComment?: string;
}

export interface ReconciliationException {
  id: string;
  transactionId: string;
  transactionRef: string;
  transactionDescription: string;
  transactionDate: string;
  type: 'Amount Discrepancy' | 'Unmatched Record' | 'Missing Reference' | 'Duplicate Candidate' | 'Counterparty Name Ambiguity' | string;
  severity: 'High' | 'Medium' | 'Low' | string;
  expectedAmount?: number;
  actualAmount?: number;
  bankAmount?: number;
  difference?: number;
  currency: string;
  reason?: string;
  suggestedResolution: string;
  status: 'Open' | 'Under Review' | 'Resolved' | 'Ignored' | string;
  detectedAt: string;
}

export interface SourceDocument {
  id: string;
  fileName: string;
  documentType: SupportingDocumentType;
  uploadSource: 'Email Attachment' | 'Manual Upload' | 'SFTP Import';
  uploadDate: string;
  fileSize: string;
  pages: number;
  processingStatus: DocumentProcessingStatus;
  extractionStatus: 'Extracted' | 'Partial' | 'Pending';
  extractedRecordsCount: number;
  totalAmount: number;
  currency: string;
  accountOrVendor: string;
  matchedCount: number;
  unmatchedCount: number;
  previewPages: string[];
  rawStatement?: BankStatement;
  rawPaymentAdvice?: PaymentAdvice;
  rawInvoice?: any;
  rawTransactions?: BankTransaction[];
  ocrBoxesAvailable?: boolean;
}

export interface ReconciliationKPIs {
  totalTransactions: number;
  matchedCount: number;
  partialCount: number;
  unmatchedCount: number;
  exceptionCount: number;
  approvedCount: number;
  pendingReviewCount: number;
  totalBankAmount: number;
  matchedAmount: number;
  unreconciledAmount: number;
  matchedPercentage: number;
  partialPercentage: number;
  unmatchedPercentage: number;
}

export interface FilterState {
  status: string;
  approvalStatus?: string;
  supplier: string;
  currency: string;
  dateFrom: string;
  dateTo: string;
  confidence: string;
  searchQuery: string;
}

export interface ExtractionSummaryData {
  bankStatement: {
    fileName: string;
    totalTransactions: number;
    depositsTotal: number;
    withdrawalsTotal: number;
    netCashFlow: number;
    currency: string;
    statementPeriod: string;
    accountNumber: string;
    bankName: string;
  };
  paymentAdvice: {
    fileName: string;
    totalVouchers: number;
    totalAmount: number;
    allocatedAmount: number;
    unallocatedAmount: number;
    currency: string;
    supplierName: string;
    paymentReference: string;
    paymentDate: string;
  };
}
