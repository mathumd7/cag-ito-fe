import React, { useState, useEffect } from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import {
  BudgetProject,
  JustificationRemark,
} from '../../types/budget.types';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import {
  X,
  FileText,
  User,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
  Send,
} from 'lucide-react';

interface ProjectDrilldownDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  project: BudgetProject | null;
  teamName: string;
  sectionHead: string;
  onOpenJustification: (remark: JustificationRemark) => void;
  onRequestJustification: (project: BudgetProject) => void;
}

export const ProjectDrilldownDrawer: React.FC<ProjectDrilldownDrawerProps> = ({
  isOpen,
  onClose,
  project,
  teamName,
  sectionHead,
  onOpenJustification,
  onRequestJustification,
}) => {
  const [activeTab, setActiveTab] = useState<'lines' | 'invoices' | 'governance'>('lines');

  // Prevent background page from scrolling when drawer is open
  useEffect(() => {
    if (isOpen) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [isOpen]);

  if (!isOpen || !project) return null;

  const isOverSpend = project.variance < 0;

  // Aggregate all transactions across GL accounts
  const allTransactions = project.lineItems.flatMap((li) =>
    li.glAccounts.flatMap((gl) =>
      gl.transactions.map((tx) => ({
        ...tx,
        glCode: gl.code,
        glName: gl.name,
        lineDescription: li.description,
      }))
    )
  );

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-2xl bg-white shadow-2xl border-l border-slate-200 flex flex-col transform transition-all animate-in slide-in-from-right duration-250">
          {/* Header */}
          <div className="px-6 py-5 bg-slate-50 border-b border-slate-200 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold bg-brand-50 text-brand-700 px-2 py-0.5 rounded border border-brand-200">
                  {project.projectCode}
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {teamName} • Section Head: {sectionHead}
                </span>
              </div>
              <h2 className="text-base font-bold text-slate-900 mt-1.5 leading-snug">
                {project.projectName}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-4 gap-2 px-6 py-3.5 bg-white border-b border-slate-100 text-xs">
            <div>
              <span className="text-slate-400 text-[10px] uppercase font-semibold">YTD Plan</span>
              <p className="font-mono font-bold text-slate-800 text-sm mt-0.5">
                {formatCurrency(project.ytdPlan, 'SGD')}
              </p>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] uppercase font-semibold">YTD Actual</span>
              <p className="font-mono font-bold text-slate-800 text-sm mt-0.5">
                {formatCurrency(project.ytdActual, 'SGD')}
              </p>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] uppercase font-semibold">Variance</span>
              <p
                className={`font-mono font-bold text-sm mt-0.5 flex items-center gap-0.5 ${
                  isOverSpend ? 'text-rose-600' : 'text-emerald-600'
                }`}
              >
                {isOverSpend ? (
                  <ArrowDownRight className="w-3.5 h-3.5" />
                ) : (
                  <ArrowUpRight className="w-3.5 h-3.5" />
                )}
                {formatCurrency(Math.abs(project.variance), 'SGD')}
              </p>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] uppercase font-semibold">Utilisation</span>
              <p className="font-mono font-bold text-slate-900 text-sm mt-0.5">
                {project.utilizationRate.toFixed(1)}%
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-slate-200 px-6 bg-slate-50/50">
            <button
              type="button"
              onClick={() => setActiveTab('lines')}
              className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'lines'
                  ? 'border-brand-600 text-brand-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Line Items & GL Accounts ({project.lineItems.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('invoices')}
              className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'invoices'
                  ? 'border-brand-600 text-brand-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Posted Invoices ({allTransactions.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('governance')}
              className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'governance'
                  ? 'border-brand-600 text-brand-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Governance & Reasons
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {/* TAB 1: LINE ITEMS & GL ACCOUNTS */}
            {activeTab === 'lines' && (
              <div className="space-y-4">
                {project.lineItems.map((line) => (
                  <Card key={line.id} className="p-4 border border-slate-200 shadow-xs">
                    <div className="flex items-start justify-between border-b border-slate-100 pb-2.5">
                      <div>
                        <span className="font-mono text-[10px] font-bold bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded">
                          {line.lineCode}
                        </span>
                        <h4 className="text-xs font-bold text-slate-800 mt-1">
                          {line.description}
                        </h4>
                        <span className="text-[11px] text-slate-400 font-mono">
                          Cost Center: {line.costCenter}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">
                          Variance
                        </span>
                        <p
                          className={`font-mono font-bold text-xs ${
                            line.variance < 0 ? 'text-rose-600' : 'text-emerald-600'
                          }`}
                        >
                          {line.variance < 0 ? '-' : '+'}
                          {formatCurrency(Math.abs(line.variance), 'SGD')}
                        </p>
                      </div>
                    </div>

                    {/* GL Accounts under line item */}
                    <div className="mt-3 space-y-2">
                      <span className="text-[10px] uppercase font-bold text-slate-400">
                        Associated General Ledger Accounts:
                      </span>
                      {line.glAccounts.map((gl) => (
                        <div
                          key={gl.id}
                          className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 flex items-center justify-between text-xs"
                        >
                          <div>
                            <span className="font-mono font-bold text-blue-700 mr-2">
                              {gl.code}
                            </span>
                            <span className="text-slate-700">{gl.name}</span>
                          </div>
                          <div className="flex items-center gap-4 font-mono">
                            <span className="text-slate-500">
                              Actual: {formatCurrency(gl.ytdActual, 'SGD')}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                gl.ragStatus === 'red'
                                  ? 'bg-rose-100 text-rose-700'
                                  : gl.ragStatus === 'amber'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {gl.utilizationRate.toFixed(1)}% Util
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {/* TAB 2: INVOICES & TRANSACTIONS */}
            {activeTab === 'invoices' && (
              <div className="space-y-3">
                {allTransactions.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-8">
                    No transactions or invoices found for this project.
                  </p>
                ) : (
                  allTransactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="p-3.5 border border-slate-200 rounded-xl bg-slate-50/50 hover:bg-white hover:shadow-xs transition-all text-xs"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <FileText className="w-3.5 h-3.5 text-brand-600" />
                            <span className="font-mono font-bold text-slate-900">
                              {tx.transactionReference}
                            </span>
                            {tx.invoiceNumber && (
                              <span className="font-mono text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                                Inv: {tx.invoiceNumber}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 mt-1 font-medium">{tx.vendorName}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{tx.description}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono font-bold text-sm text-slate-900">
                            {formatCurrency(tx.amount, 'SGD')}
                          </p>
                          <span
                            className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                              tx.status === 'Posted'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {tx.status}
                          </span>
                        </div>
                      </div>
                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                        <span>GL: {tx.glCode} - {tx.glName}</span>
                        <span>Date: {tx.date}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 3: GOVERNANCE & REMARKS */}
            {activeTab === 'governance' && (
              <div className="space-y-4">
                {project.justification ? (
                  <div className="space-y-3">
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-200 pb-2">
                        <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-brand-600" />
                          Submitted by: {project.justification.submittedBy} (
                          {project.justification.submitterRole})
                        </span>
                        <span>{formatDateTime(project.justification.submittedAt)}</span>
                      </div>
                      <p className="text-xs text-slate-800 font-sans leading-relaxed pt-1">
                        "{project.justification.reason}"
                      </p>
                    </div>

                    {project.justification.endorsedBy ? (
                      <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
                        <div className="flex items-center justify-between text-xs border-b border-emerald-100 pb-2">
                          <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-emerald-600" />
                            Section Head Endorsement: {project.justification.endorsedBy}
                          </span>
                          <span className="text-[11px] text-emerald-700">
                            {formatDateTime(project.justification.endorsedAt || '')}
                          </span>
                        </div>
                        {project.justification.endorserComments && (
                          <p className="text-xs text-emerald-900 italic">
                            "{project.justification.endorserComments}"
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-amber-900">
                            Pending Section Head Endorsement
                          </p>
                          <p className="text-[11px] text-amber-700 mt-0.5">
                            Review and endorse justification to clear audit check & balance flags.
                          </p>
                        </div>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            onClose();
                            onOpenJustification(project.justification!);
                          }}
                          className="text-xs bg-amber-600 hover:bg-amber-700 text-white"
                        >
                          Review & Endorse
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-6 border border-dashed border-slate-300 rounded-xl text-center space-y-3">
                    <p className="text-xs text-slate-600">
                      No variance justification has been submitted for this project yet.
                    </p>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        onClose();
                        onRequestJustification(project);
                      }}
                      className="text-xs"
                      leftIcon={<Send className="w-3.5 h-3.5" />}
                    >
                      Submit Justification Reason
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
