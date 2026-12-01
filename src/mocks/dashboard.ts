import {
  DashboardStats,
  ProcessingTrendData,
  StatusDistributionData,
  ReconciliationOverviewData,
  RecentActivity,
} from '../types';

export const mockDashboardStats: DashboardStats = {
  totalInvoices: 1248,
  pendingReview: 18,
  validated: 1184,
  processing: 12,
  exceptions: 34,
  reconciled: 1120,
  unmatched: 64,
};

export const mockProcessingTrends: ProcessingTrendData[] = [
  { date: '16 Sep', processed: 42, validated: 38, failed: 4 },
  { date: '17 Sep', processed: 58, validated: 54, failed: 4 },
  { date: '18 Sep', processed: 65, validated: 60, failed: 5 },
  { date: '19 Sep', processed: 72, validated: 69, failed: 3 },
  { date: '20 Sep', processed: 80, validated: 76, failed: 4 },
  { date: '21 Sep', processed: 45, validated: 43, failed: 2 },
  { date: '22 Sep', processed: 91, validated: 86, failed: 5 },
];

export const mockStatusDistribution: StatusDistributionData[] = [
  { name: 'Validated', value: 1184, color: '#10b981' },
  { name: 'Pending Review', value: 18, color: '#f59e0b' },
  { name: 'Processing', value: 12, color: '#3b82f6' },
  { name: 'Exceptions', value: 34, color: '#8b5cf6' },
  { name: 'Rejected', value: 8, color: '#ef4444' },
];

export const mockReconciliationOverview: ReconciliationOverviewData[] = [
  { name: 'Matched', value: 1120, color: '#10b981' },
  { name: 'Partial Match', value: 45, color: '#f59e0b' },
  { name: 'Mismatch', value: 19, color: '#ef4444' },
  { name: 'Pending', value: 64, color: '#94a3b8' },
];

export const mockRecentActivities: RecentActivity[] = [
  {
    id: 'act-1',
    type: 'invoice_validated',
    title: 'Invoice Confirmed & Validated',
    description: 'NS-INV-2026-00125 from NatSteel Holdings Pte Ltd validated by David Lee',
    timestamp: '2026-09-22T09:45:00Z',
    user: 'David Lee',
    status: 'Success',
  },
  {
    id: 'act-2',
    type: 'ocr_completed',
    title: 'OCR & Extraction Completed',
    description: 'Extracted 12 fields with 93% confidence for Jurong Port Logistics Hub',
    timestamp: '2026-09-22T09:12:00Z',
    user: 'DocuEngine AI',
    status: 'Info',
  },
  {
    id: 'act-3',
    type: 'email_processed',
    title: 'Email Attachment Processed',
    description: 'Parsed 1 PDF attachment from billing@keppellog.com',
    timestamp: '2026-09-22T08:30:00Z',
    user: 'Email Ingestion Service',
    status: 'Info',
  },
  {
    id: 'act-4',
    type: 'bank_imported',
    title: 'Bank Statement Imported',
    description: 'DBS Corporate Operating Account (42 transactions) imported successfully',
    timestamp: '2026-09-22T08:00:00Z',
    user: 'System Batch',
    status: 'Success',
  },
  {
    id: 'act-5',
    type: 'reconciliation_done',
    title: 'Reconciliation Completed',
    description: 'FAST-PAY-NS-00125 auto-matched with NatSteel invoice with 99% score',
    timestamp: '2026-09-22T07:50:00Z',
    user: 'AutoReconcile Engine',
    status: 'Success',
  },
];
