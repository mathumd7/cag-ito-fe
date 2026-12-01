import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Layers,
  TrendingUp,
  ArrowUpRight,
  ChevronDown,
  Check,
  Receipt,
  Building2,
  Filter,
  X,
} from 'lucide-react';
import { ProjectDrilldownDrawer } from '../../components/budget/ProjectDrilldownDrawer';
import { mockBudgetTeams } from '../../mocks/budgetData';
import { BudgetProject } from '../../types/budget.types';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const DEFAULT_FISCAL_YEAR = 'FY 2026';
  const DEFAULT_PERIOD = 'November FY26';
  const DEFAULT_TEAM = 'All Teams';

  const [fiscalYear, setFiscalYear] = useState(DEFAULT_FISCAL_YEAR);
  const [reportingPeriod, setReportingPeriod] = useState(DEFAULT_PERIOD);
  const [selectedTeam, setSelectedTeam] = useState(DEFAULT_TEAM);

  // Draft filter values applied when clicking "Filter"
  const [draftFiscalYear, setDraftFiscalYear] = useState(DEFAULT_FISCAL_YEAR);
  const [draftReportingPeriod, setDraftReportingPeriod] = useState(DEFAULT_PERIOD);
  const [draftSelectedTeam, setDraftSelectedTeam] = useState(DEFAULT_TEAM);

  const hasPendingFilterChanges =
    draftFiscalYear !== fiscalYear ||
    draftReportingPeriod !== reportingPeriod ||
    draftSelectedTeam !== selectedTeam;

  const isFiltered =
    fiscalYear !== DEFAULT_FISCAL_YEAR ||
    reportingPeriod !== DEFAULT_PERIOD ||
    selectedTeam !== DEFAULT_TEAM ||
    hasPendingFilterChanges;

  const handleApplyFilters = () => {
    setFiscalYear(draftFiscalYear);
    setReportingPeriod(draftReportingPeriod);
    setSelectedTeam(draftSelectedTeam);
    setOpenDropdown(null);
  };

  const handleCancelFilters = () => {
    setDraftFiscalYear(DEFAULT_FISCAL_YEAR);
    setDraftReportingPeriod(DEFAULT_PERIOD);
    setDraftSelectedTeam(DEFAULT_TEAM);
    setFiscalYear(DEFAULT_FISCAL_YEAR);
    setReportingPeriod(DEFAULT_PERIOD);
    setSelectedTeam(DEFAULT_TEAM);
    setOpenDropdown(null);
  };

  // Open dropdown state
  const [openDropdown, setOpenDropdown] = useState<'fy' | 'period' | 'team' | null>(null);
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

  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number>(5); // Jun peak overspend

  // Modals & Drawer State
  const [drilldownProject, setDrilldownProject] = useState<BudgetProject | null>(null);
  const [drilldownTeam, setDrilldownTeam] = useState<any>(null);
  const [drilldownDrawerOpen, setDrilldownDrawerOpen] = useState(false);

  // Teams & Projects Data
  const [budgetTeams] = useState(mockBudgetTeams);

  // Monthly trend data matching enhanced FinOps design
  const monthlyTrend = [
    { m: 'Jan', plan: 1.50, actual: 1.42, note: 'On Plan' },
    { m: 'Feb', plan: 1.58, actual: 1.51, note: 'On Plan' },
    { m: 'Mar', plan: 1.68, actual: 1.72, note: 'Slight Overrun' },
    { m: 'Apr', plan: 1.82, actual: 1.66, note: 'Under Plan' },
    { m: 'May', plan: 1.90, actual: 1.85, note: 'On Plan' },
    { m: 'Jun', plan: 2.00, actual: 2.18, note: 'Peak Overspend' },
    { m: 'Jul', plan: 1.95, actual: 1.86, note: 'On Plan' },
    { m: 'Aug', plan: 2.05, actual: 1.94, note: 'On Plan' },
    { m: 'Sep', plan: 2.10, actual: 1.92, note: 'Under Plan' },
    { m: 'Oct', plan: 2.12, actual: 2.08, note: 'On Plan' },
    { m: 'Nov', plan: 2.15, actual: 1.88, note: 'Under Plan' },
  ];

  // Teams breakdown data
  const teamsData = [
    {
      id: 'team-infra',
      name: 'Platform & Cloud',
      spend: '$8.75M',
      allocated: '$9.20M',
      share: '43.8%',
      progress: 95.1,
      statusLabel: '95.1% Used',
      isWarning: true,
      dotColor: 'bg-[#4F46E5]',
      barColor: 'bg-[#4F46E5]',
    },
    {
      id: 'team-dx',
      name: 'Data & AI Ops',
      spend: '$5.90M',
      allocated: '$6.40M',
      share: '29.6%',
      progress: 92.2,
      statusLabel: '92.2% On-Plan',
      isWarning: false,
      dotColor: 'bg-[#2563EB]',
      barColor: 'bg-[#2563EB]',
    },
    {
      id: 'team-ops',
      name: 'Enterprise Security',
      spend: '$5.31M',
      allocated: '$5.80M',
      share: '26.6%',
      progress: 91.6,
      statusLabel: '91.6% On-Plan',
      isWarning: false,
      dotColor: 'bg-[#0D9488]',
      barColor: 'bg-[#0D9488]',
    },
  ];

  const handleOpenTeam = (teamId: string) => {
    const match = budgetTeams.find((t) => t.id === teamId);
    if (match) {
      setDrilldownTeam(match);
      if (match.projects.length > 0) {
        setDrilldownProject(match.projects[0]);
      }
      setDrilldownDrawerOpen(true);
    }
  };

  const activeMonthData = monthlyTrend[selectedMonthIdx];
  const activeDiff = +(activeMonthData.plan - activeMonthData.actual).toFixed(2);
  const activeIsOver = activeDiff < 0;
  const activeDiffK = Math.round(Math.abs(activeDiff) * 1000);

  const fyOptions = ['FY 2026', 'FY 2025', 'FY 2024'];
  const periodOptions = [
    'November FY26',
    'October FY26',
    'September FY26',
    'Q3 FY26',
    'YTD (Jan–Nov)',
    'Full Year Plan',
  ];
  const teamOptions = [
    'All Teams',
    'Platform & Cloud',
    'Data & AI Ops',
    'Enterprise Security',
  ];

  return (
    <div className="w-full bg-white dark:bg-[#0f1117] min-h-[calc(100vh-4rem)] p-3 sm:p-4 lg:p-5 transition-colors duration-200">
      <div className="w-full flex flex-col gap-4">

        {/* ========================================================= */}
        {/* TOP FILTER BAR: FISCAL YEAR | PERIOD | TEAM | ACTIONS     */}
        {/* ========================================================= */}
        <div ref={filterBarRef} className="flex flex-wrap items-center gap-3">
          {/* Fiscal Year Filter */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'fy' ? null : 'fy')}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-50/90 to-white dark:from-purple-950/40 dark:to-[#181b24] border border-purple-200/80 dark:border-purple-800/60 shadow-2xs hover:border-purple-400 dark:hover:border-purple-600 transition-colors cursor-pointer text-xs"
            >
              <Calendar className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span className="font-medium text-slate-500 dark:text-slate-400">Fiscal Year</span>
              <span className="font-bold text-purple-900 dark:text-purple-200">{draftFiscalYear}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-purple-500 transition-transform ${openDropdown === 'fy' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'fy' && (
              <div className="absolute left-0 mt-1.5 w-44 rounded-xl bg-white dark:bg-[#181b24] border border-slate-200 dark:border-slate-700 shadow-lg py-1 z-30 animate-in fade-in slide-in-from-top-1 duration-150">
                {fyOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setDraftFiscalYear(opt);
                      setOpenDropdown(null);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between transition-colors ${draftFiscalYear === opt
                      ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-bold'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                      }`}
                  >
                    <span>{opt}</span>
                    {draftFiscalYear === opt && <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Period Filter */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'period' ? null : 'period')}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-50/90 to-white dark:from-cyan-950/40 dark:to-[#181b24] border border-cyan-200/80 dark:border-cyan-800/60 shadow-2xs hover:border-cyan-400 dark:hover:border-cyan-600 transition-colors cursor-pointer text-xs"
            >
              <span className="w-2 h-2 rounded-full bg-cyan-500" />
              <span className="font-medium text-slate-500 dark:text-slate-400">Period</span>
              <span className="font-bold text-cyan-900 dark:text-cyan-200">{draftReportingPeriod}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-cyan-600 transition-transform ${openDropdown === 'period' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'period' && (
              <div className="absolute left-0 mt-1.5 w-48 rounded-xl bg-white dark:bg-[#181b24] border border-slate-200 dark:border-slate-700 shadow-lg py-1 z-30 animate-in fade-in slide-in-from-top-1 duration-150">
                {periodOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setDraftReportingPeriod(opt);
                      setOpenDropdown(null);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between transition-colors ${draftReportingPeriod === opt
                      ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-bold'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                      }`}
                  >
                    <span>{opt}</span>
                    {draftReportingPeriod === opt && <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Team Filter */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'team' ? null : 'team')}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-50/90 to-white dark:from-emerald-950/40 dark:to-[#181b24] border border-emerald-200/80 dark:border-emerald-800/60 shadow-2xs hover:border-emerald-400 dark:hover:border-emerald-600 transition-colors cursor-pointer text-xs"
            >
              <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="font-medium text-slate-500 dark:text-slate-400">Team</span>
              <span className="font-bold text-emerald-900 dark:text-emerald-200">{draftSelectedTeam}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-emerald-600 transition-transform ${openDropdown === 'team' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'team' && (
              <div className="absolute left-0 mt-1.5 w-52 rounded-xl bg-white dark:bg-[#181b24] border border-slate-200 dark:border-slate-700 shadow-lg py-1 z-30 animate-in fade-in slide-in-from-top-1 duration-150">
                {teamOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setDraftSelectedTeam(opt);
                      setOpenDropdown(null);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between transition-colors ${draftSelectedTeam === opt
                      ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-bold'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                      }`}
                  >
                    <span>{opt}</span>
                    {draftSelectedTeam === opt && <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Filter & Cancel Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleApplyFilters}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Filter</span>
              {hasPendingFilterChanges && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              )}
            </button>

            <button
              type="button"
              onClick={handleCancelFilters}
              disabled={!isFiltered}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#181b24] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-600 text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* ROW 1: FULL-WIDTH FINANCIAL OVERVIEW WITH ALLOCATION PILL */}
        {/* ========================================================= */}
        <section className="w-full">
          <article className="w-full bg-white/95 dark:bg-[#181b24] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col gap-4 shadow-xs transition-colors">
            {/* Header + Integrated Compact Allocation Pill */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 flex-1 min-w-0">
                <div className="shrink-0">
                  <h1 className="text-xl font-extrabold text-[#111827] dark:text-white tracking-tight">
                    Financial Overview
                  </h1>
                  <p className="text-xs text-[#4B5563] dark:text-slate-400 mt-0.5">
                    YTD Plan, Actual, Variance &amp; Utilisation
                  </p>
                </div>

                {/* Compact Total Budget Allocated Pill */}
                <div className="flex items-center gap-3.5 px-4 py-2 rounded-2xl bg-gradient-to-r from-purple-50 via-indigo-50 to-cyan-50 dark:from-purple-950/40 dark:via-indigo-950/30 dark:to-slate-900 border border-purple-200/70 dark:border-purple-800/40 shadow-xs">
                  {/* Mini Donut Indicator */}
                  <div className="relative w-8 h-8 shrink-0 flex items-center justify-center">
                    <svg viewBox="0 0 36 36" className="w-8 h-8 -rotate-90">
                      <circle cx="18" cy="18" r="14" fill="none" stroke="#E2E8F0" strokeWidth="4" className="dark:stroke-slate-800" />
                      <circle
                        cx="18"
                        cy="18"
                        r="14"
                        fill="none"
                        stroke="#7C3AED"
                        strokeWidth="4"
                        strokeDasharray="35 88"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="14"
                        fill="none"
                        stroke="#06B6D4"
                        strokeWidth="4"
                        strokeDasharray="26 88"
                        strokeDashoffset="-35"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="14"
                        fill="none"
                        stroke="#059669"
                        strokeWidth="4"
                        strokeDasharray="26 88"
                        strokeDashoffset="-61"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  {/* Clean Big Text Display */}
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs uppercase font-bold text-purple-700 dark:text-purple-300 tracking-wider">
                      TOTAL ALLOCATED BUDGET:
                    </span>
                    <span className="text-xl font-black text-[#111827] dark:text-white font-mono tracking-tight">
                      $24.0M
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 4-KPI Cards Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* KPI 1: YTD Plan */}
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-purple-500/10 to-transparent dark:from-purple-950/25 border border-purple-500/25 p-4 flex flex-col justify-between gap-2 shadow-2xs hover:-translate-y-0.5 transition-transform">
                <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-purple-600 to-indigo-500" />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">YTD Plan</span>
                  <span className="w-7 h-7 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                    <Layers className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="font-extrabold text-2xl text-slate-900 dark:text-white font-mono">
                  $20,750,000
                </p>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span title="Planned spending from the beginning of the financial year through the selected date">of $24.0M Alloc.</span>
                  <span className="font-bold text-purple-600 dark:text-purple-400">86.5%</span>
                </div>
              </div>

              {/* KPI 2: YTD Actual */}
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-cyan-500/10 to-transparent dark:from-cyan-950/25 border border-cyan-500/25 p-4 flex flex-col justify-between gap-2 shadow-2xs hover:-translate-y-0.5 transition-transform">
                <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-600" />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">YTD Actual</span>
                  <span className="w-7 h-7 rounded-full bg-cyan-100 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
                    <TrendingUp className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="font-extrabold text-2xl text-slate-900 dark:text-white font-mono">
                  $19,950,000
                </p>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span title="Actual posted spending during the same period">January – November FY26</span>
                  <span className="font-bold text-cyan-600 dark:text-cyan-400">96.1%</span>
                </div>
              </div>

              {/* KPI 3: YTD Variance */}
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-emerald-500/10 to-transparent dark:from-emerald-950/25 border border-emerald-500/25 p-4 flex flex-col justify-between gap-2 shadow-2xs hover:-translate-y-0.5 transition-transform">
                <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-600" />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">YTD Variance</span>
                  <span className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="font-extrabold text-2xl text-emerald-600 dark:text-emerald-400 font-mono">
                  +$800,000
                </p>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>YTD Plan − YTD Actual</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">+3.9%</span>
                </div>
              </div>

              {/* KPI 4: YTD Utilisation */}
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-amber-500/10 to-transparent dark:from-amber-950/25 border border-amber-500/25 p-4 flex items-center justify-between gap-2 shadow-2xs hover:-translate-y-0.5 transition-transform">
                <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
                <div className="flex flex-col justify-between gap-1 min-w-0">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">YTD Utilisation</span>
                  <p className="font-extrabold text-2xl text-slate-900 dark:text-white font-mono">
                    96.1%
                  </p>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    YTD Actual ÷ YTD Plan
                  </span>
                </div>
                <svg className="w-14 h-14 -rotate-90 shrink-0" viewBox="0 0 60 60">
                  <circle cx="30" cy="30" r="24" fill="none" stroke="#E2E8F0" strokeWidth="6" className="dark:stroke-slate-800" />
                  <circle
                    cx="30"
                    cy="30"
                    r="24"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray="150.8"
                    strokeDashoffset="5.9"
                  />
                </svg>
              </div>
            </div>
          </article>
        </section>

        {/* ========================================================= */}
        {/* ROW 1.5: MONTHLY FINANCIAL OVERVIEW CARD                  */}
        {/* ========================================================= */}
        <section className="w-full">
          <article className="w-full bg-white/95 dark:bg-[#181b24] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col gap-4 shadow-xs transition-colors">
            {/* Header + Month Badge + Cutoff */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-lg font-extrabold text-[#111827] dark:text-white tracking-tight">
                    Monthly Financial Overview
                  </h2>
                  <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold bg-purple-100 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 border border-purple-200/70 dark:border-purple-800/40">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-600 dark:bg-purple-400" />
                    November FY26
                  </span>
                </div>
                <p className="text-xs text-[#4B5563] dark:text-slate-400 mt-1">
                  Track planned and actual spending for the selected month.
                </p>
              </div>

              <div className="font-mono text-[11px] font-medium px-3.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 self-start sm:self-auto shadow-2xs">
                Data as of: November 24, 2026
              </div>
            </div>

            {/* 4-KPI Monthly Cards Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Card 1: MTD Plan */}
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-purple-500/10 to-transparent dark:from-purple-950/25 border border-purple-500/25 p-4 flex flex-col justify-between gap-2 shadow-2xs hover:-translate-y-0.5 transition-transform">
                <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-purple-600 to-indigo-500" />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">MTD Plan</span>
                  <span className="w-7 h-7 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                    <Calendar className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="font-extrabold text-2xl text-slate-900 dark:text-white font-mono">
                  $2,100,000
                </p>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>November FY26 Plan</span>
                </div>
              </div>

              {/* Card 2: MTD Actual */}
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-cyan-500/10 to-transparent dark:from-cyan-950/25 border border-cyan-500/25 p-4 flex flex-col justify-between gap-2 shadow-2xs hover:-translate-y-0.5 transition-transform">
                <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-600" />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">MTD Actual</span>
                  <span className="w-7 h-7 rounded-full bg-cyan-100 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
                    <TrendingUp className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="font-extrabold text-2xl text-slate-900 dark:text-white font-mono">
                  $1,820,000
                </p>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>November FY26</span>
                </div>
              </div>

              {/* Card 3: MTD Variance */}
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-emerald-500/10 to-transparent dark:from-emerald-950/25 border border-emerald-500/25 p-4 flex flex-col justify-between gap-2 shadow-2xs hover:-translate-y-0.5 transition-transform">
                <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-600" />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">MTD Variance</span>
                  <span className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="font-extrabold text-2xl text-emerald-600 dark:text-emerald-400 font-mono">
                  +$280,000
                </p>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>MTD Plan − MTD Actual</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">+13.3%</span>
                </div>
              </div>

              {/* Card 4: MTD Utilisation */}
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-amber-500/10 to-transparent dark:from-amber-950/25 border border-amber-500/25 p-4 flex items-center justify-between gap-2 shadow-2xs hover:-translate-y-0.5 transition-transform">
                <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
                <div className="flex flex-col justify-between gap-1 min-w-0">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">MTD Utilisation</span>
                  <p className="font-extrabold text-2xl text-slate-900 dark:text-white font-mono">
                    86.7%
                  </p>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    MTD Actual ÷ MTD Plan
                  </span>
                </div>
                <svg className="w-14 h-14 -rotate-90 shrink-0" viewBox="0 0 60 60">
                  <circle cx="30" cy="30" r="24" fill="none" stroke="#E2E8F0" strokeWidth="6" className="dark:stroke-slate-800" />
                  <circle
                    cx="30"
                    cy="30"
                    r="24"
                    fill="none"
                    stroke="#F97316"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray="150.8"
                    strokeDashoffset="20.0"
                  />
                </svg>
              </div>
            </div>
          </article>
        </section>

        {/* ========================================================= */}
        {/* ROW 2: PLAN VS ACTUAL TREND (8 cols) + SPEND BY TEAM (4)  */}
        {/* ========================================================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* 1. Plan vs Actual Spending Trend */}
          <article className="lg:col-span-8 rounded-2xl bg-white/95 dark:bg-[#181b24] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-5 transition-colors">
            {/* Header & Legend */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#111827] dark:text-white tracking-tight">
                  Plan vs Actual Spending Trend
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Monthly comparison (Jan – Nov · $M) · Click any month to inspect
                </p>
              </div>
              <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-violet-100 dark:bg-indigo-950/70 border border-indigo-600 inline-block" />
                  Planned
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 inline-block" />
                  Actual
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-rose-600 inline-block" />
                  Over Plan
                </span>
              </div>
            </div>

            {/* Selected Month Detail Strip */}
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${activeIsOver ? 'bg-rose-600' : 'bg-emerald-600'
                    }`}
                />
                <span className="text-[13px] font-semibold text-slate-900 dark:text-white">
                  {activeMonthData.m} FY26 ({activeMonthData.note})
                </span>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  Plan:{' '}
                  <strong className="font-mono text-slate-900 dark:text-white tabular-nums">
                    ${activeMonthData.plan.toFixed(2)}M
                  </strong>
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  Actual:{' '}
                  <strong className="font-mono text-slate-900 dark:text-white tabular-nums">
                    ${activeMonthData.actual.toFixed(2)}M
                  </strong>
                </span>
                <span
                  className={`font-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full tabular-nums ${activeIsOver
                    ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                    }`}
                >
                  {activeIsOver ? `-$${activeDiffK}K Over` : `+$${activeDiffK}K Saved`}
                </span>
              </div>
            </div>

            {/* Wider Grouped Bars with Y-Axis & Direct Variance Callouts */}
            <div className="relative pt-4">
              <div className="grid grid-cols-12 gap-2 items-end h-[210px] border-b border-slate-200 dark:border-slate-800 pb-2">
                {/* Y-Axis Labels */}
                <div className="col-span-1 h-full flex flex-col justify-between text-right pr-2 pb-1 text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>$2.5M</span>
                  <span>$1.7M</span>
                  <span>$0.8M</span>
                  <span>$0</span>
                </div>

                {/* 11 Monthly Grouped Bars */}
                <div className="col-span-11 relative h-full">
                  {/* Subtle horizontal gridlines */}
                  <div className="absolute inset-x-0 top-0 bottom-0 flex flex-col justify-between pointer-events-none">
                    <div className="border-t border-dashed border-slate-200/80 dark:border-slate-800/80 w-full" />
                    <div className="border-t border-dashed border-slate-200/80 dark:border-slate-800/80 w-full" />
                    <div className="border-t border-dashed border-slate-200/80 dark:border-slate-800/80 w-full" />
                    <div className="w-full" />
                  </div>

                  <div className="relative z-10 grid grid-cols-11 gap-1.5 sm:gap-2 h-full items-end">
                    {monthlyTrend.map((d, idx) => {
                      const maxVal = 2.5;
                      const planPct = Math.round((d.plan / maxVal) * 100);
                      const actPct = Math.round((d.actual / maxVal) * 100);
                      const isOver = d.actual > d.plan;
                      const isSelected = selectedMonthIdx === idx;
                      const deltaK = Math.round((d.actual - d.plan) * 1000);

                      return (
                        <button
                          key={d.m}
                          type="button"
                          onClick={() => setSelectedMonthIdx(idx)}
                          className={`h-full flex flex-col justify-end items-center rounded-lg px-1 pt-2 transition-colors cursor-pointer ${isSelected
                            ? 'bg-violet-50/80 dark:bg-violet-950/35 ring-1 ring-violet-500/45'
                            : 'hover:bg-slate-100/70 dark:hover:bg-slate-800/40'
                            }`}
                        >
                          {isOver && (
                            <span className="font-mono text-[10px] font-semibold text-rose-600 dark:text-rose-400 tabular-nums mb-1 leading-none">
                              +${deltaK}K
                            </span>
                          )}
                          <div className="w-full flex items-end justify-center gap-1 flex-1">
                            <div
                              className="w-2.5 rounded-t bg-violet-100 dark:bg-indigo-950/70 border-t-2 border-indigo-600 transition-all duration-300"
                              style={{ height: `${planPct}%` }}
                            />
                            <div
                              className={`w-2.5 rounded-t transition-all duration-300 ${isOver ? 'bg-rose-600' : 'bg-emerald-600'
                                }`}
                              style={{ height: `${actPct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Month Labels */}
              <div className="grid grid-cols-12 gap-2 pt-2">
                <div className="col-span-1" />
                <div className="col-span-11 grid grid-cols-11 gap-1.5 sm:gap-2 text-center">
                  {monthlyTrend.map((d, idx) => {
                    const isOver = d.actual > d.plan;
                    const isSelected = selectedMonthIdx === idx;
                    return (
                      <button
                        key={d.m}
                        type="button"
                        onClick={() => setSelectedMonthIdx(idx)}
                        className={`text-[11px] font-semibold cursor-pointer transition-colors ${isSelected
                          ? 'text-violet-700 dark:text-violet-300'
                          : isOver
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-500 dark:text-slate-400'
                          }`}
                      >
                        {d.m}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </article>

          {/* 2. Spend by Team (Stretched Equal Height) */}
          <article className="lg:col-span-4 rounded-2xl bg-white/95 dark:bg-[#181b24] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-5 transition-colors">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#111827] dark:text-white tracking-tight">
                  Spend by Team
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Actual vs. allocated budget
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-violet-100 dark:bg-violet-950/60 text-violet-800 dark:text-violet-300 text-[11px] font-semibold">
                All 3
              </span>
            </div>

            {/* Team Utilization Rows */}
            <div className="flex flex-col gap-5 my-auto">
              {teamsData.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleOpenTeam(t.id)}
                  className="text-left group flex flex-col gap-2 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${t.dotColor}`} />
                      <span className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 group-hover:text-violet-700 dark:group-hover:text-violet-300 truncate transition-colors">
                        {t.name}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-900 dark:text-slate-100 tabular-nums shrink-0">
                      {t.spend}{' '}
                      <span className="text-slate-500 dark:text-slate-400">/ {t.allocated}</span>
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${t.barColor}`}
                      style={{ width: `${t.progress}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-slate-500 dark:text-slate-400">
                      {t.share} of total spend
                    </span>
                    <span
                      className={`tabular-nums ${t.isWarning
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                    >
                      {t.statusLabel}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Bottom Summary Anchor */}
            <div className="pt-3.5 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Total Team Spend
              </span>
              <span className="text-[15px] font-semibold text-slate-900 dark:text-white tabular-nums">
                $19.96M{' '}
                <span className="text-slate-500 dark:text-slate-400 font-normal">/ $21.40M</span>
              </span>
            </div>
          </article>
        </section>

        {/* ========================================================= */}
        {/* ROW 3: INVOICE & PAYMENT PIPELINE + TOP VENDORS BY SPEND  */}
        {/* ========================================================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* 3. Invoice & Payment Pipeline */}
          <article className="lg:col-span-6 rounded-2xl bg-white/95 dark:bg-[#181b24] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-5 transition-colors">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 flex items-center justify-center shrink-0">
                  <Receipt className="w-[19px] h-[19px]" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-[#111827] dark:text-white tracking-tight">
                    Invoice &amp; Payment Pipeline
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    152 Total Invoices · $19.95M Billed YTD
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/invoices')}
                className="text-xs font-semibold text-violet-700 dark:text-violet-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer shrink-0"
              >
                View All →
              </button>
            </div>

            {/* Thicker Segmented Pipeline Bar with Clear Share Labels */}
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/55 border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-900 dark:text-white">
                  Settlement Mix
                </span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  89.2% Settled · 10.8% Open Liability
                </span>
              </div>
              <div className="w-full h-4 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden flex gap-0.5 p-0.5">
                <div
                  className="h-full bg-emerald-600 rounded-l-full"
                  style={{ width: '89.2%' }}
                  title="Paid / Settled: 89.2%"
                />
                <div
                  className="h-full bg-amber-600"
                  style={{ width: '7.1%' }}
                  title="Pending Payment: 7.1%"
                />
                <div
                  className="h-full bg-rose-600 rounded-r-full"
                  style={{ width: '3.7%' }}
                  title="Overdue / Flagged: 3.7%"
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-semibold tabular-nums">
                <span className="text-emerald-700 dark:text-emerald-400">89.2% Paid</span>
                <span className="text-amber-700 dark:text-amber-400">7.1% Pending</span>
                <span className="text-rose-700 dark:text-rose-400">3.7% Overdue</span>
              </div>
            </div>

            {/* 3 Equal-Height Status Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
              <button
                type="button"
                onClick={() => navigate('/invoices')}
                className="text-left rounded-xl bg-emerald-50/75 dark:bg-emerald-950/25 border border-emerald-600/25 hover:border-emerald-500/50 p-4 flex flex-col justify-between gap-2 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-700 dark:bg-emerald-400" />
                  <span className="text-[11px] font-semibold text-emerald-900 dark:text-emerald-300">
                    Paid / Settled
                  </span>
                </div>
                <div>
                  <span className="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums block">
                    $17.80M
                  </span>
                  <span className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    142 invoices
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate('/invoices')}
                className="text-left rounded-xl bg-amber-50/75 dark:bg-amber-950/25 border border-amber-600/25 hover:border-amber-500/50 p-4 flex flex-col justify-between gap-2 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-700 dark:bg-amber-400" />
                  <span className="text-[11px] font-semibold text-amber-900 dark:text-amber-300">
                    Pending Payment
                  </span>
                </div>
                <div>
                  <span className="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums block">
                    $1.42M
                  </span>
                  <span className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    7 invoices · Due 14d
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate('/invoices')}
                className="text-left rounded-xl bg-rose-50/80 dark:bg-rose-950/25 border border-rose-600/30 hover:border-rose-500/60 p-4 flex flex-col justify-between gap-2 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-700 dark:bg-rose-400" />
                    <span className="text-[11px] font-semibold text-rose-900 dark:text-rose-300">
                      Overdue
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-rose-700 text-white">
                    Action
                  </span>
                </div>
                <div>
                  <span className="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums block">
                    $730K
                  </span>
                  <span className="text-xs text-rose-800 dark:text-rose-300 tabular-nums">
                    3 invoices · 9d avg
                  </span>
                </div>
              </button>
            </div>
          </article>

          {/* 4. Top Vendors by Spend (Unified Treemap Anatomy) */}
          <article className="lg:col-span-6 rounded-2xl bg-white/95 dark:bg-[#181b24] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-5 transition-colors">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 flex items-center justify-center shrink-0">
                  <Building2 className="w-[19px] h-[19px]" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-[#111827] dark:text-white tracking-tight">
                    Top Vendors by Spend
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Highest-billed suppliers · YTD FY26
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-teal-100 dark:bg-teal-950/60 text-teal-900 dark:text-teal-300 text-[11px] font-semibold tabular-nums shrink-0">
                Top 5 = 76% of Spend
              </span>
            </div>

            {/* Unified 5-Vendor Treemap Grid */}
            <div className="grid grid-cols-12 gap-3 flex-1 min-h-[236px]">
              {/* #1 AWS (5 cols, full height) */}
              <div className="col-span-12 sm:col-span-5 rounded-xl bg-violet-100/55 dark:bg-violet-950/30 border border-violet-500/30 border-t-4 border-t-violet-600 p-4 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-950/80 text-violet-900 dark:text-violet-300 tabular-nums">
                    #1 · 32%
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    34 inv
                  </span>
                </div>

                {/* Mini Trend Sparkline Filling Center Void Meaningfully */}
                <div className="my-auto py-1">
                  <svg viewBox="0 0 160 44" className="w-full h-11 overflow-visible" aria-hidden="true">
                    <defs>
                      <linearGradient id="awsGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M2 34 L30 28 L58 31 L86 20 L114 16 L142 10 L158 6 L158 42 L2 42 Z"
                      fill="url(#awsGrad)"
                    />
                    <path
                      d="M2 34 L30 28 L58 31 L86 20 L114 16 L142 10 L158 6"
                      fill="none"
                      stroke="#7C3AED"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="158" cy="6" r="3" fill="#7C3AED" />
                  </svg>
                  <span className="text-[11px] font-semibold text-violet-700 dark:text-violet-300 tabular-nums">
                    +6.4% MoM run-rate
                  </span>
                </div>

                <div>
                  <span className="text-[15px] font-semibold text-slate-900 dark:text-white block">
                    Amazon Web Services
                  </span>
                  <span className="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums block mt-0.5">
                    $6.42M
                  </span>
                </div>
              </div>

              {/* Right 7 cols: #2 on top, #3/#4/#5 on bottom */}
              <div className="col-span-12 sm:col-span-7 grid grid-cols-3 gap-3">
                {/* #2 CoreWeave (full 3 cols top) */}
                <div className="col-span-3 rounded-xl bg-teal-50/75 dark:bg-cyan-950/25 border border-cyan-500/35 border-t-4 border-t-cyan-500 p-4 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-teal-100 dark:bg-cyan-950/80 text-teal-900 dark:text-cyan-300 tabular-nums">
                        #2 · 19%
                      </span>
                      <span className="text-[11px] font-semibold text-teal-700 dark:text-cyan-300 tabular-nums">
                        +11.2% MoM
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      22 inv
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 pt-1 min-w-0">
                    <span className="text-[15px] font-semibold text-slate-900 dark:text-white truncate">
                      CoreWeave Dedicated Inc.
                    </span>
                    <span className="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums shrink-0">
                      $3.85M
                    </span>
                  </div>
                </div>

                {/* #3 Snowflake */}
                <div className="col-span-1 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-500/30 border-t-4 border-t-emerald-600 px-2.5 py-3 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-semibold text-emerald-900 dark:text-emerald-300 tabular-nums whitespace-nowrap">
                      #3 · 12%
                    </span>
                    <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      18 inv
                    </span>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-900 dark:text-slate-100 block truncate">
                      Snowflake
                    </span>
                    <span className="text-[15px] font-bold text-slate-900 dark:text-white tabular-nums block mt-0.5">
                      $2.48M
                    </span>
                  </div>
                </div>

                {/* #4 Okta */}
                <div className="col-span-1 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-500/35 border-t-4 border-t-amber-600 px-2.5 py-3 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-semibold text-amber-900 dark:text-amber-300 tabular-nums whitespace-nowrap">
                      #4 · 7%
                    </span>
                    <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      12 inv
                    </span>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-900 dark:text-slate-100 block truncate">
                      Okta
                    </span>
                    <span className="text-[15px] font-bold text-slate-900 dark:text-white tabular-nums block mt-0.5">
                      $1.36M
                    </span>
                  </div>
                </div>

                {/* #5 Datadog */}
                <div className="col-span-1 rounded-xl bg-rose-50/70 dark:bg-rose-950/25 border border-rose-500/35 border-t-4 border-t-rose-600 px-2.5 py-3 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-semibold text-rose-900 dark:text-rose-300 tabular-nums whitespace-nowrap">
                      #5 · 6%
                    </span>
                    <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      9 inv
                    </span>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-900 dark:text-slate-100 block truncate">
                      Datadog
                    </span>
                    <span className="text-[15px] font-bold text-slate-900 dark:text-white tabular-nums block mt-0.5">
                      $1.14M
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </section>

      </div>

      {/* Drilldown Drawer Modal */}
      <ProjectDrilldownDrawer
        isOpen={drilldownDrawerOpen}
        onClose={() => setDrilldownDrawerOpen(false)}
        project={drilldownProject}
        teamName={drilldownTeam?.name || 'Platform & Cloud'}
        sectionHead={drilldownTeam?.sectionHead || 'Marcus Chen'}
        onOpenJustification={() => { }}
        onRequestJustification={() => { }}
      />
    </div>
  );
};

export default DashboardPage;
