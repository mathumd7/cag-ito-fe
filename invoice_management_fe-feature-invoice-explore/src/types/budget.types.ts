// ==========================================
// BUDGET & VARIANCE MANAGEMENT TYPES
// ==========================================

export type RAGStatus = 'green' | 'amber' | 'red';

export type FlagType = 'over_budget' | 'under_plan' | 'no_posted_transaction';

export type EndorsementStatus = 'Approved' | 'Pending Endorsement' | 'Rejected' | 'Not Required';

export interface JustificationRemark {
  id: string;
  projectId: string;
  projectName: string;
  submittedBy: string;
  submitterRole: string;
  submittedAt: string;
  reason: string;
  varianceAmount: number;
  variancePercentage: number;
  endorsementStatus: EndorsementStatus;
  endorsedBy?: string;
  endorserRole?: string;
  endorsedAt?: string;
  endorserComments?: string;
}

export interface BudgetTransaction {
  id: string;
  transactionReference: string;
  date: string;
  vendorName: string;
  invoiceNumber?: string;
  description: string;
  amount: number;
  status: 'Posted' | 'Pending Invoice' | 'Matched';
}

export interface BudgetGLAccount {
  id: string;
  code: string;
  name: string;
  allocatedBudget: number;
  ytdPlan: number;
  ytdActual: number;
  variance: number; // ytdPlan - ytdActual
  utilizationRate: number; // (ytdActual / ytdPlan) * 100
  ragStatus: RAGStatus;
  transactions: BudgetTransaction[];
}

export interface BudgetProjectLineItem {
  id: string;
  lineCode: string;
  description: string;
  costCenter: string;
  allocatedBudget: number;
  ytdPlan: number;
  ytdActual: number;
  variance: number;
  utilizationRate: number;
  ragStatus: RAGStatus;
  glAccounts: BudgetGLAccount[];
}

export interface BudgetProject {
  id: string;
  projectCode: string;
  projectName: string;
  projectManager: string;
  costCenter: string;
  allocatedBudget: number;
  ytdPlan: number;
  ytdActual: number;
  variance: number;
  utilizationRate: number;
  ragStatus: RAGStatus;
  flagType?: FlagType;
  justification?: JustificationRemark;
  lineItems: BudgetProjectLineItem[];
}

export interface BudgetTeam {
  id: string;
  sectionHead: string;
  teamName: string;
  costCenter: string;
  allocatedBudget: number;
  ytdPlan: number;
  ytdActual: number;
  variance: number; // Positive = Under-spend, Negative = Over-spend
  utilizationRate: number;
  ragStatus: RAGStatus;
  projects: BudgetProject[];
}

export interface BudgetOverviewKPIs {
  totalAllocated: number;
  ytdPlan: number;
  ytdActual: number;
  variance: number; // Plan - Actual
  utilizationRate: number; // (Actual / Plan) * 100
  overBudgetCount: number;
  underPlanCount: number;
  noPostedTransactionCount: number;
}
