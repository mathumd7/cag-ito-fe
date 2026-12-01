import React, { useState } from 'react';
import { PageContainer } from '../../components/layout/PageContainer';
import { ProjectDrilldownDrawer } from '../../components/budget/ProjectDrilldownDrawer';
import { mockBudgetTeams } from '../../mocks/budgetData';
import { BudgetProject } from '../../types/budget.types';

export const TeamsAndOwnershipPage: React.FC = () => {
  const [ragPolicy, setRagPolicy] = useState('Standard (±5% / >10%)');
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({
    'sh-1': true,
    'sh-2': true,
    'sh-3': true,
  });

  const [drilldownProject, setDrilldownProject] = useState<BudgetProject | null>(null);
  const [drilldownTeam, setDrilldownTeam] = useState<any>(null);
  const [drilldownDrawerOpen, setDrilldownDrawerOpen] = useState(false);

  const toggleRow = (id: string) => {
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAll = (expand: boolean) => {
    setExpandedRows({
      'sh-1': expand,
      'sh-2': expand,
      'sh-3': expand,
    });
  };

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,Section Head,Team,Allocated,YTD Planned,YTD Actual,Variance,RAG Status\n' +
      'Marcus Chen,Platform & Cloud,$9600000,$8420000,$8745000,-$325000,Red\n' +
      'Priya Nair,Enterprise Security,$7200000,$6180000,$5310000,+$870000,Amber\n' +
      'David Lindqvist,Data & AI Ops,$7200000,$6150000,$5895000,+$255000,Green\n';
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Teams_Ownership_Hierarchy_FY26.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleOpenProject = (projId: string) => {
    for (const team of mockBudgetTeams) {
      const match = team.projects.find((p) => p.id === projId);
      if (match) {
        setDrilldownProject(match);
        setDrilldownTeam(team);
        setDrilldownDrawerOpen(true);
        return;
      }
    }
  };

  return (
    <PageContainer maxWidth="full" className="bg-white dark:bg-[#0f1117] min-h-screen p-3 sm:p-4 lg:p-5 font-sans transition-colors duration-200">
      <div className="w-full mx-auto flex flex-col gap-3.5">
        {/* Modular Header */}
        <section className="bg-white/95 border border-[#E6E9F4] rounded-2xl px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow-[0_2px_6px_rgba(18,16,46,0.03),0_14px_36px_-10px_rgba(79,70,229,0.08)]">
          <div>
            <h1 className="text-xl font-extrabold text-[#111827] tracking-tight">
              Teams &amp; Ownership
            </h1>
            <p className="text-xs text-[#4B5563] mt-0.5 font-medium">
              Section Head comparison, cost center hierarchy, and configurable RAG governance
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={ragPolicy}
              onChange={(e) => setRagPolicy(e.target.value)}
              aria-label="RAG Threshold Policy"
              className="rounded-full border border-[#E6E9F4] bg-[#F5F6FB] text-xs font-semibold text-[#111827] py-1.5 pl-3.5 pr-8 focus:ring-0 cursor-pointer"
            >
              <option value="Standard (±5% / >10%)">RAG Policy: Standard (±5% / &gt;10%)</option>
              <option value="Strict (±3% / >7%)">RAG Policy: Strict (±3% / &gt;7%)</option>
              <option value="Flexible (±8% / >15%)">RAG Policy: Flexible (±8% / &gt;15%)</option>
            </select>
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              Export CSV
            </button>
          </div>
        </section>

        {/* 3 Section Head Team Comparison Cards */}
        <section aria-label="Section Head Team Comparison" className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 items-stretch">
          {/* Card 1: Platform & Cloud */}
          <article className="bg-white/95 border border-[#E6E9F4] rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-[0_2px_6px_rgba(18,16,46,0.03),0_14px_36px_-10px_rgba(79,70,229,0.08)] hover:-translate-y-0.5 transition-transform">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-[#7C3AED] uppercase tracking-wider">
                  Section Head · Marcus Chen
                </span>
                <h2 className="text-lg font-bold text-[#111827] mt-0.5">
                  Platform &amp; Cloud
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFDAD6] text-[#93000A] text-xs font-bold">
                Red
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 py-3 border-y border-[#E6E9F4]">
              <div>
                <span className="text-xs text-[#4B5563] block font-medium">Allocated</span>
                <span className="text-sm font-bold text-[#111827] tabular-nums font-mono">$9,600,000</span>
              </div>
              <div>
                <span className="text-xs text-[#4B5563] block font-medium">YTD Planned</span>
                <span className="text-sm font-bold text-[#111827] tabular-nums font-mono">$8,420,000</span>
              </div>
              <div>
                <span className="text-xs text-[#4B5563] block font-medium">YTD Actual</span>
                <span className="text-sm font-bold text-[#111827] tabular-nums font-mono">$8,745,000</span>
              </div>
              <div>
                <span className="text-xs text-[#4B5563] block font-medium">Variance</span>
                <span className="text-sm font-bold text-[#BA1A1A] tabular-nums font-mono">-$325,000</span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <div className="w-full h-2 rounded-full bg-[#F5F6FB] overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-[#F97316] to-[#E11D48]" style={{ width: '100%' }} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#4B5563] tabular-nums">
                  6 projects · <strong className="text-[#BA1A1A]">2 flagged</strong>
                </span>
                <span className="text-xs font-bold text-[#BA1A1A] tabular-nums font-mono">
                  103.9% utilised
                </span>
              </div>
            </div>
          </article>

          {/* Card 2: Enterprise Security */}
          <article className="bg-white/95 border border-[#E6E9F4] rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-[0_2px_6px_rgba(18,16,46,0.03),0_14px_36px_-10px_rgba(79,70,229,0.08)] hover:-translate-y-0.5 transition-transform">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-[#047857] uppercase tracking-wider">
                  Section Head · Priya Nair
                </span>
                <h2 className="text-lg font-bold text-[#111827] mt-0.5">
                  Enterprise Security
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#78350F] text-xs font-bold">
                Amber
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 py-3 border-y border-[#E6E9F4]">
              <div>
                <span className="text-xs text-[#4B5563] block font-medium">Allocated</span>
                <span className="text-sm font-bold text-[#111827] tabular-nums font-mono">$7,200,000</span>
              </div>
              <div>
                <span className="text-xs text-[#4B5563] block font-medium">YTD Planned</span>
                <span className="text-sm font-bold text-[#111827] tabular-nums font-mono">$6,180,000</span>
              </div>
              <div>
                <span className="text-xs text-[#4B5563] block font-medium">YTD Actual</span>
                <span className="text-sm font-bold text-[#111827] tabular-nums font-mono">$5,310,000</span>
              </div>
              <div>
                <span className="text-xs text-[#4B5563] block font-medium">Variance</span>
                <span className="text-sm font-bold text-[#047857] tabular-nums font-mono">+$870,000</span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <div className="w-full h-2 rounded-full bg-[#F5F6FB] overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-[#D97706] to-[#F97316]" style={{ width: '85.9%' }} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#4B5563] tabular-nums">
                  5 projects · <strong className="text-[#B45309]">1 flagged</strong>
                </span>
                <span className="text-xs font-bold text-[#B45309] tabular-nums font-mono">
                  85.9% utilised
                </span>
              </div>
            </div>
          </article>

          {/* Card 3: Data & AI Ops */}
          <article className="bg-white/95 border border-[#E6E9F4] rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-[0_2px_6px_rgba(18,16,46,0.03),0_14px_36px_-10px_rgba(79,70,229,0.08)] hover:-translate-y-0.5 transition-transform">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-[#006A61] uppercase tracking-wider">
                  Section Head · David Lindqvist
                </span>
                <h2 className="text-lg font-bold text-[#111827] mt-0.5">
                  Data &amp; AI Ops
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46] text-xs font-bold">
                Green
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 py-3 border-y border-[#E6E9F4]">
              <div>
                <span className="text-xs text-[#4B5563] block font-medium">Allocated</span>
                <span className="text-sm font-bold text-[#111827] tabular-nums font-mono">$7,200,000</span>
              </div>
              <div>
                <span className="text-xs text-[#4B5563] block font-medium">YTD Planned</span>
                <span className="text-sm font-bold text-[#111827] tabular-nums font-mono">$6,150,000</span>
              </div>
              <div>
                <span className="text-xs text-[#4B5563] block font-medium">YTD Actual</span>
                <span className="text-sm font-bold text-[#111827] tabular-nums font-mono">$5,895,000</span>
              </div>
              <div>
                <span className="text-xs text-[#4B5563] block font-medium">Variance</span>
                <span className="text-sm font-bold text-[#047857] tabular-nums font-mono">+$255,000</span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <div className="w-full h-2 rounded-full bg-[#F5F6FB] overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-[#06B6D4] to-[#059669]" style={{ width: '95.9%' }} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#4B5563] tabular-nums">
                  5 projects · <strong className="text-[#BA1A1A]">1 flagged</strong>
                </span>
                <span className="text-xs font-bold text-[#047857] tabular-nums font-mono">
                  95.9% utilised
                </span>
              </div>
            </div>
          </article>
        </section>

        {/* Expandable Ownership Hierarchy */}
        <section className="bg-white/95 border border-[#E6E9F4] rounded-2xl overflow-hidden shadow-[0_2px_6px_rgba(18,16,46,0.03),0_14px_36px_-10px_rgba(79,70,229,0.08)]">
          <div className="px-6 py-4 border-b border-[#E6E9F4] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center font-bold">
                §
              </div>
              <div>
                <h2 className="text-base font-bold text-[#111827]">Ownership Hierarchy</h2>
                <p className="text-xs text-[#4B5563]">Section Head → Project Manager → Cost Center → Project</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleAll(true)}
                className="px-3.5 py-1.5 rounded-full border border-[#E6E9F4] text-xs font-semibold text-[#111827] hover:bg-[#F5F6FB] cursor-pointer"
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={() => toggleAll(false)}
                className="px-3.5 py-1.5 rounded-full border border-[#E6E9F4] text-xs font-semibold text-[#111827] hover:bg-[#F5F6FB] cursor-pointer"
              >
                Collapse All
              </button>
            </div>
          </div>

          <div className="divide-y divide-[#E6E9F4]">
            {/* Team 1 Row */}
            <div>
              <button
                type="button"
                onClick={() => toggleRow('sh-1')}
                className="w-full px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#F5F6FB] text-left cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-[#4B5563] font-bold text-xs">
                    {expandedRows['sh-1'] ? '▼' : '▶'}
                  </span>
                  <span className="text-sm font-bold text-[#111827]">
                    Marcus Chen · Platform &amp; Cloud Infrastructure
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFDAD6] text-[#93000A] text-xs font-bold">
                    103.9%
                  </span>
                </div>
                <div className="flex items-center gap-6 text-xs tabular-nums font-mono font-semibold">
                  <span className="text-[#4B5563]">Plan: $8.42M</span>
                  <span className="text-[#111827]">Actual: $8.75M</span>
                  <span className="text-[#BA1A1A]">-$325K</span>
                </div>
              </button>
              {expandedRows['sh-1'] && (
                <div className="bg-[#F5F6FB]/60 border-t border-[#E6E9F4] divide-y divide-[#E6E9F4]">
                  <div
                    onClick={() => handleOpenProject('PRJ-INF-01')}
                    className="pl-12 pr-6 py-3 flex items-center justify-between gap-4 hover:bg-[#EDE9FE]/40 cursor-pointer"
                  >
                    <div>
                      <span className="text-xs font-semibold text-[#111827]">
                        Elena Vance (Project Manager)
                      </span>
                      <span className="font-mono text-xs text-[#4B5563] ml-2">
                        CC-4100 · Core Cloud Migration
                      </span>
                    </div>
                    <div className="flex items-center gap-5 text-xs font-mono font-semibold tabular-nums">
                      <span className="text-[#4B5563]">Plan: $1.30M</span>
                      <span className="text-[#111827]">Actual: $1.48M</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FFDAD6] text-[#93000A] text-[10px]">
                        -$184.2K
                      </span>
                    </div>
                  </div>
                  <div
                    onClick={() => handleOpenProject('PRJ-INF-02')}
                    className="pl-12 pr-6 py-3 flex items-center justify-between gap-4 hover:bg-[#EDE9FE]/40 cursor-pointer"
                  >
                    <div>
                      <span className="text-xs font-semibold text-[#111827]">
                        Liam O'Connor (Project Manager)
                      </span>
                      <span className="font-mono text-xs text-[#4B5563] ml-2">
                        CC-4130 · K8s Multi-Region Mesh
                      </span>
                    </div>
                    <div className="flex items-center gap-5 text-xs font-mono font-semibold tabular-nums">
                      <span className="text-[#4B5563]">Plan: $0.98M</span>
                      <span className="text-[#111827]">Actual: $1.08M</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#78350F] text-[10px]">
                        -$98.4K
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Team 2 Row */}
            <div>
              <button
                type="button"
                onClick={() => toggleRow('sh-2')}
                className="w-full px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#F5F6FB] text-left cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-[#4B5563] font-bold text-xs">
                    {expandedRows['sh-2'] ? '▼' : '▶'}
                  </span>
                  <span className="text-sm font-bold text-[#111827]">
                    Priya Nair · Enterprise Security &amp; Risk
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#78350F] text-xs font-bold">
                    85.9%
                  </span>
                </div>
                <div className="flex items-center gap-6 text-xs tabular-nums font-mono font-semibold">
                  <span className="text-[#4B5563]">Plan: $6.18M</span>
                  <span className="text-[#111827]">Actual: $5.31M</span>
                  <span className="text-[#047857]">+$870K</span>
                </div>
              </button>
              {expandedRows['sh-2'] && (
                <div className="bg-[#F5F6FB]/60 border-t border-[#E6E9F4] divide-y divide-[#E6E9F4]">
                  <div
                    onClick={() => handleOpenProject('PRJ-LOG-02')}
                    className="pl-12 pr-6 py-3 flex items-center justify-between gap-4 hover:bg-[#EDE9FE]/40 cursor-pointer"
                  >
                    <div>
                      <span className="text-xs font-semibold text-[#111827]">
                        Omar Farooq (Project Manager)
                      </span>
                      <span className="font-mono text-xs text-[#4B5563] ml-2">
                        CC-5120 · Zero-Trust IAM Rollout
                      </span>
                    </div>
                    <div className="flex items-center gap-5 text-xs font-mono font-semibold tabular-nums">
                      <span className="text-[#4B5563]">Plan: $1.11M</span>
                      <span className="text-[#111827]">Actual: $0.89M</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#78350F] text-[10px]">
                        +$215.0K
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Team 3 Row */}
            <div>
              <button
                type="button"
                onClick={() => toggleRow('sh-3')}
                className="w-full px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#F5F6FB] text-left cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-[#4B5563] font-bold text-xs">
                    {expandedRows['sh-3'] ? '▼' : '▶'}
                  </span>
                  <span className="text-sm font-bold text-[#111827]">
                    David Lindqvist · Data Engineering &amp; AI Ops
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46] text-xs font-bold">
                    95.9%
                  </span>
                </div>
                <div className="flex items-center gap-6 text-xs tabular-nums font-mono font-semibold">
                  <span className="text-[#4B5563]">Plan: $6.15M</span>
                  <span className="text-[#111827]">Actual: $5.90M</span>
                  <span className="text-[#047857]">+$255K</span>
                </div>
              </button>
              {expandedRows['sh-3'] && (
                <div className="bg-[#F5F6FB]/60 border-t border-[#E6E9F4] divide-y divide-[#E6E9F4]">
                  <div
                    onClick={() => handleOpenProject('PRJ-DX-01')}
                    className="pl-12 pr-6 py-3 flex items-center justify-between gap-4 hover:bg-[#EDE9FE]/40 cursor-pointer"
                  >
                    <div>
                      <span className="text-xs font-semibold text-[#111827]">
                        Hannah Park (Project Manager)
                      </span>
                      <span className="font-mono text-xs text-[#4B5563] ml-2">
                        CC-6210 · LLM Inference Cluster
                      </span>
                    </div>
                    <div className="flex items-center gap-5 text-xs font-mono font-semibold tabular-nums">
                      <span className="text-[#4B5563]">Plan: $1.20M</span>
                      <span className="text-[#111827]">Actual: $1.34M</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FFDAD6] text-[#93000A] text-[10px]">
                        -$142.0K
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      <ProjectDrilldownDrawer
        isOpen={drilldownDrawerOpen}
        onClose={() => setDrilldownDrawerOpen(false)}
        project={drilldownProject}
        teamName={drilldownTeam?.teamName || ''}
        sectionHead={drilldownTeam?.sectionHead || ''}
        onOpenJustification={() => {}}
        onRequestJustification={() => {}}
      />
    </PageContainer>
  );
};
