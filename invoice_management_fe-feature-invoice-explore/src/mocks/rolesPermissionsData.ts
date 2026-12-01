// ==========================================
// Types & Definitions
// ==========================================

export type ActionType =
  | "create"
  | "view"
  | "update"
  | "delete"
  | "export"
  | "approve"
  | "publish"
  | "request";

export const ACTION_COLUMNS: { key: ActionType; label: string }[] = [
  { key: "create", label: "Create" },
  { key: "view", label: "View" },
  { key: "update", label: "Update" },
  { key: "delete", label: "Delete" },
  { key: "export", label: "Export" },
  { key: "approve", label: "Approve" },
  { key: "publish", label: "Publish" },
  { key: "request", label: "Request" },
];

export interface ModulePermission {
  key: string;
  label: string;
  supportedActions: ActionType[];
}

export interface PermissionGroup {
  id: string;
  name: string;
  modules: ModulePermission[];
}

export interface Role {
  id: string;
  name: string;
  displayName: string;
  description: string;
  isDefault: boolean;
  permissions: string[];
}

// ==========================================
// Permission Groups & Modules Matrix (Invoice Management - FinOps Platform)
// ==========================================

export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    id: "intelligence",
    name: "Intelligence",
    modules: [
      {
        key: "dashboard",
        label: "Dashboard",
        supportedActions: ["view", "export"],
      },
      {
        key: "budget_analytics",
        label: "Budget Analytics",
        supportedActions: ["view", "export"],
      },
    ],
  },
  {
    id: "portfolio",
    name: "Portfolio",
    modules: [
      {
        key: "teams_ownership",
        label: "Teams & Ownership",
        supportedActions: ["create", "view", "update", "export"],
      },
      {
        key: "project_spend",
        label: "Project Spend",
        supportedActions: ["create", "view", "update", "delete", "export"],
      },
    ],
  },
  {
    id: "governance",
    name: "Governance",
    modules: [
      {
        key: "payment_tracking",
        label: "Payment Tracking",
        supportedActions: ["create", "view", "update", "export", "approve"],
      },
      {
        key: "invoice_upload",
        label: "Invoice Upload",
        supportedActions: ["create", "view", "update", "delete", "request"],
      },
      {
        key: "transactions",
        label: "Transactions",
        supportedActions: ["create", "view", "update", "export"],
      },
    ],
  },
  {
    id: "configuration",
    name: "Configuration",
    modules: [
      {
        key: "user_management",
        label: "User Management",
        supportedActions: ["create", "view", "update", "delete", "export"],
      },
      {
        key: "roles_access",
        label: "Roles & Access",
        supportedActions: ["create", "view", "update", "delete", "approve", "publish"],
      },
      {
        key: "llm_configuration",
        label: "LLM Configuration",
        supportedActions: ["create", "view", "update", "delete"],
      },
      {
        key: "smtp_configuration",
        label: "SMTP Configuration",
        supportedActions: ["create", "view", "update", "delete"],
      },
    ],
  },
];

// Total available permissions across all modules
export const TOTAL_AVAILABLE_PERMISSIONS = PERMISSION_GROUPS.reduce(
  (groupSum, group) =>
    groupSum +
    group.modules.reduce((modSum, mod) => modSum + mod.supportedActions.length, 0),
  0
);

// ==========================================
// Roles List Mock Data
// ==========================================

export const INITIAL_ROLES: Role[] = [
  {
    id: "role_admin",
    name: "admin",
    displayName: "Administrator",
    description: "Tenant administrator who manages users, roles, and all platform configuration.",
    isDefault: true,
    permissions: [
      "dashboard:view",
      "dashboard:export",
      "budget_analytics:view",
      "budget_analytics:export",
      "teams_ownership:create",
      "teams_ownership:view",
      "teams_ownership:update",
      "teams_ownership:export",
      "project_spend:create",
      "project_spend:view",
      "project_spend:update",
      "project_spend:delete",
      "project_spend:export",
      "payment_tracking:create",
      "payment_tracking:view",
      "payment_tracking:update",
      "payment_tracking:export",
      "payment_tracking:approve",
      "invoice_upload:create",
      "invoice_upload:view",
      "invoice_upload:update",
      "invoice_upload:delete",
      "variance_remarks:create",
      "variance_remarks:view",
      "variance_remarks:update",
      "variance_remarks:export",
      "approvals_endorsements:view",
      "approvals_endorsements:update",
      "approvals_endorsements:approve",
      "approvals_endorsements:publish",
      "transactions_gl:create",
      "transactions_gl:view",
      "transactions_gl:update",
      "transactions_gl:export",
      "user_management:create",
      "user_management:view",
      "user_management:update",
      "user_management:delete",
      "user_management:export",
      "roles_access:create",
      "roles_access:view",
      "roles_access:update",
      "roles_access:delete",
      "roles_access:approve",
      "roles_access:publish",
      "system_settings:create",
      "system_settings:view",
      "system_settings:update",
      "system_settings:export",
    ],
  },
  {
    id: "role_finance_director",
    name: "finance_director",
    displayName: "Finance Director",
    description: "Executive oversight of budget variance, spending forecasts, and final invoice endorsements.",
    isDefault: true,
    permissions: [
      "dashboard:view",
      "dashboard:export",
      "budget_analytics:view",
      "budget_analytics:export",
      "teams_ownership:view",
      "project_spend:view",
      "project_spend:export",
      "payment_tracking:view",
      "payment_tracking:approve",
      "payment_tracking:export",
      "variance_remarks:view",
      "variance_remarks:update",
      "approvals_endorsements:view",
      "approvals_endorsements:approve",
      "approvals_endorsements:publish",
      "transactions_gl:view",
      "transactions_gl:export",
    ],
  },
  {
    id: "role_invoice_reviewer",
    name: "invoice_reviewer",
    displayName: "Invoice Reviewer",
    description: "Responsible for reviewing, validating OCR extractions, and verifying uploaded invoices.",
    isDefault: true,
    permissions: [
      "dashboard:view",
      "payment_tracking:view",
      "invoice_upload:create",
      "invoice_upload:view",
      "invoice_upload:update",
      "variance_remarks:create",
      "variance_remarks:view",
      "variance_remarks:update",
      "approvals_endorsements:view",
      "approvals_endorsements:request",
      "transactions_gl:view",
    ],
  },
  {
    id: "role_section_head",
    name: "section_head",
    displayName: "Section Head",
    description: "Department head managing project spend allocation, team budgets, and monthly variance justifications.",
    isDefault: true,
    permissions: [
      "dashboard:view",
      "dashboard:export",
      "budget_analytics:view",
      "budget_analytics:export",
      "teams_ownership:view",
      "teams_ownership:update",
      "project_spend:view",
      "project_spend:update",
      "project_spend:export",
      "payment_tracking:view",
      "variance_remarks:create",
      "variance_remarks:view",
      "variance_remarks:update",
      "approvals_endorsements:view",
      "approvals_endorsements:approve",
    ],
  },
  {
    id: "role_project_manager",
    name: "project_manager",
    displayName: "Project Manager",
    description: "Tracks project expenditure against approved allocations, submits justifications, and monitors milestones.",
    isDefault: true,
    permissions: [
      "dashboard:view",
      "budget_analytics:view",
      "project_spend:create",
      "project_spend:view",
      "project_spend:update",
      "invoice_upload:create",
      "invoice_upload:view",
      "variance_remarks:create",
      "variance_remarks:view",
      "variance_remarks:request",
      "transactions_gl:view",
    ],
  },
  {
    id: "role_compliance_auditor",
    name: "compliance_auditor",
    displayName: "Compliance Auditor",
    description: "External and internal audit authority reviewing compliance logs, invoice history, and SOX trails.",
    isDefault: true,
    permissions: [
      "dashboard:view",
      "dashboard:export",
      "budget_analytics:view",
      "budget_analytics:export",
      "teams_ownership:view",
      "project_spend:view",
      "payment_tracking:view",
      "payment_tracking:export",
      "invoice_upload:view",
      "variance_remarks:view",
      "approvals_endorsements:view",
      "transactions_gl:view",
      "transactions_gl:export",
      "system_settings:view",
      "system_settings:export",
    ],
  },
  {
    id: "role_finops_analyst",
    name: "finops_analyst",
    displayName: "FinOps Analyst",
    description: "Analyzes cloud spend, forecasts budget trends, and generates financial variance reporting.",
    isDefault: true,
    permissions: [
      "dashboard:view",
      "dashboard:export",
      "budget_analytics:view",
      "budget_analytics:export",
      "teams_ownership:view",
      "project_spend:view",
      "project_spend:export",
      "payment_tracking:view",
      "variance_remarks:view",
      "transactions_gl:view",
      "transactions_gl:export",
    ],
  },
  {
    id: "role_accounts_payable",
    name: "accounts_payable",
    displayName: "Accounts Payable",
    description: "Processes payment disbursements, manages GL reconciliation, and posts matched invoices.",
    isDefault: true,
    permissions: [
      "dashboard:view",
      "payment_tracking:create",
      "payment_tracking:view",
      "payment_tracking:update",
      "payment_tracking:export",
      "invoice_upload:create",
      "invoice_upload:view",
      "invoice_upload:update",
      "approvals_endorsements:view",
      "transactions_gl:create",
      "transactions_gl:view",
      "transactions_gl:update",
      "transactions_gl:export",
    ],
  },
  {
    id: "role_budget_viewer",
    name: "budget_viewer",
    displayName: "Budget Viewer",
    description: "Read-only access to executive dashboards, high-level project expenditures, and department spending.",
    isDefault: true,
    permissions: [
      "dashboard:view",
      "budget_analytics:view",
      "teams_ownership:view",
      "project_spend:view",
    ],
  },
  {
    id: "role_custom_reviewer",
    name: "vendor_invoice_analyst",
    displayName: "Vendor Invoice Analyst",
    description: "Custom role scoped specifically to invoice ingestion, OCR parsing, and vendor variance remarks.",
    isDefault: false,
    permissions: [
      "dashboard:view",
      "payment_tracking:view",
      "invoice_upload:create",
      "invoice_upload:view",
      "invoice_upload:update",
      "variance_remarks:create",
      "variance_remarks:view",
      "variance_remarks:update",
    ],
  },
  {
    id: "role_custom_tester",
    name: "finance_operations_test",
    displayName: "Finance Operations Test",
    description: "Custom sandbox role with limited operational permissions for staging workflows.",
    isDefault: false,
    permissions: [
      "dashboard:view",
      "invoice_upload:view",
      "payment_tracking:view",
    ],
  },
];

// Helper: Check if an action is checked for a role
export const isPermissionSelected = (
  rolePermissions: string[],
  moduleKey: string,
  action: ActionType
): boolean => {
  return rolePermissions.includes(`${moduleKey}:${action}`);
};

// Helper: Toggle a permission in the array
export const togglePermission = (
  rolePermissions: string[],
  moduleKey: string,
  action: ActionType
): string[] => {
  const code = `${moduleKey}:${action}`;
  if (rolePermissions.includes(code)) {
    return rolePermissions.filter((p) => p !== code);
  }
  return [...rolePermissions, code];
};

// Helper: Count selected permissions within a specific group
export const getGroupStats = (
  group: PermissionGroup,
  rolePermissions: string[]
): { selected: number; total: number } => {
  let total = 0;
  let selected = 0;

  group.modules.forEach((mod) => {
    mod.supportedActions.forEach((act) => {
      total += 1;
      if (rolePermissions.includes(`${mod.key}:${act}`)) {
        selected += 1;
      }
    });
  });

  return { selected, total };
};
