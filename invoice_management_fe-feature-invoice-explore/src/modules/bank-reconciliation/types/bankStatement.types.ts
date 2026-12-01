export type DocumentProcessingStatus =
  | 'UPLOADED'
  | 'PROCESSING'
  | 'EXTRACTED'
  | 'MATCHING'
  | 'MATCHED'
  | 'PARTIAL'
  | 'UNMATCHED'
  | 'FAILED'
  | 'Processing'
  | 'Completed'
  | 'Failed'
  | 'Processed'
  | string;

export interface BankStatement {
  id: string;
  statementName: string;
  bankName: string;
  accountNumber: string;
  statementPeriod: string;
  statementDate?: string;
  transactionCount: number;
  totalDebit: number;
  totalCredit: number;
  processingStatus: DocumentProcessingStatus;
  uploadedDate: string;
  fileName?: string;
  fileSize?: string;
  documentId?: string;
}
