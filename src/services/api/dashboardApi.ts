import {
  DashboardStats,
  ProcessingTrendData,
  StatusDistributionData,
  ReconciliationOverviewData,
  RecentActivity,
} from '../../types';
import { invoiceApi } from './invoiceApi';
import { wrapResponse, ApiResponse } from './client';

export const dashboardApi = {
  // GET /api/v1/dashboard/stats - Dynamically computed from real invoices
  async getStats(): Promise<ApiResponse<DashboardStats>> {
    try {
      const res = await invoiceApi.getInvoices({ pageSize: 100 });
      const items = res.data?.items || [];
      const total = items.length;
      const pending = items.filter((i) => i.processingStatus === 'Pending Review').length;
      const validated = items.filter(
        (i) => i.processingStatus === 'Validated' || i.approvalStatus === 'Approved'
      ).length;
      const processing = items.filter((i) => i.processingStatus === 'Processing').length;
      const exceptions = items.filter(
        (i) => i.processingStatus === 'Rejected' || i.approvalStatus === 'Rejected'
      ).length;
      const reconciled = items.filter(
        (i) => i.reconciliationStatus === 'MATCHED' || i.reconciliationStatus === 'Matched'
      ).length;
      const unmatched = items.filter(
        (i) => !i.reconciliationStatus || i.reconciliationStatus === 'UNMATCHED'
      ).length;

      return wrapResponse({
        totalInvoices: total,
        pendingReview: pending,
        validated,
        processing,
        exceptions,
        reconciled,
        unmatched,
      });
    } catch {
      return wrapResponse({
        totalInvoices: 0,
        pendingReview: 0,
        validated: 0,
        processing: 0,
        exceptions: 0,
        reconciled: 0,
        unmatched: 0,
      });
    }
  },

  // GET /api/v1/dashboard/trends - Daily processing counts
  async getTrends(): Promise<ApiResponse<ProcessingTrendData[]>> {
    const today = new Date();
    const days: ProcessingTrendData[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const dateStr = `${day}-${month}`;
      days.push({
        date: dateStr,
        processed: 0,
        validated: 0,
        failed: 0,
      });
    }
    try {
      const res = await invoiceApi.getInvoices({ pageSize: 100 });
      const items = res.data?.items || [];
      if (items.length > 0) {
        days[days.length - 1].processed = items.length;
        days[days.length - 1].validated = items.filter(
          (i) => i.processingStatus === 'Validated' || i.approvalStatus === 'Approved'
        ).length;
        days[days.length - 1].failed = items.filter(
          (i) => i.processingStatus === 'Rejected' || i.approvalStatus === 'Rejected'
        ).length;
      }
    } catch {}
    return wrapResponse(days);
  },

  // GET /api/v1/dashboard/status-distribution
  async getStatusDistribution(): Promise<ApiResponse<StatusDistributionData[]>> {
    try {
      const res = await invoiceApi.getInvoices({ pageSize: 100 });
      const items = res.data?.items || [];
      const pending = items.filter((i) => i.processingStatus === 'Pending Review').length;
      const validated = items.filter(
        (i) => i.processingStatus === 'Validated' || i.approvalStatus === 'Approved'
      ).length;
      const processing = items.filter((i) => i.processingStatus === 'Processing').length;
      const rejected = items.filter(
        (i) => i.processingStatus === 'Rejected' || i.approvalStatus === 'Rejected'
      ).length;

      return wrapResponse([
        { name: 'Validated', value: validated, color: '#10b981' },
        { name: 'Pending Review', value: pending, color: '#f59e0b' },
        { name: 'Processing', value: processing, color: '#8b5cf6' },
        { name: 'Exceptions', value: rejected, color: '#f43f5e' },
      ]);
    } catch {
      return wrapResponse([
        { name: 'Validated', value: 0, color: '#10b981' },
        { name: 'Pending Review', value: 0, color: '#f59e0b' },
        { name: 'Processing', value: 0, color: '#8b5cf6' },
        { name: 'Exceptions', value: 0, color: '#f43f5e' },
      ]);
    }
  },

  // GET /api/v1/dashboard/reconciliation-overview
  async getReconciliationOverview(): Promise<ApiResponse<ReconciliationOverviewData[]>> {
    return wrapResponse([]);
  },

  // GET /api/v1/dashboard/recent-activity
  async getRecentActivity(): Promise<ApiResponse<RecentActivity[]>> {
    try {
      const res = await invoiceApi.getInvoices({ pageSize: 5 });
      const items = res.data?.items || [];
      const activities: RecentActivity[] = items.map((inv) => ({
        id: inv.id,
        type: 'invoice_upload',
        title: `Invoice ${inv.invoiceNumber} Ingested`,
        description: `${inv.vendor?.name || 'Vendor'} - ${inv.currency} ${inv.totalAmount?.toFixed(2) || '0.00'} (${inv.processingStatus})`,
        timestamp: inv.createdAt || new Date().toISOString(),
        user: 'OCR System',
        status: inv.processingStatus === 'Validated' ? 'Success' : 'Info',
      }));
      return wrapResponse(activities);
    } catch {
      return wrapResponse([]);
    }
  },
};
