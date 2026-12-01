import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { DashboardPage } from '../pages/dashboard/DashboardPage';
import { BudgetAnalyticsPage } from '../pages/budget/BudgetAnalyticsPage';
import { TeamsAndOwnershipPage } from '../pages/budget/TeamsAndOwnershipPage';
import { ProjectSpendPage } from '../pages/budget/ProjectSpendPage';
import { SpendExceptionsPage } from '../pages/budget/SpendExceptionsPage';
import { TransactionsGLPage } from '../pages/budget/TransactionsGLPage';
import { InvoicesListPage } from '../pages/invoices/InvoicesListPage';
import { UploadInvoicePage } from '../pages/invoices/UploadInvoicePage';
import { InvoiceDetailPage } from '../pages/invoices/InvoiceDetailPage';
import { InvoiceReviewPage } from '../pages/invoices/InvoiceReviewPage';
import { EmailInboxPage } from '../pages/email/EmailInboxPage';
import { EmailDetailPage } from '../pages/email/EmailDetailPage';
import { ProcessedAttachmentsPage } from '../pages/email/ProcessedAttachmentsPage';
import { BankStatementsPage } from '../pages/bank/BankStatementsPage';
import { BankTransactionsPage } from '../pages/bank/BankTransactionsPage';
import { ReconciliationPage } from '../pages/reconciliation/ReconciliationPage';
import { ReconciliationDetailPage } from '../pages/reconciliation/ReconciliationDetailPage';
import { AuditLogsPage } from '../pages/audit/AuditLogsPage';
import { UsersPage } from '../pages/users/UsersPage';
import { SettingsPage } from '../pages/settings/SettingsPage';
import { UserManagementPage } from '../pages/administration/UserManagementPage';
import { RolesAndAccessPage } from '../pages/administration/RolesAndAccessPage';
import { LLMConfigurationPage } from '../pages/configuration/LLMConfigurationPage';
import { SMTPConfigurationPage } from '../pages/configuration/SMTPConfigurationPage';
import { BudgetSourceConfigurationPage } from '../pages/configuration/BudgetSourceConfigurationPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { NotFoundPage } from '../pages/common/NotFoundPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Auth & Setup Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/setup" element={<LoginPage />} />

      {/* Root redirect to login */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Main App Layout shell routes */}
      <Route element={<AppLayout />}>
        {/* Intelligence */}
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/budget-analytics" element={<BudgetAnalyticsPage />} />
        
        {/* Portfolio */}
        <Route path="/teams" element={<TeamsAndOwnershipPage />} />
        <Route path="/projects" element={<ProjectSpendPage />} />

        {/* Governance */}
        <Route path="/payment-tracking" element={<SpendExceptionsPage />} />
        <Route path="/transactions" element={<TransactionsGLPage />} />

        {/* Invoices */}
        <Route path="/invoices" element={<SpendExceptionsPage />} />
        <Route path="/invoices/list" element={<InvoicesListPage />} />
        <Route path="/invoices/upload" element={<UploadInvoicePage />} />
        <Route path="/invoices/review" element={<InvoiceReviewPage />} />
        <Route path="/invoices/:id" element={<InvoiceDetailPage />} />
        <Route path="/invoices/:id/review" element={<InvoiceReviewPage />} />

        {/* Administration */}
        <Route path="/administration/user-management" element={<UserManagementPage />} />
        <Route path="/administration/roles-access" element={<RolesAndAccessPage />} />

        {/* Settings */}
        <Route path="/settings/llm" element={<LLMConfigurationPage />} />
        <Route path="/settings/smtp" element={<SMTPConfigurationPage />} />
        <Route path="/settings/budget-source" element={<BudgetSourceConfigurationPage />} />

        {/* Legacy & Operational Modules */}
        <Route path="/email" element={<EmailInboxPage />} />
        <Route path="/email/attachments" element={<ProcessedAttachmentsPage />} />
        <Route path="/email/processed" element={<ProcessedAttachmentsPage />} />
        <Route path="/email/:id" element={<EmailDetailPage />} />

        <Route path="/bank-statements" element={<BankStatementsPage />} />
        <Route path="/bank-statements/:id" element={<BankTransactionsPage />} />
        <Route path="/reconciliation" element={<ReconciliationPage />} />
        <Route path="/reconciliation/:id" element={<ReconciliationDetailPage />} />

        <Route path="/exceptions" element={<SpendExceptionsPage />} />
        <Route path="/audit-logs" element={<AuditLogsPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      {/* 404 Not Found */}
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
