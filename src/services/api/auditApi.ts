import { AuditLog } from '../../types';
import { mockAuditLogs } from '../../mocks/auditLogs';
import { simulateDelay, wrapResponse, ApiResponse } from './client';

let auditLogsState: AuditLog[] = [...mockAuditLogs];

export const auditApi = {
  // GET /api/v1/audit-logs
  async getAuditLogs(): Promise<ApiResponse<AuditLog[]>> {
    return wrapResponse(await simulateDelay(auditLogsState));
  },

  // POST /api/v1/audit-logs
  async logAction(log: Omit<AuditLog, 'id' | 'timestamp'>): Promise<ApiResponse<AuditLog>> {
    const newLog: AuditLog = {
      ...log,
      id: `aud-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString(),
    };
    auditLogsState = [newLog, ...auditLogsState];
    return wrapResponse(newLog);
  },
};
