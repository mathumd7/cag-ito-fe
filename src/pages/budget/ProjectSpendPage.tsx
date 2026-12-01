import React, { useState } from 'react';
import { PageContainer } from '../../components/layout/PageContainer';
import { ProjectDrilldownDrawer } from '../../components/budget/ProjectDrilldownDrawer';
import { mockBudgetTeams } from '../../mocks/budgetData';
import { BudgetProject } from '../../types/budget.types';

export const ProjectSpendPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [ragFilter, setRagFilter] = useState('all');
  const [teamFilter, setTeamFilter] = useState('all');

  const [drilldownProject, setDrilldownProject] = useState<BudgetProject | null>(null);
  const [drilldownTeam, setDrilldownTeam] = useState<any>(null);
  const [drilldownDrawerOpen, setDrilldownDrawerOpen] = useState(false);

  const projectData = [
    {
      id: 'PRJ-104',
      name: 'Core Cloud Migration',
      head: 'Marcus Chen',
      pm: 'Elena Vance',
      cc: 'CC-4100',
      vendor: 'AWS Enterprise',
      alloc: '$1,600,000',
      plan: '$1,295,000',
      actual: '$1,479,200',
      var: '-$184,200',
      pct: 114.2,
      status: 'Red',
    },
    {
      id: 'PRJ-301',
      name: 'LLM Inference Cluster',
      head: 'David Lindqvist',
      pm: 'Hannah Park',
      cc: 'CC-6210',
      vendor: 'NVIDIA DGX Cloud',
      alloc: '$1,450,000',
      plan: '$1,200,000',
      actual: '$1,342,000',
      var: '-$142,000',
      pct: 111.8,
      status: 'Red',
    },
    {
      id: 'PRJ-202',
      name: 'Zero-Trust IAM Rollout',
      head: 'Priya Nair',
      pm: 'Omar Farooq',
      cc: 'CC-5120',
      vendor: 'Okta Identity',
      alloc: '$1,300,000',
      plan: '$1,107,400',
      actual: '$892,400',
      var: '+$215,000',
      pct: 80.6,
      status: 'Amber',
    },
    {
      id: 'PRJ-109',
      name: 'K8s Multi-Region Mesh',
      head: 'Marcus Chen',
      pm: "Liam O'Connor",
      cc: 'CC-4130',
      vendor: 'GCP Cloud',
      alloc: '$1,200,000',
      plan: '$980,000',
      actual: '$1,078,400',
      var: '-$98,400',
      pct: 110.0,
      status: 'Amber',
    },
    {
      id: 'PRJ-205',
      name: 'SOC2 Automation Suite',
      head: 'Priya Nair',
      pm: 'Rachel Kim',
      cc: 'CC-5140',
      vendor: 'Vanta Security',
      alloc: '$950,000',
      plan: '$820,000',
      actual: '$701,500',
      var: '+$118,500',
      pct: 85.5,
      status: 'Green',
    },
    {
      id: 'PRJ-308',
      name: 'Real-Time Feature Store',
      head: 'David Lindqvist',
      pm: 'Mateo Silva',
      cc: 'CC-6240',
      vendor: 'Snowflake Inc.',
      alloc: '$1,100,000',
      plan: '$940,000',
      actual: '$912,000',
      var: '+$28,000',
      pct: 97.0,
      status: 'Green',
    },
  ];

  const filtered = projectData.filter(
    (p) =>
      (ragFilter === 'all' || p.status === ragFilter) &&
      (teamFilter === 'all' || p.head === teamFilter) &&
      (p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.id.toLowerCase().includes(search.toLowerCase()) ||
        p.pm.toLowerCase().includes(search.toLowerCase()) ||
        p.vendor.toLowerCase().includes(search.toLowerCase()))
  );

  const handleOpenProject = (id: string) => {
    for (const team of mockBudgetTeams) {
      const match = team.projects.find((p) => p.id === id || p.projectName.includes(id));
      if (match) {
        setDrilldownProject(match);
        setDrilldownTeam(team);
        setDrilldownDrawerOpen(true);
        return;
      }
    }
    if (mockBudgetTeams[0]?.projects[0]) {
      setDrilldownProject(mockBudgetTeams[0].projects[0]);
      setDrilldownTeam(mockBudgetTeams[0]);
      setDrilldownDrawerOpen(true);
    }
  };

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,ID,Project Name,Owner,Cost Center,Vendor,Allocated,Planned,Actual,Variance,Burn %,Status\n' +
      projectData
        .map(
          (p) =>
            `"${p.id}","${p.name}","${p.pm}","${p.cc}","${p.vendor}","${p.alloc}","${p.plan}","${p.actual}","${p.var}","${p.pct}%","${p.status}"`
        )
        .join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Project_Spend_Report_FY26.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <PageContainer maxWidth="full" className="bg-white dark:bg-[#0f1117] min-h-screen p-3 sm:p-4 lg:p-5 font-sans transition-colors duration-200">
      <div className="w-full mx-auto flex flex-col gap-3.5">
        {/* Modular Header */}
        <section className="bg-white/95 border border-[#E6E9F4] rounded-2xl px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow-[0_2px_6px_rgba(18,16,46,0.03),0_14px_36px_-10px_rgba(79,70,229,0.08)]">
          <div>
            <h1 className="text-xl font-extrabold text-[#111827] tracking-tight">
              Project Spend
            </h1>
            <p className="text-xs text-[#4B5563] mt-0.5 font-medium">
              16 active projects · Click any row to inspect timeline and GL breakdown
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="search"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-4 pr-3 py-1.5 rounded-full border border-[#E6E9F4] bg-[#F5F6FB] text-xs text-[#111827] w-64 focus:ring-0 focus:border-[#7C3AED]"
            />
            <select
              value={ragFilter}
              onChange={(e) => setRagFilter(e.target.value)}
              aria-label="Filter by RAG status"
              className="rounded-full border border-[#E6E9F4] bg-[#F5F6FB] text-xs font-semibold text-[#111827] py-1.5 pl-3.5 pr-8 focus:ring-0 cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="Red">Red (Over Threshold)</option>
              <option value="Amber">Amber (Watchlist)</option>
              <option value="Green">Green (On Track)</option>
            </select>
            <select
              value={teamFilter}
              onChange={(e) => setTeamFilter(e.target.value)}
              aria-label="Filter by Section Head"
              className="rounded-full border border-[#E6E9F4] bg-[#F5F6FB] text-xs font-semibold text-[#111827] py-1.5 pl-3.5 pr-8 focus:ring-0 cursor-pointer"
            >
              <option value="all">All Section Heads</option>
              <option value="Marcus Chen">Marcus Chen</option>
              <option value="Priya Nair">Priya Nair</option>
              <option value="David Lindqvist">David Lindqvist</option>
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

        {/* Project Table/List */}
        <section className="bg-white/95 border border-[#E6E9F4] rounded-2xl overflow-hidden shadow-[0_2px_6px_rgba(18,16,46,0.03),0_14px_36px_-10px_rgba(79,70,229,0.08)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#F5F6FB] border-b border-[#E6E9F4]">
                <tr>
                  <th scope="col" className="px-5 py-3.5 text-xs font-bold text-[#4B5563]">
                    Project / ID
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-xs font-bold text-[#4B5563]">
                    Owner &amp; Cost Center
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-xs font-bold text-[#4B5563] text-right">
                    Allocated
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-xs font-bold text-[#4B5563] text-right">
                    YTD Planned
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-xs font-bold text-[#4B5563] text-right">
                    YTD Actual
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-xs font-bold text-[#4B5563] text-right">
                    Variance
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-xs font-bold text-[#4B5563]">
                    Burn Progress
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-xs font-bold text-[#4B5563]">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E9F4]">
                {filtered.map((p) => {
                  const badgeCls =
                    p.status === 'Red'
                      ? 'bg-[#FFDAD6] text-[#93000A]'
                      : p.status === 'Amber'
                        ? 'bg-[#FEF3C7] text-[#78350F]'
                        : 'bg-[#D1FAE5] text-[#065F46]';
                  const barCls =
                    p.status === 'Red'
                      ? 'bg-gradient-to-r from-[#F97316] to-[#E11D48]'
                      : p.status === 'Amber'
                        ? 'bg-[#D97706]'
                        : 'bg-gradient-to-r from-[#06B6D4] to-[#059669]';
                  const varCls = p.var.startsWith('-') ? 'text-[#BA1A1A]' : 'text-[#047857]';

                  return (
                    <tr
                      key={p.id}
                      onClick={() => handleOpenProject(p.id)}
                      className="hover:bg-[#F5F6FB] cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="text-xs font-bold text-[#111827]">{p.name}</div>
                        <div className="font-mono text-[11px] text-[#4B5563]">
                          {p.id} · {p.vendor}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="text-xs text-[#111827] font-medium">{p.pm}</div>
                        <div className="font-mono text-[11px] text-[#4B5563]">
                          {p.cc} · {p.head}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-[#4B5563]">
                        {p.alloc}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-[#4B5563]">
                        {p.plan}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums font-bold text-[#111827]">
                        {p.actual}
                      </td>
                      <td className={`px-5 py-3.5 text-right font-mono text-xs tabular-nums font-bold ${varCls}`}>
                        {p.var}
                      </td>
                      <td className="px-5 py-3.5 w-44">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 rounded-full bg-[#E3E7F4] overflow-hidden">
                            <div className={`h-full rounded-full ${barCls}`} style={{ width: `${Math.min(100, p.pct)}%` }} />
                          </div>
                          <span className="text-[11px] font-mono tabular-nums font-bold text-[#4B5563]">
                            {p.pct}%
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${badgeCls}`}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-3.5 border-t border-[#E6E9F4] bg-[#F5F6FB] flex items-center justify-between text-xs text-[#4B5563]">
            <span>Showing {filtered.length} of 16 projects</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                className="px-3 py-1 rounded-full border border-[#E6E9F4] bg-white font-medium text-[#4B5563] cursor-not-allowed opacity-60"
                disabled
              >
                Previous
              </button>
              <button
                type="button"
                className="px-3 py-1 rounded-full border border-[#E6E9F4] bg-white font-semibold text-[#111827] hover:bg-[#ECEFF9] cursor-pointer"
              >
                Next
              </button>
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
        onOpenJustification={() => { }}
        onRequestJustification={() => { }}
      />
    </PageContainer>
  );
};
