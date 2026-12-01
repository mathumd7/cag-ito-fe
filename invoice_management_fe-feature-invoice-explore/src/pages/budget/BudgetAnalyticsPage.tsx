import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Users, Layers, Download } from 'lucide-react';
import { PageContainer } from '../../components/layout/PageContainer';
import { ProjectDrilldownDrawer } from '../../components/budget/ProjectDrilldownDrawer';
import { BudgetRemarksEndorsementModal } from '../../components/budget/BudgetRemarksEndorsementModal';
import { SubmitJustificationModal } from '../../components/budget/SubmitJustificationModal';
import { mockBudgetTeams } from '../../mocks/budgetData';
import { BudgetProject, JustificationRemark } from '../../types/budget.types';

export const BudgetAnalyticsPage: React.FC = () => {
  const [teamFilter, setTeamFilter] = useState('all');
  const [ccFilter, setCcFilter] = useState('all');
  const [activeChips, setActiveChips] = useState<string[]>(['FY26 · YTD (Jan–Nov)']);
  const [openDropdown, setOpenDropdown] = useState<'team' | 'cc' | null>(null);
  const filterBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (filterBarRef.current && !filterBarRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Modals & Drawer State
  const [drilldownProject, setDrilldownProject] = useState<BudgetProject | null>(null);
  const [drilldownTeam, setDrilldownTeam] = useState<any>(null);
  const [drilldownDrawerOpen, setDrilldownDrawerOpen] = useState(false);
  const [selectedRemark, setSelectedRemark] = useState<JustificationRemark | null>(null);
  const [endorsementModalOpen, setEndorsementModalOpen] = useState(false);
  const [submittingProject, setSubmittingProject] = useState<BudgetProject | null>(null);
  const [submitJustificationModalOpen, setSubmitJustificationModalOpen] = useState(false);

  const [budgetTeams, setBudgetTeams] = useState(mockBudgetTeams);

  const handleTeamChange = (val: string) => {
    setTeamFilter(val);
    const newChips = ['FY26 · YTD (Jan–Nov)'];
    if (val === 'platform') newChips.push('Marcus Chen — Platform & Cloud');
    if (val === 'security') newChips.push('Priya Nair — Enterprise Security');
    if (val === 'data') newChips.push('David Lindqvist — Data & AI Ops');
    if (ccFilter !== 'all') newChips.push(ccFilter);
    setActiveChips(newChips);
  };

  const handleCcChange = (val: string) => {
    setCcFilter(val);
    const newChips = ['FY26 · YTD (Jan–Nov)'];
    if (teamFilter === 'platform') newChips.push('Marcus Chen — Platform & Cloud');
    if (teamFilter === 'security') newChips.push('Priya Nair — Enterprise Security');
    if (teamFilter === 'data') newChips.push('David Lindqvist — Data & AI Ops');
    if (val !== 'all') newChips.push(val);
    setActiveChips(newChips);
  };

  const resetFilters = () => {
    setTeamFilter('all');
    setCcFilter('all');
    setActiveChips(['FY26 · YTD (Jan–Nov)']);
  };

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,Section Head,Team,Cost Center,YTD Plan,YTD Actual,Variance,Status\n' +
      'Marcus Chen,Platform & Cloud,CC-4100,$8420000,$8745000,-$325000,Red\n' +
      'Priya Nair,Enterprise Security,CC-5120,$6180000,$5310000,+$870000,Amber\n' +
      'David Lindqvist,Data & AI Ops,CC-6210,$6150000,$5895000,+$255000,Green\n';
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Budget_Analytics_FY26_${teamFilter}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Open 1-Click Drilldown
  const handleOpenProject = (projId: string) => {
    for (const team of budgetTeams) {
      const match = team.projects.find((p) => p.id === projId);
      if (match) {
        setDrilldownProject(match);
        setDrilldownTeam(team);
        setDrilldownDrawerOpen(true);
        return;
      }
    }
    if (budgetTeams[0]?.projects[0]) {
      setDrilldownProject(budgetTeams[0].projects[0]);
      setDrilldownTeam(budgetTeams[0]);
      setDrilldownDrawerOpen(true);
    }
  };

  const teamOptions = [
    { value: 'all', label: 'All Section Heads (3)' },
    { value: 'platform', label: 'Marcus Chen — Platform & Cloud' },
    { value: 'security', label: 'Priya Nair — Enterprise Security' },
    { value: 'data', label: 'David Lindqvist — Data & AI Ops' },
  ];

  const ccOptions = [
    { value: 'all', label: 'All Cost Centers (6)' },
    { value: 'CC-4100', label: 'CC-4100 · Cloud Infra' },
    { value: 'CC-5120', label: 'CC-5120 · Cyber Defense' },
    { value: 'CC-6210', label: 'CC-6210 · AI Compute' },
  ];

  const selectedTeamLabel = teamOptions.find((o) => o.value === teamFilter)?.label ?? 'All Section Heads (3)';
  const selectedCcLabel = ccOptions.find((o) => o.value === ccFilter)?.label ?? 'All Cost Centers (6)';

  return (
    <PageContainer maxWidth="full" className="bg-white dark:bg-[#0f1117] min-h-screen p-3 sm:p-4 lg:p-5 font-sans transition-colors duration-200">
      <div className="w-full mx-auto flex flex-col gap-3.5">
        {/* ========================================================= */}
        {/* TOP FILTER BAR (Matches DashboardPage placement)          */}
        {/* ========================================================= */}
        <div ref={filterBarRef} className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Section Head Filter */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'team' ? null : 'team')}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-50/90 to-white dark:from-purple-950/40 dark:to-[#181b24] border border-purple-200/80 dark:border-purple-800/60 shadow-2xs hover:border-purple-400 dark:hover:border-purple-600 transition-colors cursor-pointer text-xs"
              >
                <Users className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                <span className="font-medium text-slate-500 dark:text-slate-400">Section Head</span>
                <span className="font-bold text-purple-900 dark:text-purple-200">{selectedTeamLabel}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-purple-500 transition-transform ${openDropdown === 'team' ? 'rotate-180' : ''}`} />
              </button>

              {openDropdown === 'team' && (
                <div className="absolute left-0 mt-1.5 w-64 rounded-xl bg-white dark:bg-[#181b24] border border-slate-200 dark:border-slate-700 shadow-lg py-1 z-30">
                  {teamOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        handleTeamChange(opt.value);
                        setOpenDropdown(null);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between transition-colors cursor-pointer ${teamFilter === opt.value
                        ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-bold'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                        }`}
                    >
                      <span>{opt.label}</span>
                      {teamFilter === opt.value && <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Cost Center Filter */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'cc' ? null : 'cc')}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-50/90 to-white dark:from-cyan-950/40 dark:to-[#181b24] border border-cyan-200/80 dark:border-cyan-800/60 shadow-2xs hover:border-cyan-400 dark:hover:border-cyan-600 transition-colors cursor-pointer text-xs"
              >
                <Layers className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                <span className="font-medium text-slate-500 dark:text-slate-400">Cost Center</span>
                <span className="font-bold text-cyan-900 dark:text-cyan-200">{selectedCcLabel}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-cyan-600 transition-transform ${openDropdown === 'cc' ? 'rotate-180' : ''}`} />
              </button>

              {openDropdown === 'cc' && (
                <div className="absolute left-0 mt-1.5 w-56 rounded-xl bg-white dark:bg-[#181b24] border border-slate-200 dark:border-slate-700 shadow-lg py-1 z-30">
                  {ccOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        handleCcChange(opt.value);
                        setOpenDropdown(null);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between transition-colors cursor-pointer ${ccFilter === opt.value
                        ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-bold'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                        }`}
                    >
                      <span>{opt.label}</span>
                      {ccFilter === opt.value && <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Active Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              {activeChips.map((chip, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center px-3 py-1 rounded-full bg-[#EDE9FE] dark:bg-purple-950/70 text-[#2E1065] dark:text-purple-300 text-xs font-semibold"
                >
                  {chip}
                </span>
              ))}
            </div>

            {(teamFilter !== 'all' || ccFilter !== 'all') && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-[#5B21B6] dark:text-purple-400 hover:underline px-2 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 text-xs font-semibold shadow-sm transition-all cursor-pointer shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>

        {/* ========================================================= */}
        {/* MODULAR HEADER                                             */}
        {/* ========================================================= */}
        <section className="bg-white/95 dark:bg-[#181b24] border border-[#E6E9F4] dark:border-slate-800 rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-4 shadow-[0_2px_6px_rgba(18,16,46,0.03),0_14px_36px_-10px_rgba(79,70,229,0.08)]">
          <div>
            <h1 className="text-xl font-extrabold text-[#111827] dark:text-white tracking-tight">
              Budget Analytics
            </h1>
            <p className="text-xs text-[#4B5563] dark:text-slate-400 mt-0.5 font-medium">
              Multi-series variance, waterfall reconciliation, and monthly team health
            </p>
          </div>
        </section>

        {/* ========================================================= */}
        {/* ROW 1: PLAN VS ACTUAL TREND (7 cols) + WATERFALL BRIDGE (5 cols) */}
        {/* ========================================================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          {/* Hatched Gradient Area Chart */}
          <article className="lg:col-span-7 bg-white/95 border border-[#E6E9F4] rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-[0_2px_6px_rgba(18,16,46,0.03),0_14px_36px_-10px_rgba(79,70,229,0.08)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#111827] tracking-tight">
                  Plan vs Actual Trend
                </h2>
                <p className="text-xs text-[#4B5563] mt-0.5 font-medium">
                  Hatched gradient area comparison across FY26 ($M)
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#4B5563] font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-[#4F46E5] inline-block" /> Planned
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#059669] inline-block" /> Actual
                </span>
              </div>
            </div>

            <div className="w-full h-60">
              <svg
                viewBox="0 0 640 215"
                className="w-full h-full"
                role="img"
                aria-label="Monthly Plan vs Actual gradient area chart"
              >
                <defs>
                  <linearGradient id="baArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                  </linearGradient>
                  <pattern id="baHatch" width="6" height="10" patternUnits="userSpaceOnUse">
                    <line x1="0" y1="0" x2="0" y2="10" stroke="#10B981" strokeOpacity="0.16" strokeWidth="1.5" />
                  </pattern>
                </defs>
                <g stroke="#E6E9F4" strokeDasharray="3 3">
                  <line x1="42" y1="20" x2="620" y2="20" />
                  <line x1="42" y1="65" x2="620" y2="65" />
                  <line x1="42" y1="110" x2="620" y2="110" />
                  <line x1="42" y1="155" x2="620" y2="155" />
                  <line x1="42" y1="185" x2="620" y2="185" />
                </g>
                <g fill="#4B5563" fontSize="11" textAnchor="end" className="font-mono">
                  <text x="36" y="24">$2.4M</text>
                  <text x="36" y="69">$2.0M</text>
                  <text x="36" y="114">$1.6M</text>
                  <text x="36" y="159">$1.2M</text>
                  <text x="36" y="189">$0.8M</text>
                </g>
                <path
                  d="M 65 152 C 95 148, 100 146, 118 144 C 145 140, 150 130, 171 126 C 195 121, 205 122, 224 119 C 250 114, 258 109, 277 106 C 300 100, 310 94, 330 92 C 355 90, 365 90, 383 89 C 408 86, 416 80, 436 77 C 460 72, 470 69, 489 66 C 515 61, 522 57, 542 54 C 565 50, 578 47, 595 45 L 595 185 L 65 185 Z"
                  fill="url(#baArea)"
                />
                <path
                  d="M 65 152 C 95 148, 100 146, 118 144 C 145 140, 150 130, 171 126 C 195 121, 205 122, 224 119 C 250 114, 258 109, 277 106 C 300 100, 310 94, 330 92 C 355 90, 365 90, 383 89 C 408 86, 416 80, 436 77 C 460 72, 470 69, 489 66 C 515 61, 522 57, 542 54 C 565 50, 578 47, 595 45 L 595 185 L 65 185 Z"
                  fill="url(#baHatch)"
                />
                <path
                  fill="none"
                  stroke="#4F46E5"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                  d="M 65 145 C 95 140, 100 138, 118 136 C 145 130, 150 124, 171 122 C 195 118, 205 115, 224 112 C 250 106, 258 103, 277 100 C 300 95, 310 92, 330 90 C 355 86, 365 84, 383 82 C 408 77, 416 73, 436 70 C 460 65, 470 62, 489 60 C 515 54, 522 51, 542 48 C 565 43, 578 40, 595 38"
                />
                <path
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.75"
                  strokeLinecap="round"
                  d="M 65 152 C 95 148, 100 146, 118 144 C 145 140, 150 130, 171 126 C 195 121, 205 122, 224 119 C 250 114, 258 109, 277 106 C 300 100, 310 94, 330 92 C 355 90, 365 90, 383 89 C 408 86, 416 80, 436 77 C 460 72, 470 69, 489 66 C 515 61, 522 57, 542 54 C 565 50, 578 47, 595 45"
                />
                <g fill="#4B5563" fontSize="11" textAnchor="middle" className="font-mono">
                  <text x="65" y="205">Jan</text>
                  <text x="118" y="205">Feb</text>
                  <text x="171" y="205">Mar</text>
                  <text x="224" y="205">Apr</text>
                  <text x="277" y="205">May</text>
                  <text x="330" y="205">Jun</text>
                  <text x="383" y="205">Jul</text>
                  <text x="436" y="205">Aug</text>
                  <text x="489" y="205">Sep</text>
                  <text x="542" y="205">Oct</text>
                  <text x="595" y="205">Nov</text>
                </g>
              </svg>
            </div>
          </article>

          {/* Allocation -> Planned -> Actual Waterfall */}
          <article className="lg:col-span-5 bg-white/95 dark:bg-[#181b24] border border-[#E6E9F4] dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-3 shadow-[0_2px_6px_rgba(18,16,46,0.03),0_14px_36px_-10px_rgba(79,70,229,0.08)]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#111827] dark:text-white tracking-tight">
                  Allocation → Planned → Actual
                </h2>
                <p className="text-xs text-[#4B5563] dark:text-slate-400 mt-0.5 font-medium">
                  Waterfall bridge reconciling FY26 cap
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/50 text-[11px] font-bold text-slate-800 dark:text-purple-200 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                96.1% Utilised
              </span>
            </div>

            <div className="w-full h-56">
              <svg
                viewBox="0 0 440 210"
                className="w-full h-full"
                role="img"
                aria-label="Allocation to Planned to Actual waterfall chart"
              >
                <defs>
                  <linearGradient id="wfAlloc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#311B5B" />
                    <stop offset="100%" stopColor="#120B2B" />
                  </linearGradient>
                  <linearGradient id="wfReserve" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#F97316" />
                    <stop offset="100%" stopColor="#EA580C" />
                  </linearGradient>
                  <linearGradient id="wfPlan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#6D28D9" />
                  </linearGradient>
                  <linearGradient id="wfActual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22D3EE" />
                    <stop offset="100%" stopColor="#0891B2" />
                  </linearGradient>
                </defs>

                {/* Y-Axis Gridlines & Labels */}
                <g className="text-[10px] font-mono fill-slate-400">
                  <text x="34" y="42" textAnchor="end">$24M</text>
                  <text x="34" y="84" textAnchor="end">$16M</text>
                  <text x="34" y="126" textAnchor="end">$8M</text>
                  <text x="34" y="168" textAnchor="end">$0</text>
                </g>
                <g stroke="#E6E9F4" className="dark:stroke-slate-800" strokeDasharray="3 3">
                  <line x1="42" y1="38" x2="422" y2="38" />
                  <line x1="42" y1="80" x2="422" y2="80" />
                  <line x1="42" y1="122" x2="422" y2="122" />
                </g>
                <line x1="42" y1="166" x2="422" y2="166" stroke="#CBD5E1" className="dark:stroke-slate-700" />

                {/* Dotted connectors with endpoint dots */}
                <line x1="118" y1="39" x2="148" y2="39" stroke="#CBD5E1" strokeDasharray="3 3" />
                <circle cx="121" cy="39" r="2.2" fill="#311B5B" />
                <circle cx="145" cy="39" r="2.2" fill="#F97316" />

                <line x1="212" y1="57" x2="242" y2="57" stroke="#CBD5E1" strokeDasharray="3 3" />
                <circle cx="215" cy="57" r="2.2" fill="#F97316" />
                <circle cx="239" cy="57" r="2.2" fill="#7C3AED" />

                <line x1="306" y1="57" x2="336" y2="62" stroke="#CBD5E1" strokeDasharray="3 3" />
                <circle cx="309" cy="57" r="2.2" fill="#7C3AED" />
                <circle cx="333" cy="62" r="2.2" fill="#0891B2" />

                {/* Bar 1: Allocated ($24.00M) */}
                <rect x="64" y="14" width="48" height="18" rx="9" fill="#EDE9FE" />
                <text x="88" y="26" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E1B4B" className="font-mono">
                  $24.00M
                </text>
                <rect x="58" y="38" width="60" height="128" rx="12" fill="url(#wfAlloc)" />
                <text x="88" y="184" textAnchor="middle" fontSize="11" fontWeight="600" className="fill-slate-600 dark:fill-slate-300">
                  Allocated
                </text>

                {/* Bar 2: Reserve (-$3.25M) with ghost column */}
                <rect x="158" y="14" width="48" height="18" rx="9" fill="#FFEDD5" />
                <text x="182" y="26" textAnchor="middle" fontSize="10" fontWeight="700" fill="#C2410C" className="font-mono">
                  -$3.25M
                </text>
                <rect x="152" y="38" width="60" height="128" rx="12" fill="#FFF7ED" className="dark:fill-orange-950/20" />
                <rect x="152" y="38" width="60" height="19" rx="8" fill="url(#wfReserve)" />
                <text x="182" y="184" textAnchor="middle" fontSize="11" fontWeight="600" className="fill-slate-600 dark:fill-slate-300">
                  Reserve
                </text>

                {/* Bar 3: YTD Plan ($20.75M) */}
                <rect x="252" y="33" width="48" height="18" rx="9" fill="#F3E8FF" />
                <text x="276" y="45" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6D28D9" className="font-mono">
                  $20.75M
                </text>
                <rect x="246" y="57" width="60" height="109" rx="12" fill="url(#wfPlan)" />
                <text x="276" y="184" textAnchor="middle" fontSize="11" fontWeight="600" className="fill-slate-600 dark:fill-slate-300">
                  YTD Plan
                </text>

                {/* Bar 4: YTD Actual ($19.95M) */}
                <rect x="346" y="38" width="48" height="18" rx="9" fill="#CFFAFE" />
                <text x="370" y="50" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0E7490" className="font-mono">
                  $19.95M
                </text>
                <rect x="340" y="62" width="60" height="104" rx="12" fill="url(#wfActual)" />
                <text x="370" y="184" textAnchor="middle" fontSize="11" fontWeight="600" className="fill-slate-600 dark:fill-slate-300">
                  YTD Actual
                </text>
              </svg>
            </div>

            <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400">
                Unplanned Buffer: <strong className="text-slate-900 dark:text-white font-mono">$3.25M</strong>
              </span>
              <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
                -$800K Under Plan (-3.9%)
              </span>
            </div>
          </article>
        </section>

        {/* ========================================================= */}
        {/* ROW 2: PLANNED VS ACTUAL BY TEAM (6 cols) + BULLET CHARTS (6 cols) */}
        {/* ========================================================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          {/* Planned vs Actual by Team */}
          <article className="lg:col-span-6 bg-white/95 dark:bg-[#181b24] border border-[#E6E9F4] dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_2px_6px_rgba(18,16,46,0.03),0_14px_36px_-10px_rgba(79,70,229,0.08)]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#111827] dark:text-white tracking-tight">
                  Planned vs Actual by Team
                </h2>
                <p className="text-xs text-[#4B5563] dark:text-slate-400 mt-0.5 font-medium">
                  Actual share &amp; plan variance &middot; Click a team to filter
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/50 text-[11px] font-bold text-purple-700 dark:text-purple-300 shrink-0">
                96.1% of Plan
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              {/* Left Donut */}
              <div className="sm:col-span-5 flex items-center justify-center">
                <div className="relative w-40 h-40">
                  <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                    {/* Platform & Cloud (43.8% -> 124 / 282.7) */}
                    <circle
                      cx="60"
                      cy="60"
                      r="45"
                      fill="none"
                      stroke="#F43F5E"
                      strokeWidth="13"
                      strokeDasharray="120 283"
                      strokeLinecap="round"
                      className="cursor-pointer hover:opacity-85 transition-opacity"
                      onClick={() => handleTeamChange('platform')}
                    />
                    {/* Data & AI Ops (29.5% -> 83 / 283) */}
                    <circle
                      cx="60"
                      cy="60"
                      r="45"
                      fill="none"
                      stroke="#06B6D4"
                      strokeWidth="13"
                      strokeDasharray="81 283"
                      strokeDashoffset="-124"
                      strokeLinecap="round"
                      className="cursor-pointer hover:opacity-85 transition-opacity"
                      onClick={() => handleTeamChange('data')}
                    />
                    {/* Enterprise Security (26.7% -> 75 / 283) */}
                    <circle
                      cx="60"
                      cy="60"
                      r="45"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="13"
                      strokeDasharray="72 283"
                      strokeDashoffset="-209"
                      strokeLinecap="round"
                      className="cursor-pointer hover:opacity-85 transition-opacity"
                      onClick={() => handleTeamChange('security')}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                    <span className="text-lg font-extrabold text-[#111827] dark:text-white font-mono leading-tight">
                      $19.95M
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      of $20.75M Plan
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Team Breakdown Rows */}
              <div className="sm:col-span-7 flex flex-col gap-2">
                {[
                  {
                    key: 'platform',
                    name: 'Platform & Cloud',
                    dot: 'bg-rose-500',
                    plan: '$8.40M',
                    act: '$8.73M',
                    delta: '+3.9%',
                    deltaStyle: 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300',
                  },
                  {
                    key: 'data',
                    name: 'Data & AI Ops',
                    dot: 'bg-cyan-500',
                    plan: '$6.15M',
                    act: '$5.89M',
                    delta: '-4.1%',
                    deltaStyle: 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300',
                  },
                  {
                    key: 'security',
                    name: 'Enterprise Security',
                    dot: 'bg-emerald-500',
                    plan: '$6.20M',
                    act: '$5.33M',
                    delta: '-14.1%',
                    deltaStyle: 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300',
                  },
                ].map((row) => (
                  <button
                    key={row.key}
                    type="button"
                    onClick={() => handleTeamChange(teamFilter === row.key ? 'all' : row.key)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${teamFilter === row.key
                      ? 'bg-purple-50/80 dark:bg-purple-950/40 border-purple-300 dark:border-purple-700'
                      : 'bg-slate-50/70 dark:bg-[#0f1117]/60 border-slate-200/60 dark:border-slate-800 hover:border-purple-200 dark:hover:border-purple-800'
                      }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${row.dot}`} />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {row.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Plan {row.plan} &middot; <strong className="text-slate-800 dark:text-slate-200">Act {row.act}</strong>
                        </p>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold shrink-0 ${row.deltaStyle}`}>
                      {row.delta}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400">
                Portfolio Plan: <strong className="text-slate-900 dark:text-white font-mono">$20.75M</strong> &middot; Actual: <strong className="text-slate-900 dark:text-white font-mono">$19.95M</strong>
              </span>
              <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
                Net -$800K Under Plan
              </span>
            </div>
          </article>

          {/* Budget Utilisation Bullet Charts */}
          <article className="lg:col-span-6 bg-white/95 border border-[#E6E9F4] rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-[0_2px_6px_rgba(18,16,46,0.03),0_14px_36px_-10px_rgba(79,70,229,0.08)]">
            <div>
              <h2 className="text-base font-bold text-[#111827] tracking-tight">
                Budget Utilisation Bullet Charts
              </h2>
              <p className="text-xs text-[#4B5563] mt-0.5 font-medium">
                Actual spend vs YTD Planned target marker &amp; Allocated cap
              </p>
            </div>

            <div className="flex flex-col gap-5">
              {/* Bullet 1: Platform & Cloud */}
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-xs font-semibold text-[#111827]">
                    Platform &amp; Cloud (Marcus Chen)
                  </span>
                  <span className="text-xs font-semibold text-[#BA1A1A] tabular-nums font-mono">
                    103.9% of Plan · 91.1% of Alloc.
                  </span>
                </div>
                <div className="relative h-4 rounded-full bg-[#F5F6FB] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#F97316] to-[#E11D48]"
                    style={{ width: '91.1%' }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-[#12102E] rounded"
                    style={{ left: '87.7%' }}
                    title="YTD Planned Target (87.7%)"
                  />
                </div>
              </div>

              {/* Bullet 2: Data & AI Ops */}
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-xs font-semibold text-[#111827]">
                    Data &amp; AI Ops (David Lindqvist)
                  </span>
                  <span className="text-xs font-semibold text-[#111827] tabular-nums font-mono">
                    95.9% of Plan · 81.9% of Alloc.
                  </span>
                </div>
                <div className="relative h-4 rounded-full bg-[#F5F6FB] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#06B6D4]"
                    style={{ width: '81.9%' }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-[#12102E] rounded"
                    style={{ left: '85.4%' }}
                    title="YTD Planned Target (85.4%)"
                  />
                </div>
              </div>

              {/* Bullet 3: Enterprise Security */}
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-xs font-semibold text-[#111827]">
                    Enterprise Security (Priya Nair)
                  </span>
                  <span className="text-xs font-semibold text-[#B45309] tabular-nums font-mono">
                    85.9% of Plan · 73.8% of Alloc.
                  </span>
                </div>
                <div className="relative h-4 rounded-full bg-[#F5F6FB] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0D9488] to-[#059669]"
                    style={{ width: '73.8%' }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-[#12102E] rounded"
                    style={{ left: '85.8%' }}
                    title="YTD Planned Target (85.8%)"
                  />
                </div>
              </div>
            </div>
          </article>
        </section>

        {/* ========================================================= */}
        {/* ROW 3: VARIANCE DISTRIBUTION (7 cols) + HEALTH HEATMAP (5 cols) */}
        {/* ========================================================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          {/* Diverging Variance Distribution */}
          <article className="lg:col-span-7 bg-white/95 border border-[#E6E9F4] rounded-2xl p-6 flex flex-col gap-4 shadow-[0_2px_6px_rgba(18,16,46,0.03),0_14px_36px_-10px_rgba(79,70,229,0.08)]">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-bold text-[#111827] tracking-tight">
                  Variance Distribution by Project
                </h2>
                <p className="text-xs text-[#4B5563] mt-0.5 font-medium">
                  Diverging chart: Over-budget (left) vs Under-plan (right)
                </p>
              </div>
              <span className="text-xs text-[#4B5563] font-medium">Values in $K</span>
            </div>

            <div className="flex flex-col gap-3">
              {/* Item 1 */}
              <div
                className="grid grid-cols-12 items-center gap-3 cursor-pointer hover:bg-slate-50 p-1 rounded-lg"
                onClick={() => handleOpenProject('PRJ-INF-01')}
              >
                <span className="col-span-4 text-xs font-medium text-[#111827] truncate text-right">
                  Core Cloud Migration
                </span>
                <div className="col-span-6 flex items-center">
                  <div className="w-1/2 flex justify-end pr-0.5">
                    <div
                      className="h-3.5 rounded-l-full bg-gradient-to-l from-[#F97316] to-[#E11D48]"
                      style={{ width: '74%' }}
                    />
                  </div>
                  <div className="w-px h-5 bg-[#6B7280]" />
                  <div className="w-1/2 pl-0.5" />
                </div>
                <span className="col-span-2 text-xs font-bold text-[#BA1A1A] tabular-nums font-mono">
                  -$184.2K
                </span>
              </div>

              {/* Item 2 */}
              <div
                className="grid grid-cols-12 items-center gap-3 cursor-pointer hover:bg-slate-50 p-1 rounded-lg"
                onClick={() => handleOpenProject('PRJ-DX-01')}
              >
                <span className="col-span-4 text-xs font-medium text-[#111827] truncate text-right">
                  LLM Inference Cluster
                </span>
                <div className="col-span-6 flex items-center">
                  <div className="w-1/2 flex justify-end pr-0.5">
                    <div
                      className="h-3.5 rounded-l-full bg-gradient-to-l from-[#F97316] to-[#E11D48]"
                      style={{ width: '58%' }}
                    />
                  </div>
                  <div className="w-px h-5 bg-[#6B7280]" />
                  <div className="w-1/2 pl-0.5" />
                </div>
                <span className="col-span-2 text-xs font-bold text-[#BA1A1A] tabular-nums font-mono">
                  -$142.0K
                </span>
              </div>

              {/* Item 3 */}
              <div
                className="grid grid-cols-12 items-center gap-3 cursor-pointer hover:bg-slate-50 p-1 rounded-lg"
                onClick={() => handleOpenProject('PRJ-INF-02')}
              >
                <span className="col-span-4 text-xs font-medium text-[#111827] truncate text-right">
                  K8s Multi-Region Mesh
                </span>
                <div className="col-span-6 flex items-center">
                  <div className="w-1/2 flex justify-end pr-0.5">
                    <div className="h-3.5 rounded-l-full bg-[#B45309]" style={{ width: '40%' }} />
                  </div>
                  <div className="w-px h-5 bg-[#6B7280]" />
                  <div className="w-1/2 pl-0.5" />
                </div>
                <span className="col-span-2 text-xs font-bold text-[#B45309] tabular-nums font-mono">
                  -$98.4K
                </span>
              </div>

              {/* Item 4 */}
              <div
                className="grid grid-cols-12 items-center gap-3 cursor-pointer hover:bg-slate-50 p-1 rounded-lg"
                onClick={() => handleOpenProject('PRJ-LOG-01')}
              >
                <span className="col-span-4 text-xs font-medium text-[#111827] truncate text-right">
                  SOC2 Automation Suite
                </span>
                <div className="col-span-6 flex items-center">
                  <div className="w-1/2 pr-0.5" />
                  <div className="w-px h-5 bg-[#6B7280]" />
                  <div className="w-1/2 flex justify-start pl-0.5">
                    <div
                      className="h-3.5 rounded-r-full bg-gradient-to-r from-[#0D9488] to-[#059669]"
                      style={{ width: '48%' }}
                    />
                  </div>
                </div>
                <span className="col-span-2 text-xs font-bold text-[#047857] tabular-nums font-mono">
                  +$118.5K
                </span>
              </div>

              {/* Item 5 */}
              <div
                className="grid grid-cols-12 items-center gap-3 cursor-pointer hover:bg-slate-50 p-1 rounded-lg"
                onClick={() => handleOpenProject('PRJ-LOG-02')}
              >
                <span className="col-span-4 text-xs font-medium text-[#111827] truncate text-right">
                  Zero-Trust IAM Rollout
                </span>
                <div className="col-span-6 flex items-center">
                  <div className="w-1/2 pr-0.5" />
                  <div className="w-px h-5 bg-[#6B7280]" />
                  <div className="w-1/2 flex justify-start pl-0.5">
                    <div className="h-3.5 rounded-r-full bg-[#B45309]" style={{ width: '86%' }} />
                  </div>
                </div>
                <span className="col-span-2 text-xs font-bold text-[#B45309] tabular-nums font-mono">
                  +$215.0K
                </span>
              </div>
            </div>
          </article>

          {/* Budget Health Heatmap */}
          <article className="lg:col-span-5 bg-white/95 border border-[#E6E9F4] rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-[0_2px_6px_rgba(18,16,46,0.03),0_14px_36px_-10px_rgba(79,70,229,0.08)]">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-bold text-[#111827] tracking-tight">
                  Budget Health Heatmap
                </h2>
                <p className="text-xs text-[#4B5563] mt-0.5 font-medium">
                  Monthly RAG variance status by Section Head
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#4B5563] font-semibold">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#047857]" />
                <span>G</span>
                <span className="w-2.5 h-2.5 rounded-xs bg-[#B45309]" />
                <span>A</span>
                <span className="w-2.5 h-2.5 rounded-xs bg-[#BA1A1A]" />
                <span>R</span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {/* Header Month Labels */}
              <div className="grid grid-cols-12 gap-1 items-center text-[10px] text-[#4B5563] font-mono">
                <span className="col-span-3 font-semibold">Team</span>
                <span className="text-center">J</span>
                <span className="text-center">F</span>
                <span className="text-center">M</span>
                <span className="text-center">A</span>
                <span className="text-center">M</span>
                <span className="text-center">J</span>
                <span className="text-center">J</span>
                <span className="text-center">A</span>
                <span className="text-center">S</span>
              </div>

              {/* Row 1: Platform */}
              <div className="grid grid-cols-12 gap-1 items-center">
                <span className="col-span-3 text-xs font-semibold text-[#111827] truncate">
                  Platform
                </span>
                <span className="h-6 rounded bg-[#047857]/80" />
                <span className="h-6 rounded bg-[#047857]/80" />
                <span className="h-6 rounded bg-[#B45309]/85" />
                <span className="h-6 rounded bg-[#047857]/80" />
                <span className="h-6 rounded bg-[#B45309]/85" />
                <span className="h-6 rounded bg-[#B45309]/85" />
                <span className="h-6 rounded bg-[#BA1A1A]/85" />
                <span className="h-6 rounded bg-[#BA1A1A]/85" />
                <span className="h-6 rounded bg-[#BA1A1A]" />
              </div>

              {/* Row 2: Security */}
              <div className="grid grid-cols-12 gap-1 items-center">
                <span className="col-span-3 text-xs font-semibold text-[#111827] truncate">
                  Security
                </span>
                <span className="h-6 rounded bg-[#047857]/80" />
                <span className="h-6 rounded bg-[#047857]/80" />
                <span className="h-6 rounded bg-[#047857]/80" />
                <span className="h-6 rounded bg-[#047857]/80" />
                <span className="h-6 rounded bg-[#B45309]/85" />
                <span className="h-6 rounded bg-[#B45309]/85" />
                <span className="h-6 rounded bg-[#047857]/80" />
                <span className="h-6 rounded bg-[#B45309]/85" />
                <span className="h-6 rounded bg-[#B45309]/85" />
              </div>

              {/* Row 3: Data & AI */}
              <div className="grid grid-cols-12 gap-1 items-center">
                <span className="col-span-3 text-xs font-semibold text-[#111827] truncate">
                  Data &amp; AI
                </span>
                <span className="h-6 rounded bg-[#047857]/80" />
                <span className="h-6 rounded bg-[#047857]/80" />
                <span className="h-6 rounded bg-[#047857]/80" />
                <span className="h-6 rounded bg-[#047857]/80" />
                <span className="h-6 rounded bg-[#047857]/80" />
                <span className="h-6 rounded bg-[#B45309]/85" />
                <span className="h-6 rounded bg-[#047857]/80" />
                <span className="h-6 rounded bg-[#047857]/80" />
                <span className="h-6 rounded bg-[#047857]/80" />
              </div>
            </div>
          </article>
        </section>

        {/* ========================================================= */}
        {/* ROW 4: OVERSPENT & UNDERSPENT PROJECTS                    */}
        {/* ========================================================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          {/* Overspent Projects */}
          <article className="lg:col-span-6 bg-white/95 dark:bg-[#181b24] border border-[#E6E9F4] dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_2px_6px_rgba(18,16,46,0.03),0_14px_36px_-10px_rgba(79,70,229,0.08)]">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-base font-bold text-[#111827] dark:text-white tracking-tight">
                  Overspent Projects
                </h2>
                <p className="text-xs text-[#4B5563] dark:text-slate-400 mt-0.5 font-medium">
                  Projects exceeding their YTD planned budget
                </p>
              </div>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-mono font-bold shrink-0">
                -$424.6k Total
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              {[
                {
                  id: 'PRJ-104',
                  name: 'Core Cloud Migration',
                  owner: 'Marcus Chen',
                  plan: '$3.20M',
                  actual: '$3.38M',
                  variance: '-$184.2k',
                  pct: '+5.8% over',
                },
                {
                  id: 'PRJ-301',
                  name: 'LLM Inference Cluster',
                  owner: 'David Lindqvist',
                  plan: '$2.45M',
                  actual: '$2.59M',
                  variance: '-$142.0k',
                  pct: '+5.8% over',
                },
                {
                  id: 'PRJ-109',
                  name: 'K8s Multi-Region Mesh',
                  owner: 'Marcus Chen',
                  plan: '$1.85M',
                  actual: '$1.95M',
                  variance: '-$98.4k',
                  pct: '+5.3% over',
                },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleOpenProject(p.id)}
                  className="w-full text-left px-3.5 py-3 rounded-xl bg-rose-50/40 dark:bg-rose-950/15 hover:bg-rose-50/80 dark:hover:bg-rose-950/30 border border-rose-200/60 dark:border-rose-900/40 transition-all flex items-center justify-between gap-3 cursor-pointer group"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-rose-700 dark:group-hover:text-rose-300">
                      {p.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {p.owner} &middot; Plan <span className="font-mono">{p.plan}</span> &middot; Actual <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">{p.actual}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
                      {p.variance}
                    </div>
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 mt-0.5">
                      {p.pct}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </article>

          {/* Underspent Projects */}
          <article className="lg:col-span-6 bg-white/95 dark:bg-[#181b24] border border-[#E6E9F4] dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_2px_6px_rgba(18,16,46,0.03),0_14px_36px_-10px_rgba(79,70,229,0.08)]">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-base font-bold text-[#111827] dark:text-white tracking-tight">
                  Underspent Projects
                </h2>
                <p className="text-xs text-[#4B5563] dark:text-slate-400 mt-0.5 font-medium">
                  Projects below their YTD planned budget
                </p>
              </div>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-mono font-bold shrink-0">
                +$493.5k Total
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              {[
                {
                  id: 'PRJ-202',
                  name: 'Zero-Trust IAM Rollout',
                  owner: 'Priya Nair',
                  plan: '$2.10M',
                  actual: '$1.89M',
                  variance: '+$215.0k',
                  pct: '10.2% under',
                },
                {
                  id: 'PRJ-305',
                  name: 'Data Lakehouse Governance',
                  owner: 'David Lindqvist',
                  plan: '$1.95M',
                  actual: '$1.78M',
                  variance: '+$168.5k',
                  pct: '8.6% under',
                },
                {
                  id: 'PRJ-208',
                  name: 'SOC2 Automation Suite',
                  owner: 'Priya Nair',
                  plan: '$1.40M',
                  actual: '$1.29M',
                  variance: '+$110.0k',
                  pct: '7.9% under',
                },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleOpenProject(p.id)}
                  className="w-full text-left px-3.5 py-3 rounded-xl bg-emerald-50/40 dark:bg-emerald-950/15 hover:bg-emerald-50/80 dark:hover:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/40 transition-all flex items-center justify-between gap-3 cursor-pointer group"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-emerald-700 dark:group-hover:text-emerald-300">
                      {p.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {p.owner} &middot; Plan <span className="font-mono">{p.plan}</span> &middot; Actual <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">{p.actual}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {p.variance}
                    </div>
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 mt-0.5">
                      {p.pct}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </article>
        </section>
      </div>

      {/* 1-Click Project Slide-Over Drilldown Drawer */}
      <ProjectDrilldownDrawer
        isOpen={drilldownDrawerOpen}
        onClose={() => setDrilldownDrawerOpen(false)}
        project={drilldownProject}
        teamName={drilldownTeam?.teamName || ''}
        sectionHead={drilldownTeam?.sectionHead || ''}
        onOpenJustification={(rem) => {
          setSelectedRemark(rem);
          setEndorsementModalOpen(true);
        }}
        onRequestJustification={(proj) => {
          setSubmittingProject(proj);
          setSubmitJustificationModalOpen(true);
        }}
      />

      {/* Justification & Endorsement Modals */}
      <BudgetRemarksEndorsementModal
        isOpen={endorsementModalOpen}
        onClose={() => setEndorsementModalOpen(false)}
        remark={selectedRemark}
        onEndorse={(remarkId, approved, comments) => {
          setBudgetTeams((prev) =>
            prev.map((team) => ({
              ...team,
              projects: team.projects.map((proj) => {
                if (proj.justification && proj.justification.id === remarkId) {
                  return {
                    ...proj,
                    justification: {
                      ...proj.justification,
                      endorsementStatus: (approved ? 'Approved' : 'Rejected') as 'Approved' | 'Rejected',
                      endorsedBy: 'Claire Bennett',
                      endorserRole: 'VP Finance · Controller',
                      endorsedAt: new Date().toISOString(),
                      endorserComments: String(comments || ''),
                    },
                  };
                }
                return proj;
              }),
            }))
          );
        }}
      />

      <SubmitJustificationModal
        isOpen={submitJustificationModalOpen}
        onClose={() => setSubmitJustificationModalOpen(false)}
        project={submittingProject}
        onSubmit={(projectId, reason) => {
          setBudgetTeams((prev) =>
            prev.map((team) => ({
              ...team,
              projects: team.projects.map((proj) => {
                if (proj.id === projectId) {
                  return {
                    ...proj,
                    justification: {
                      id: `just-${Date.now()}`,
                      projectId: proj.id,
                      projectName: proj.projectName,
                      submittedBy: proj.projectManager,
                      submitterRole: 'Project Manager',
                      submittedAt: new Date().toISOString(),
                      reason,
                      varianceAmount: proj.variance,
                      variancePercentage: Math.abs(proj.utilizationRate - 100),
                      endorsementStatus: 'Pending Endorsement',
                    },
                  };
                }
                return proj;
              }),
            }))
          );
        }}
      />
    </PageContainer>
  );
};
