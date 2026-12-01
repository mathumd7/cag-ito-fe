export interface RouteMetadata {
  path: string;
  title: string;
  section?: string;
}

export const ROUTES = {
  DASHBOARD: '/dashboard',
  INVOICES: '/invoices',
  INVOICE_UPLOAD: '/invoices/upload',
  INVOICE_DETAIL: '/invoices/:id',
  INVOICE_REVIEW: '/invoices/:id/review',
  EMAIL: '/email',
  EMAIL_DETAIL: '/email/:id',
  EMAIL_ATTACHMENTS: '/email/attachments',
  BANK_STATEMENTS: '/bank-statements',
  BANK_TRANSACTIONS: '/bank-statements/:id',
  RECONCILIATION: '/reconciliation',
  RECONCILIATION_DETAIL: '/reconciliation/:id',
  EXCEPTIONS: '/exceptions',
  AUDIT_LOGS: '/audit-logs',
  USERS: '/users',
  SETTINGS: '/settings',
  NOT_FOUND: '/404',
} as const;
