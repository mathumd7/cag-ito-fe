import React, { useState } from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import {
  BudgetTeam,
  BudgetProject,
  RAGStatus,
  JustificationRemark,
} from '../../types/budget.types';
import { formatCurrency } from '../../utils/formatters';
import {
  ChevronRight,
  ChevronDown,
  Clock,
  Layers,
  User,
  ShieldCheck,
  FolderOpen,
} from 'lucide-react';

interface BudgetVarianceTableProps {
  teams: BudgetTeam[];
  onOpenJustification: (remark: JustificationRemark) => void;
  onRequestJustification: (project: BudgetProject) => void;
  onSelectProjectForDrilldown: (project: BudgetProject, team: BudgetTeam) => void;
}

export const BudgetVarianceTable: React.FC<BudgetVarianceTableProps> = ({
  teams,
  onOpenJustification,
  onRequestJustification,
  onSelectProjectForDrilldown,
}) => {
  // Simple 1-level team expansion state
  const [expandedTeams, setExpandedTeams] = useState<Record<string, boolean>>({
    'team-1': true,
    'team-2': true,
    'team-3': true,
  });

  const toggleTeam = (id: string) =>
    setExpandedTeams((prev) => ({ ...prev, [id]: !prev[id] }));

  const expandAll = () => {
    const all: Record<string, boolean> = {};
    teams.forEach((t) => (all[t.id] = true));
    setExpandedTeams(all);
  };

  const collapseAll = () => {
    setExpandedTeams({});
  };

  const renderRAGBadge = (status: RAGStatus, rate: number) => {
    if (status === 'red') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-700 border border-rose-200">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
          {rate.toFixed(1)}% (Over)
        </span>
      );
    }
    if (status === 'amber') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
          {rate.toFixed(1)}% (Amber)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
        {rate.toFixed(1)}% (Normal)
      </span>
    );
  };

  return (
    <Card className="mb-6 overflow-hidden border border-slate-200 shadow-sm">
      {/* Header & Controls */}
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-800">
            Budget Variance & Project Breakdown Matrix
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Section Head Teams and Projects. Click any project to open detailed Line Items, GL Accounts, and Invoices.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={expandAll}
            className="text-xs text-slate-600 hover:text-slate-900 px-2 py-1"
          >
            Expand All
          </Button>
          <span className="text-slate-300">|</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={collapseAll}
            className="text-xs text-slate-600 hover:text-slate-900 px-2 py-1"
          >
            Collapse All
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-100/90 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[10px] tracking-wider">
              <th className="py-3 px-4">Section Head Team / Project Name</th>
              <th className="py-3 px-3">Owner / PM</th>
              <th className="py-3 px-3">Cost Center</th>
              <th className="py-3 px-3 text-right">YTD Plan</th>
              <th className="py-3 px-3 text-right">YTD Actual</th>
              <th className="py-3 px-3 text-right">Variance (Plan - Actual)</th>
              <th className="py-3 px-3 text-center">RAG % Util</th>
              <th className="py-3 px-4 text-center">Actions & Drill-Down</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-sans">
            {teams.map((team) => {
              const isOpen = !!expandedTeams[team.id];
              return (
                <React.Fragment key={team.id}>
                  {/* TEAM ROW */}
                  <tr className="bg-slate-100/70 hover:bg-slate-100 transition-colors font-medium border-t-2 border-slate-200/60">
                    <td className="py-3 px-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleTeam(team.id)}
                        className="p-1 rounded hover:bg-slate-300 text-slate-700"
                      >
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4 text-brand-600" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>
                      <div>
                        <span className="font-bold text-slate-900 text-xs">
                          {team.teamName}
                        </span>
                        <div className="text-[10px] text-slate-500 flex items-center gap-1 font-normal">
                          <Layers className="w-3 h-3 text-slate-400" /> Section Head Team
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-slate-800 flex items-center gap-1">
                        <User className="w-3 h-3 text-slate-400" /> {team.sectionHead}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-600">
                      {team.costCenter}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                      {formatCurrency(team.ytdPlan, 'SGD')}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                      {formatCurrency(team.ytdActual, 'SGD')}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold">
                      <span
                        className={
                          team.variance < 0 ? 'text-rose-600 font-extrabold' : 'text-emerald-700'
                        }
                      >
                        {team.variance < 0 ? '-' : '+'}
                        {formatCurrency(Math.abs(team.variance), 'SGD')}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      {renderRAGBadge(team.ragStatus, team.utilizationRate)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-[11px] font-medium text-slate-500">
                        {team.projects.length} Projects
                      </span>
                    </td>
                  </tr>

                  {/* PROJECT ROWS (CLEAN LIST - 1 CLICK DRILL-DOWN) */}
                  {isOpen &&
                    team.projects.map((proj) => (
                      <tr
                        key={proj.id}
                        className="bg-white hover:bg-brand-50/30 transition-colors cursor-pointer group"
                        onClick={() => onSelectProjectForDrilldown(proj, team)}
                      >
                        <td className="py-3 px-4 pl-12 flex items-center gap-2">
                          <FolderOpen className="w-4 h-4 text-brand-600 shrink-0" />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-800 text-xs group-hover:text-brand-700 transition-colors">
                                {proj.projectName}
                              </span>
                              <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                                {proj.projectCode}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400">
                              {proj.lineItems.length} Line Items • Click to inspect details
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-slate-700 font-medium">
                          {proj.projectManager}
                        </td>
                        <td className="py-3 px-3 font-mono text-[11px] text-slate-500">
                          {proj.costCenter}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-slate-700">
                          {formatCurrency(proj.ytdPlan, 'SGD')}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-slate-800 font-semibold">
                          {formatCurrency(proj.ytdActual, 'SGD')}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-bold">
                          <span
                            className={
                              proj.variance < 0 ? 'text-rose-600' : 'text-emerald-600'
                            }
                          >
                            {proj.variance < 0 ? '-' : '+'}
                            {formatCurrency(Math.abs(proj.variance), 'SGD')}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          {renderRAGBadge(proj.ragStatus, proj.utilizationRate)}
                        </td>
                        <td className="py-3 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center gap-1.5">
                            {proj.justification ? (
                              <button
                                type="button"
                                onClick={() => onOpenJustification(proj.justification!)}
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold transition-all ${
                                  proj.justification.endorsementStatus === 'Approved'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                                }`}
                              >
                                {proj.justification.endorsementStatus === 'Approved' ? (
                                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                                ) : (
                                  <Clock className="w-3 h-3 text-amber-600" />
                                )}
                                <span>{proj.justification.endorsementStatus}</span>
                              </button>
                            ) : proj.variance < 0 ? (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => onRequestJustification(proj)}
                                className="text-[10px] py-0.5 px-2 text-rose-600 border-rose-200 bg-rose-50 hover:bg-rose-100"
                              >
                                Reason
                              </Button>
                            ) : null}

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onSelectProjectForDrilldown(proj, team)}
                              className="text-xs text-brand-600 hover:bg-brand-50 px-2 py-1"
                              rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
                            >
                              Inspect
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
