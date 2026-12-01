export type SupportingDocumentType =
  | 'Bank Statement'
  | 'Payment Advice'
  | 'Invoice'
  | 'Tax Invoice'
  | 'Credit Note'
  | 'Debit Note'
  | 'Other Supporting Document';

export interface VoucherRecord {
  id?: string;
  voucherNumber?: string;
  voucherNo?: string;
  supplierVoucherDate: string;
  supplierVoucherNumber?: string;
  supplierVoucherNo?: string;
  projectNumber?: string;
  projectNo?: string;
  supplierCurrency?: string;
  voucherAmount: number;
  paidSgd?: number;
  paidAmount: number;
  allocationStatus: 'Allocated' | 'Unallocated' | 'Discrepancy' | 'ALLOCATED' | 'PARTIALLY_ALLOCATED' | 'UNALLOCATED';
}

export interface PaymentAllocationSummary {
  totalAmount: number;
  allocatedTotal: number;
  unallocatedTotal: number;
}

export interface PaymentAdvice {
  id: string;
  documentName: string;
  documentType: SupportingDocumentType;
  pvNumber: string;
  company: string;
  payeeTo: string;
  chequeDate: string;
  chequeAmount?: number;
  bank?: string;
  accountNumber?: string;
  currency: string;
  totalAmount?: number;
  allocatedTotal?: number;
  unallocatedTotal?: number;
  summary?: PaymentAllocationSummary;
  voucherRecords: VoucherRecord[];
  rawText?: string;
}

export type PaymentAdviceData = PaymentAdvice;
