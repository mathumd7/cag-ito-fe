import React from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { BudgetProject, JustificationRemark } from '../../types/budget.types';
import { formatCurrency } from '../../utils/formatters';
import {
  AlertTriangle,
  Clock,
  FileQuestion,
  TrendingDown,
  TrendingUp,
  User,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';

interface FlaggedSpendingListProps {
  projects: BudgetProject[];
  onOpenJustification: (remark: JustificationRemark) => void;
  onRequestJustification: (project: BudgetProject) => void;
}

export const FlaggedSpendingList: React.FC<FlaggedSpendingListProps> = ({
  projects,
  onOpenJustification,
  onRequestJustification,
}) => {
  // Filter only projects that have active flag issues
  const flagged = projects.filter(
    (p) => p.flagType || p.variance < 0 || p.utilizationRate < 80
  );

  const getFlagDetails = (project: BudgetProject) => {
    if (project.variance < 0 || project.flagType === 'over_budget') {
      return {
        type: 'Over Budget',
        badgeClass: 'bg-rose-100 text-rose-700 border-rose-200',
        icon: <TrendingUp className="w-4 h-4 text-rose-600" />,
        desc: `Over plan by ${formatCurrency(Math.abs(project.variance), 'SGD')} (${project.utilizationRate.toFixed(1)}% util)`,
      };
    }
    if (project.flagType === 'no_posted_transaction') {
      return {
        type: 'Planned With No Posted Invoice',
        badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
        icon: <FileQuestion className="w-4 h-4 text-amber-600" />,
        desc: 'Planned commitments approved, but vendor invoice is missing or unposted.',
      };
    }
    return {
      type: 'Behind On Spending (Under Plan)',
      badgeClass: 'bg-blue-100 text-blue-700 border-blue-200',
      icon: <TrendingDown className="w-4 h-4 text-blue-600" />,
      desc: `Favorable unspent balance of ${formatCurrency(project.variance, 'SGD')} (${project.utilizationRate.toFixed(1)}% burn rate)`,
    };
  };

  return (
    <Card className="mb-6 p-4 border border-slate-200 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Behind On Spending / Flagged Payments & Over-Budgets
            </h3>
            <p className="text-xs text-slate-500">
              Teams, projects, and requestors requiring check & balance justification or invoice verification
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
          {flagged.length} Flagged Projects
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {flagged.map((p) => {
          const detail = getFlagDetails(p);
          const hasJustification = !!p.justification;

          return (
            <div
              key={p.id}
              className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/50 hover:bg-white hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold border ${detail.badgeClass}`}
                  >
                    {detail.icon}
                    {detail.type}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {p.costCenter}
                  </span>
                </div>

                <h4 className="text-xs font-bold text-slate-800 mt-2 line-clamp-1">
                  {p.projectName}
                </h4>

                <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                  <User className="w-3 h-3 text-slate-400" />
                  <span>PM: {p.projectManager}</span>
                </div>

                <p className="mt-2 text-xs font-medium text-slate-600 bg-white border border-slate-100 p-2 rounded-lg">
                  {detail.desc}
                </p>
              </div>

              {/* Justification & Endorsement Status */}
              <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-between">
                {hasJustification ? (
                  <div className="flex items-center gap-1.5">
                    {p.justification?.endorsementStatus === 'Approved' ? (
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                    )}
                    <span className="text-[10px] font-semibold text-slate-700">
                      {p.justification?.endorsementStatus}
                    </span>
                  </div>
                ) : (
                  <span className="text-[10px] font-medium text-rose-600 italic">
                    Reason pending
                  </span>
                )}

                {hasJustification ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onOpenJustification(p.justification!)}
                    className="text-[11px] text-brand-600 hover:text-brand-800 p-1 h-auto"
                    rightIcon={<ChevronRight className="w-3 h-3" />}
                  >
                    View Reason
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onRequestJustification(p)}
                    className="text-[10px] py-1 px-2 border-brand-200 text-brand-700 hover:bg-brand-50"
                  >
                    Submit Reason
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
