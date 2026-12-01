import { Invoice, ProcessingStatus } from '../../types';
import { apiClient, ApiResponse } from './client';
import { mockInvoices } from '../../mocks/invoices';

export interface InvoiceFilterParams {
  search?: string;
  vendor?: string;
  status?: ProcessingStatus | 'ALL';
  source?: string | 'ALL';
  currency?: string | 'ALL';
  startDate?: string;
  endDate?: string;
  page?: number;
  pageSize?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export const invoiceApi = {
  // GET /api/v1/invoices
  async getInvoices(params: InvoiceFilterParams = {}): Promise<ApiResponse<PaginatedResponse<Invoice>>> {
    const pageIndex = (params.page || 1) - 1; // Spring 0-indexed page
    try {
      const res = await apiClient.get<any[]>('/invoices', {
        search: params.search,
        status: params.status,
        vendor: params.vendor,
        source: params.source,
        currency: params.currency,
        page: pageIndex,
        size: params.pageSize || 10,
      });

      const items = res.data || [];
      const meta = res.meta || {};

      return {
        data: {
          items: items.map(mapBackendInvoice),
          total: meta.totalElements ?? items.length,
          page: (meta.page ?? 0) + 1,
          pageSize: meta.size ?? 10,
          totalPages: meta.totalPages ?? 1,
        },
        status: 200,
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      console.warn('Backend unavailable, using mock invoices fallback:', err);
      let filtered = [...mockInvoices];

      if (params.search) {
        const query = params.search.toLowerCase();
        filtered = filtered.filter(
          (inv) =>
            inv.invoiceNumber.toLowerCase().includes(query) ||
            inv.vendor.name.toLowerCase().includes(query) ||
            inv.poNumber?.toLowerCase().includes(query)
        );
      }
      if (params.status && params.status !== 'ALL') {
        filtered = filtered.filter((inv) => inv.processingStatus === params.status);
      }
      if (params.vendor) {
        filtered = filtered.filter((inv) => inv.vendor.name.toLowerCase().includes(params.vendor!.toLowerCase()));
      }
      if (params.currency && params.currency !== 'ALL') {
        filtered = filtered.filter((inv) => inv.currency === params.currency);
      }

      const pageSize = params.pageSize || 10;
      const page = params.page || 1;
      const start = (page - 1) * pageSize;
      const paginatedItems = filtered.slice(start, start + pageSize);

      return {
        data: {
          items: paginatedItems,
          total: filtered.length,
          page,
          pageSize,
          totalPages: Math.ceil(filtered.length / pageSize) || 1,
        },
        status: 200,
        timestamp: new Date().toISOString(),
      };
    }
  },

  // GET /api/v1/invoices/:id
  async getInvoiceById(id: string): Promise<ApiResponse<Invoice>> {
    const res = await apiClient.get<any>(`/invoices/${id}`);
    return {
      data: mapBackendInvoice(res.data),
      status: 200,
      timestamp: new Date().toISOString(),
    };
  },

  // POST /api/v1/invoices/extract (Extract preview without saving to DB)
  async extractInvoice(file: File): Promise<ApiResponse<Invoice>> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.post<any>('/invoices/extract', formData);
    return {
      data: mapBackendInvoice(res.data),
      status: 200,
      timestamp: new Date().toISOString(),
    };
  },

  // POST /api/v1/invoices (Save user-approved invoice to DB)
  async saveApprovedInvoice(payload: {
    documentId?: string;
    originalFilename?: string;
    invoiceNumber: string;
    invoiceDate: string;
    dueDate: string;
    vendorName: string;
    vendorRegNo?: string;
    vendorAddress?: string;
    poNumber: string;
    doNumber?: string;
    customerName?: string;
    currency?: string;
    paymentTerms?: string;
    discount?: number;
    freight?: number;
    extractionConfidence?: number;
    lineItems: Array<{
      lineNumber?: number;
      description: string;
      grade?: string;
      specification?: string;
      quantity: number;
      unit: string;
      unitPrice: number;
      amount?: number;
    }>;
  }): Promise<ApiResponse<Invoice>> {
    const res = await apiClient.post<any>('/invoices', payload);
    return {
      data: mapBackendInvoice(res.data),
      status: 201,
      timestamp: new Date().toISOString(),
    };
  },

  // POST /api/v1/invoices/upload
  async uploadInvoice(file: File): Promise<ApiResponse<{ id: string; invoiceId: string; filename: string; uploadUrl: string }>> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.post<any>('/invoices/upload', formData);
    const invoice = res.data;
    return {
      data: {
        id: invoice.id,
        invoiceId: invoice.id,
        filename: invoice.originalFilename || file.name,
        uploadUrl: `/api/v1/documents/${invoice.documentId}/file`,
      },
      status: 201,
      timestamp: new Date().toISOString(),
    };
  },

  // POST /api/v1/invoices/:id/process
  async processInvoice(id: string): Promise<ApiResponse<Invoice>> {
    const res = await apiClient.post<any>(`/invoices/${id}/process`);
    return {
      data: mapBackendInvoice(res.data),
      status: 200,
      timestamp: new Date().toISOString(),
    };
  },

  // PUT /api/v1/invoices/:id
  async updateInvoice(id: string, updates: Partial<Invoice>): Promise<ApiResponse<Invoice>> {
    const res = await apiClient.put<any>(`/invoices/${id}`, updates);
    return {
      data: mapBackendInvoice(res.data),
      status: 200,
      timestamp: new Date().toISOString(),
    };
  },

  // POST /api/v1/invoices/:id/confirm
  async confirmInvoice(id: string): Promise<ApiResponse<Invoice>> {
    const res = await apiClient.post<any>(`/invoices/${id}/confirm`);
    return {
      data: mapBackendInvoice(res.data),
      status: 200,
      timestamp: new Date().toISOString(),
    };
  },

  // POST /api/v1/invoices/:id/reject
  async rejectInvoice(id: string, reason: string): Promise<ApiResponse<Invoice>> {
    const res = await apiClient.post<any>(`/invoices/${id}/reject`, { reason });
    return {
      data: mapBackendInvoice(res.data),
      status: 200,
      timestamp: new Date().toISOString(),
    };
  },

  // GET /api/v1/invoices/:id/matching-transaction (Two-way relationship)
  async getMatchingTransactionForInvoice(id: string): Promise<ApiResponse<any>> {
    const res = await apiClient.get<any>(`/invoices/${id}/matching-transaction`);
    return res;
  },
};

function mapBackendInvoice(raw: any): Invoice {
  if (!raw) {
    throw new Error('Invoice data not found');
  }
  return {
    id: String(raw.id),
    invoiceNumber: raw.invoiceNumber || '',
    invoiceDate: raw.invoiceDate || '',
    dueDate: raw.dueDate || '',
    vendor: {
      id: raw.vendor?.id || '',
      name: raw.vendor?.name || 'Unknown Vendor',
      registrationNumber: raw.vendor?.registrationNumber || '',
      address: raw.vendor?.address || '',
      taxId: raw.vendor?.taxId || raw.vendor?.registrationNumber || '',
    },
    poNumber: raw.poNumber || '',
    doNumber: raw.doNumber || '',
    customerName: raw.customerName || '',
    currency: (raw.currency && raw.currency.trim()) || 'SGD',
    paymentTerms: raw.paymentTerms || '30 days',
    subtotal: Number(raw.subtotal || 0),
    discount: Number(raw.discount || 0),
    freight: Number(raw.freight || 0),
    gst: Number(raw.gst || 0),
    totalAmount: Number(raw.totalAmount || 0),
    confidence: Number(raw.extractionConfidence ?? raw.confidence ?? 0),
    processingStatus: raw.processingStatus || 'Pending Review',
    approvalStatus: raw.approvalStatus || 'Pending',
    rejectionReason: raw.rejectionReason,
    source: raw.source || 'Manual Upload',
    uploadedDate: raw.createdAt || '',
    documentName: raw.originalFilename || raw.documentName || raw.originalDocument?.originalFilename || raw.invoiceNumber || 'Invoice document',
    documentId: raw.documentId || raw.originalDocument?.id,
    originalDocumentUrl: (raw.documentId || raw.originalDocument?.id) ? `/api/v1/documents/${raw.documentId || raw.originalDocument.id}/file` : undefined,
    reconciliationId: raw.reconciliationId,
    reconciliationStatus: raw.reconciliationStatus,
    matchedTransactionId: raw.matchedTransactionId,
    matchedTransactionReference: raw.matchedTransactionReference,
    matchedStatementId: raw.matchedStatementId,
    history: [],
    processingHistory: [],
    lineItems: (raw.lineItems || []).map((li: any) => ({
      id: String(li.id || li.lineNumber),
      lineNumber: li.lineNumber,
      description: li.description,
      grade: li.grade,
      specification: li.specification,
      quantity: Number(li.quantity ?? 0),
      unit: li.unit,
      unitPrice: Number(li.unitPrice ?? 0),
      amount: Number(li.amount ?? 0),
    })),
    validationResults: (raw.validationResults || []).map((vr: any) => ({
      id: String(vr.id || vr.ruleCode),
      category: mapRuleCategory(vr.ruleCode || vr.fieldName),
      field: vr.fieldName,
      status: vr.status === 'PASSED' ? 'Pass' : vr.status === 'WARNING' ? 'Warning' : 'Fail',
      severity: vr.severity === 'HIGH' ? 'High' : vr.severity === 'MEDIUM' ? 'Medium' : 'Low',
      message: vr.message,
      details: vr.details,
      timestamp: vr.createdAt || '',
    })),
    createdAt: raw.createdAt || '',
    updatedAt: raw.updatedAt || '',
  };
}

function mapRuleCategory(code: string = ''): 'Mandatory' | 'Invoice Number' | 'Duplicate Check' | 'Amount & Tax' | 'PO Match' | 'DO Match' | 'Bank Match' {
  const upper = code.toUpperCase();
  if (upper.includes('PO')) return 'PO Match';
  if (upper.includes('DO')) return 'DO Match';
  if (upper.includes('TAX') || upper.includes('GST') || upper.includes('AMOUNT') || upper.includes('MATH')) return 'Amount & Tax';
  if (upper.includes('DUPLICATE') || upper.includes('HASH')) return 'Duplicate Check';
  if (upper.includes('NUMBER') || upper.includes('INV')) return 'Invoice Number';
  if (upper.includes('BANK')) return 'Bank Match';
  return 'Mandatory';
}
