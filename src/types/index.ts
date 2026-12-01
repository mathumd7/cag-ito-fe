// ==========================================
// DATA MODELS & TYPES
// ==========================================

export type ProcessingStatus = 
  | 'Processing' 
  | 'Pending Review' 
  | 'Validated' 
  | 'Rejected' 
  | 'Failed' 
  | 'Exception';

export type ApprovalStatus = 
  | 'Pending' 
  | 'Approved' 
  | 'Rejected' 
  | 'Auto-Approved';

export type DocumentSource = 
  | 'Manual Upload' 
  | 'Email Attachment' 
  | 'API' 
  | 'SFTP Import';

export type MatchStatus = 
  | 'MATCHED' 
  | 'PARTIAL MATCH' 
  | 'MISMATCH' 
  | 'UNMATCHED' 
  | 'MANUAL REVIEW';

export type ExceptionSeverity = 'Low' | 'Medium' | 'High' | 'Critical';

export type ExceptionStatus = 'Open' | 'Under Review' | 'Resolved' | 'Rejected';

export type ExceptionType = 
  | 'Extraction Error' 
  | 'Validation Error' 
  | 'Duplicate Invoice' 
  | 'PO Mismatch' 
  | 'DO Mismatch' 
  | 'Bank Mismatch' 
  | 'Email Processing Error' 
  | 'Unsupported File';

// Vendor Model
export interface Vendor {
  id: string;
  name: string;
  registrationNumber: string;
  address: string;
  email?: string;
  phone?: string;
  taxId?: string;
  bankAccount?: string;
  status?: 'Active' | 'Under Review' | 'Inactive';
}

// Line Item Model
export interface InvoiceLineItem {
  id: string;
  description: string;
  grade?: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  amount: number;
  confidence?: number;
}

// Validation Step/Rule Result
export interface ValidationResult {
  id: string;
  category: 'Mandatory' | 'Invoice Number' | 'Duplicate Check' | 'Amount & Tax' | 'PO Match' | 'DO Match' | 'Bank Match';
  status: 'Pass' | 'Warning' | 'Fail';
  message: string;
  details?: string;
  timestamp: string;
}

// Processing History / Audit step
export interface ProcessingHistory {
  id: string;
  step: 'Uploaded' | 'OCR Completed' | 'Extraction Completed' | 'Validation Completed' | 'Under Review' | 'Confirmed' | 'Rejected';
  timestamp: string;
  performedBy: string;
  notes?: string;
  status: 'Success' | 'In Progress' | 'Warning' | 'Failed';
}

// Invoice Model
export interface Invoice {
  id: string;
  invoiceNumber: string;
  vendor: Vendor;
  invoiceDate: string;
  dueDate: string;
  poNumber: string;
  doNumber: string;
  customerName?: string;
  rejectionReason?: string;
  currency: string;
  paymentTerms: string;
  subtotal: number;
  discount: number;
  freight: number;
  gst: number;
  totalAmount: number;
  confidence: number;
  processingStatus: ProcessingStatus;
  approvalStatus: ApprovalStatus;
  source: DocumentSource;
  sourceReference?: string; // e.g. Email ID or Upload Batch
  uploadedDate?: string;
  extractedDate?: string;
  validatedDate?: string;
  originalDocumentUrl?: string;
  documentType?: 'pdf' | 'png' | 'jpg' | 'jpeg';
  documentSize?: string;
  documentName?: string;
  documentId?: string;
  lineItems: InvoiceLineItem[];
  validationResults: ValidationResult[];
  history?: ProcessingHistory[];
  processingHistory?: ProcessingHistory[];
  createdAt?: string;
  updatedAt?: string;
  reconciliationId?: string;
  reconciliationStatus?: string;
  matchedTransactionId?: string;
  matchedTransactionReference?: string;
  matchedStatementId?: string;
  assignedReviewer?: string;
  comments?: string;
}

// Email Model
export interface EmailAttachment {
  id: string;
  filename: string;
  fileType: string;
  size: string;
  processingStatus: ProcessingStatus;
  extractedInvoiceId?: string;
  url?: string;
  extractedDate?: string;
}

export interface Email {
  id: string;
  sender: string;
  senderName?: string;
  recipient: string;
  subject: string;
  receivedDate: string;
  bodyPreview: string;
  attachments: EmailAttachment[];
  processingStatus: ProcessingStatus;
  invoiceNumber?: string;
  vendorName?: string;
  isRead?: boolean;
}

// Bank Statement & Transaction Models
export interface BankTransaction {
  id: string;
  statementId: string;
  date: string;
  reference: string;
  description: string;
  debit?: number;
  credit?: number;
  amount: number;
  currency: string;
  counterparty: string;
  status: 'Reconciled' | 'Partially Matched' | 'Unmatched' | 'Exception';
  matchedInvoiceId?: string;
  matchedInvoiceNumber?: string;
  invoiceReference?: string;
  reconciliationId?: string;
}

export interface BankStatement {
  id: string;
  statementName: string;
  bankName: string;
  accountNumber: string;
  statementPeriod: string;
  transactionCount: number;
  totalDebit: number;
  totalCredit: number;
  processingStatus: 'Completed' | 'Processing' | 'Failed' | 'Extraction Review Required';
  uploadedDate: string;
  fileName: string;
  fileSize: string;
  transactions?: BankTransaction[];
}

// Line Item Reconciliation Detail
export interface LineItemReconciliation {
  invoiceItemId: string;
  description: string;
  expectedQuantity: number;
  expectedUnit: string;
  expectedAmount: number;
  matched: boolean;
  notes?: string;
}

// Reconciliation Model
export interface ReconciliationMatch {
  referenceMatch: 'Pass' | 'Partial' | 'Fail';
  vendorMatch: 'Pass' | 'Partial' | 'Fail';
  amountMatch: 'Pass' | 'Partial' | 'Fail';
  currencyMatch: 'Pass' | 'Partial' | 'Fail';
  dateMatch: 'Pass' | 'Partial' | 'Fail';
}

export interface Reconciliation {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  vendorName: string;
  invoiceDate: string;
  invoiceAmount: number;
  currency: string;
  transactionId?: string;
  transactionDate?: string;
  transactionReference?: string;
  transactionDescription?: string;
  transactionAmount?: number;
  counterparty?: string;
  matchStatus: MatchStatus;
  matchScore: number; // 0 to 100
  criteriaMatches: ReconciliationMatch;
  lineItemReconciliations: LineItemReconciliation[];
  notes?: string;
  reconciledAt?: string;
  reconciledBy?: string;
}

// Exception Model
export interface ExceptionItem {
  id: string;
  type: ExceptionType;
  invoiceId?: string;
  invoiceNumber?: string;
  vendorName?: string;
  emailId?: string;
  statementId?: string;
  createdDate: string;
  severity: ExceptionSeverity;
  status: ExceptionStatus;
  assignedTo: string;
  description: string;
  suggestedAction?: string;
}

// Audit Log Model
export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: string;
  entity: 'Invoice' | 'Email' | 'Bank Statement' | 'Reconciliation' | 'System';
  entityId: string;
  source: DocumentSource | 'System' | 'Bank Module';
  status: 'Success' | 'Failed' | 'Warning';
  details?: string;
  ipAddress?: string;
}

// User & Role
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Finance Reviewer' | 'Auditor' | 'Operations';
  avatar?: string;
  department: string;
  status: 'Active' | 'Inactive';
}

// KPI and Dashboard Models
export interface DashboardStats {
  totalInvoices: number;
  pendingReview: number;
  validated: number;
  processing: number;
  exceptions: number;
  reconciled: number;
  unmatched: number;
}

export interface ProcessingTrendData {
  date: string;
  processed: number;
  validated: number;
  failed: number;
}

export interface StatusDistributionData {
  name: string;
  value: number;
  color: string;
}

export interface ReconciliationOverviewData {
  name: string;
  value: number;
  color: string;
}

export interface RecentActivity {
  id: string;
  type: 'invoice_upload' | 'ocr_completed' | 'invoice_validated' | 'email_processed' | 'bank_imported' | 'reconciliation_done';
  title: string;
  description: string;
  timestamp: string;
  user: string;
  status: 'Success' | 'Info' | 'Warning' | 'Error';
}
