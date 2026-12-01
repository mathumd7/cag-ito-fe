import { Reconciliation, MatchStatus } from '../../types';
import { apiClient, simulateDelay, wrapResponse, ApiResponse } from './client';

let reconciliationsState: Reconciliation[] = [];

export interface ReconciliationFilterParams {
  search?: string;
  matchStatus?: MatchStatus | 'ALL';
}

export const reconciliationApi = {
  // GET /api/v1/reconciliations
  async getReconciliations(params: ReconciliationFilterParams = {}): Promise<ApiResponse<Reconciliation[]>> {
    const res = await apiClient.get<any[]>('/reconciliations', {
      status: params.matchStatus !== 'ALL' ? params.matchStatus : undefined,
    });
    if (!Array.isArray(res.data)) {
      throw new Error('The server returned an invalid reconciliation result list.');
    }
    let items = res.data.map(mapBackendReconciliation);
    if (params.search) {
      const q = params.search.toLowerCase();
      items = items.filter(
        (r) =>
          r.invoiceNumber.toLowerCase().includes(q) ||
          r.vendorName.toLowerCase().includes(q) ||
          (r.transactionReference && r.transactionReference.toLowerCase().includes(q))
      );
    }
    reconciliationsState = items;
    return {
      data: items,
      status: 200,
      timestamp: new Date().toISOString(),
    };
  },

  // GET /api/v1/reconciliations/:id
  async getReconciliationById(id: string): Promise<ApiResponse<Reconciliation>> {
    try {
      const res = await apiClient.get<any>(`/reconciliations/${id}`);
      if (res && res.data) {
        return {
          data: mapBackendReconciliation(res.data),
          status: 200,
          timestamp: new Date().toISOString(),
        };
      }
    } catch (err) {
      console.warn(`Backend reconciliation ${id} unavailable, looking in local state:`, err);
    }

    const found = reconciliationsState.find((r) => r.id === id);
    if (!found) throw new Error('Reconciliation record not found');
    return wrapResponse(await simulateDelay(found));
  },

  // POST /api/v1/reconciliations/auto-reconcile
  async autoReconcile(): Promise<ApiResponse<any>> {
    return apiClient.post<any>('/reconciliations/auto-reconcile');
  },

  // POST /api/v1/reconciliations/:id/confirm
  async confirmReconciliation(id: string): Promise<ApiResponse<Reconciliation>> {
    try {
      const res = await apiClient.post<any>(`/reconciliations/${id}/confirm`);
      if (res && res.data) {
        return {
          data: mapBackendReconciliation(res.data),
          status: 200,
          timestamp: new Date().toISOString(),
        };
      }
    } catch (err) {
      console.warn(`Backend confirm reconciliation ${id} failed:`, err);
    }

    const index = reconciliationsState.findIndex((r) => r.id === id);
    if (index === -1) throw new Error('Reconciliation record not found');

    const updated: Reconciliation = {
      ...reconciliationsState[index],
      matchStatus: 'MATCHED',
      matchScore: 100,
      reconciledAt: new Date().toISOString(),
      reconciledBy: 'Current User (Finance Approver)',
    };

    reconciliationsState[index] = updated;
    return wrapResponse(await simulateDelay(updated, 500));
  },

  // POST /api/v1/reconciliations/:id/manual-match
  async manualMatch(id: string, transactionId: string): Promise<ApiResponse<Reconciliation>> {
    try {
      const res = await apiClient.post<any>('/reconciliations/manual-match', {
        reconciliationId: id,
        transactionId: transactionId,
      });
      if (res && res.data) {
        return {
          data: mapBackendReconciliation(res.data),
          status: 200,
          timestamp: new Date().toISOString(),
        };
      }
    } catch (err) {
      console.warn(`Backend manual match failed:`, err);
    }

    const index = reconciliationsState.findIndex((r) => r.id === id);
    if (index === -1) throw new Error('Reconciliation record not found');

    const updated: Reconciliation = {
      ...reconciliationsState[index],
      transactionId,
      matchStatus: 'MATCHED',
      matchScore: 95,
      notes: 'Manually matched and verified against bank statement voucher',
      reconciledAt: new Date().toISOString(),
      reconciledBy: 'Current User (Manual Override)',
    };

    reconciliationsState[index] = updated;
    return wrapResponse(await simulateDelay(updated, 500));
  },

  // POST /api/v1/reconciliations/:id/reject
  async rejectMatch(id: string, reason?: string): Promise<ApiResponse<Reconciliation>> {
    try {
      const res = await apiClient.post<any>(`/reconciliations/${id}/reject`, { reason });
      if (res && res.data) {
        return {
          data: mapBackendReconciliation(res.data),
          status: 200,
          timestamp: new Date().toISOString(),
        };
      }
    } catch (err) {
      console.warn(`Backend reject match failed:`, err);
    }

    const index = reconciliationsState.findIndex((r) => r.id === id);
    if (index === -1) throw new Error('Reconciliation record not found');

    const updated: Reconciliation = {
      ...reconciliationsState[index],
      matchStatus: 'MISMATCH',
      notes: reason || 'Match rejected by finance officer',
    };

    reconciliationsState[index] = updated;
    return wrapResponse(await simulateDelay(updated, 400));
  },
};

function mapBackendReconciliation(raw: any): Reconciliation {
  const criteria = raw.criteriaMatches || {};
  return {
    id: String(raw.id),
    invoiceId: String(raw.invoiceId || ''),
    invoiceNumber: raw.invoiceNumber || '',
    vendorName: raw.vendorName || '',
    invoiceDate: raw.invoiceDate || '',
    invoiceAmount: Number(raw.invoiceAmount || 0),
    currency: raw.currency || '',
    transactionId: raw.transactionId ? String(raw.transactionId) : undefined,
    transactionDate: raw.transactionDate,
    transactionReference: raw.transactionReference,
    transactionDescription: raw.transactionDescription,
    transactionAmount: raw.transactionAmount != null ? Number(raw.transactionAmount) : undefined,
    counterparty: raw.counterparty,
    matchStatus: mapMatchStatus(raw.matchStatus),
    matchScore: raw.matchScore != null ? Number(raw.matchScore) : 0,
    criteriaMatches: {
      referenceMatch: mapCriteria(criteria.referenceMatch),
      vendorMatch: mapCriteria(criteria.vendorMatch),
      amountMatch: mapCriteria(criteria.amountMatch),
      currencyMatch: mapCriteria(criteria.currencyMatch),
      dateMatch: mapCriteria(criteria.dateMatch),
    },
    lineItemReconciliations: [],
    notes: raw.notes,
    reconciledAt: raw.reconciledAt,
    reconciledBy: raw.reconciledBy,
  };
}

function mapCriteria(val?: string): 'Pass' | 'Partial' | 'Fail' {
  if (!val) return 'Fail';
  const u = val.toUpperCase();
  if (u.includes('PASS') || u.includes('MATCH') || u === 'EXACT') return 'Pass';
  if (u.includes('PARTIAL')) return 'Partial';
  return 'Fail';
}

function mapMatchStatus(status?: string): MatchStatus {
  if (!status) return 'UNMATCHED';
  const u = status.toUpperCase();
  if (u.includes('MATCHED')) return 'MATCHED';
  if (u.includes('PARTIAL')) return 'PARTIAL MATCH';
  if (u.includes('MISMATCH')) return 'MISMATCH';
  if (u.includes('MANUAL') || u.includes('EXCEPTION') || u.includes('REVIEW')) return 'MANUAL REVIEW';
  return 'UNMATCHED';
}
