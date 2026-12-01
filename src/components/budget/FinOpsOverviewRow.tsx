import React from 'react';
import { Card } from '../common/Card';
import { BudgetOverviewKPIs, BudgetTeam } from '../../types/budget.types';
import { formatCurrency } from '../../utils/formatters';
import {
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Layers,
} from 'lucide-react';

interface FinOpsOverviewRowProps {
  kpis: BudgetOverviewKPIs;
  teams: BudgetTeam[];
  onSelectTeam?: (teamId: string) => void;
}

export const FinOpsOverviewRow: React.FC<FinOpsOverviewRowProps> = ({
  kpis,
  teams,
  onSelectTeam,
}) => {
  const isNetOverSpend = kpis.variance < 0;

  // Donut circumference & segment calculations
  // r = 70, circumference = 2 * Math.PI * 70 = 439.82
  const circ = 439.82;
  const team1Pct = teams[0] ? teams[0].allocatedBudget / kpis.totalAllocated : 0.4;
  const team2Pct = teams[1] ? teams[1].allocatedBudget / kpis.totalAllocated : 0.35;
  const team3Pct = teams[2] ? teams[2].allocatedBudget / kpis.totalAllocated : 0.25;

  const seg1Dash = `${team1Pct * circ} ${circ}`;
  const seg2Dash = `${team2Pct * circ} ${circ}`;
  const seg3Dash = `${team3Pct * circ} ${circ}`;

  const seg2Offset = -(team1Pct * circ);
  const seg3Offset = -((team1Pct + team2Pct) * circ);

  return (
    <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 mb-6 items-stretch">
      {/* ========================================================= */}
      {/* A. 4-COL BUDGET ALLOCATION 3D DONUT PANEL                 */}
      {/* ========================================================= */}
      <Card className="xl:col-span-4 p-5 flex flex-col justify-between shadow-sm border border-slate-200/90 bg-white rounded-2xl">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-violet-600" />
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                Budget Allocation
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {teams.length} Section Head Divisions
            </p>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-violet-50 text-violet-700 border border-violet-200 font-mono">
            FY26 Live
          </span>
        </div>

        {/* Donut Chart & Legend Callouts */}
        <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-3 my-auto py-2">
          {/* SVG Donut */}
          <div className="sm:col-span-6 flex items-center justify-center">
            <svg viewBox="0 0 200 200" className="w-40 h-40 filter drop-shadow-md">
              <defs>
                <linearGradient id="segViolet" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#8B5CF6" />
                  <stop offset="100%" stopColor="#4F46E5" />
                </linearGradient>
                <linearGradient id="segCyan" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#22D3EE" />
                  <stop offset="100%" stopColor="#06B6D4" />
                </linearGradient>
                <linearGradient id="segEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#34D399" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>
              {/* Soft ambient ring */}
              <circle
                cx="100"
                cy="100"
                r="70"
                fill="none"
                stroke="#F1F5F9"
                strokeWidth="26"
              />
              <g transform="rotate(-90 100 100)">
                {/* Segment 1: Infra */}
                <circle
                  cx="100"
                  cy="100"
                  r="70"
                  fill="none"
                  stroke="url(#segViolet)"
                  strokeWidth="26"
                  strokeLinecap="round"
                  strokeDasharray={seg1Dash}
                  className="transition-opacity hover:opacity-85 cursor-pointer"
                />
                {/* Segment 2: Logistics */}
                <circle
                  cx="100"
                  cy="100"
                  r="70"
                  fill="none"
                  stroke="url(#segCyan)"
                  strokeWidth="26"
                  strokeLinecap="round"
                  strokeDasharray={seg2Dash}
                  strokeDashoffset={seg2Offset}
                  className="transition-opacity hover:opacity-85 cursor-pointer"
                />
                {/* Segment 3: Digital AI */}
                <circle
                  cx="100"
                  cy="100"
                  r="70"
                  fill="none"
                  stroke="url(#segEmerald)"
                  strokeWidth="26"
                  strokeLinecap="round"
                  strokeDasharray={seg3Dash}
                  strokeDashoffset={seg3Offset}
                  className="transition-opacity hover:opacity-85 cursor-pointer"
                />
              </g>
              {/* Center badge */}
              <circle cx="100" cy="100" r="42" fill="#FFFFFF" />
              <text
                x="100"
                y="96"
                textAnchor="middle"
                className="font-bold text-xs fill-slate-900 font-mono"
              >
                ${(kpis.totalAllocated / 1000000).toFixed(1)}M
              </text>
              <text
                x="100"
                y="112"
                textAnchor="middle"
                className="text-[10px] font-semibold fill-slate-400 uppercase tracking-wider"
              >
                Allocated
              </text>
            </svg>
          </div>

          {/* Interactive Legend List */}
          <div className="sm:col-span-6 flex flex-col gap-2.5">
            {teams.map((t, idx) => {
              const colorClass =
                idx === 0
                  ? 'bg-violet-600'
                  : idx === 1
                  ? 'bg-cyan-500'
                  : 'bg-emerald-500';
              const pct = ((t.allocatedBudget / kpis.totalAllocated) * 100).toFixed(0);

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTeam?.(t.id)}
                  className="text-left group p-1.5 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${colorClass} shrink-0`} />
                    <span className="text-xs font-bold text-slate-800 truncate group-hover:text-brand-600 transition-colors">
                      {t.teamName.split('&')[0]}
                    </span>
                  </div>
                  <div className="pl-4 font-mono text-[11px] text-slate-500 flex items-center justify-between">
                    <span>{formatCurrency(t.allocatedBudget, 'SGD')}</span>
                    <span className="font-semibold text-slate-700">{pct}%</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer info */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>YTD Target: <strong className="text-slate-800 font-mono">{formatCurrency(kpis.ytdPlan, 'SGD')}</strong></span>
          <span className="font-semibold text-violet-700 flex items-center gap-0.5">
            Divisions Balanced
          </span>
        </div>
      </Card>

      {/* ========================================================= */}
      {/* B. 8-COL FINANCIAL OVERVIEW & HIGHLIGHTED KPI STRIP       */}
      {/* ========================================================= */}
      <Card className="xl:col-span-8 p-5 flex flex-col justify-between shadow-sm border border-slate-200/90 bg-white rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              Financial Overview
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-mono">
                P11 Active
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Consolidated YTD Plan, Actual, Variance (Plan − Actual), &amp; % Utilisation
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Currency:</span>
            <span className="text-xs font-mono font-bold bg-slate-100 px-2 py-1 rounded-md text-slate-800 border border-slate-200">
              SGD ($)
            </span>
          </div>
        </div>

        {/* Stitch-Styled 4-Column KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 my-auto">
          {/* KPI 1: YTD Plan (Purple/Indigo) */}
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-violet-50/70 to-white border border-violet-200/80 p-3.5 flex flex-col justify-between gap-2 shadow-xs hover:-translate-y-0.5 transition-all">
            <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-600 to-indigo-600" />
            <div className="flex items-center justify-between gap-1.5 pt-0.5">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                YTD Plan
              </span>
              <span className="w-7 h-7 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center shrink-0">
                <Layers className="w-3.5 h-3.5" />
              </span>
            </div>
            <p className="font-mono text-xl font-bold text-slate-900 tabular-nums">
              {formatCurrency(kpis.ytdPlan, 'SGD')}
            </p>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[11px] text-slate-500">of {formatCurrency(kpis.totalAllocated, 'SGD')}</span>
              <span className="font-bold text-violet-700 text-[11px] font-mono">
                {((kpis.ytdPlan / kpis.totalAllocated) * 100).toFixed(1)}%
              </span>
            </div>
          </div>

          {/* KPI 2: YTD Actual (Cyan/Teal) */}
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-cyan-50/70 to-white border border-cyan-200/80 p-3.5 flex flex-col justify-between gap-2 shadow-xs hover:-translate-y-0.5 transition-all">
            <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-500 to-teal-600" />
            <div className="flex items-center justify-between gap-1.5 pt-0.5">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                YTD Actual
              </span>
              <span className="w-7 h-7 rounded-full bg-cyan-100 text-cyan-800 flex items-center justify-center shrink-0">
                <TrendingUp className="w-3.5 h-3.5" />
              </span>
            </div>
            <p className="font-mono text-xl font-bold text-slate-900 tabular-nums">
              {formatCurrency(kpis.ytdActual, 'SGD')}
            </p>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[11px] text-slate-500">Live Invoiced</span>
              <span className="font-bold text-teal-700 text-[11px] font-mono">
                {((kpis.ytdActual / kpis.ytdPlan) * 100).toFixed(1)}%
              </span>
            </div>
          </div>

          {/* KPI 3: Variance (Plan - Actual) (Emerald Success or Rose Over-spend) */}
          <div
            className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${
              isNetOverSpend
                ? 'from-rose-50/70 to-white border-rose-200/80'
                : 'from-emerald-50/70 to-white border-emerald-200/80'
            } border p-3.5 flex flex-col justify-between gap-2 shadow-xs hover:-translate-y-0.5 transition-all`}
          >
            <span
              className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${
                isNetOverSpend ? 'from-rose-500 to-red-600' : 'from-emerald-500 to-teal-600'
              }`}
            />
            <div className="flex items-center justify-between gap-1.5 pt-0.5">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                Variance (Plan − Act)
              </span>
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                  isNetOverSpend
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {isNetOverSpend ? (
                  <ArrowDownRight className="w-3.5 h-3.5" />
                ) : (
                  <ArrowUpRight className="w-3.5 h-3.5" />
                )}
              </span>
            </div>
            <p
              className={`font-mono text-xl font-bold tabular-nums ${
                isNetOverSpend ? 'text-rose-600' : 'text-emerald-700'
              }`}
            >
              {isNetOverSpend ? '-' : '+'}
              {formatCurrency(Math.abs(kpis.variance), 'SGD')}
            </p>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[11px] text-slate-500">
                {isNetOverSpend ? 'Over Spend' : 'Under Spend'}
              </span>
              <span
                className={`font-bold text-[11px] font-mono ${
                  isNetOverSpend ? 'text-rose-600' : 'text-emerald-700'
                }`}
              >
                {((kpis.variance / kpis.ytdPlan) * 100).toFixed(1)}%
              </span>
            </div>
          </div>

          {/* KPI 4: % Utilisation Radial Display */}
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-indigo-50/70 to-white border border-indigo-200/80 p-3.5 flex items-center justify-between gap-2 shadow-xs hover:-translate-y-0.5 transition-all">
            <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 to-violet-600" />
            <div className="flex flex-col justify-between gap-1 min-w-0 pt-0.5">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                % Utilisation
              </span>
              <p className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                {kpis.utilizationRate.toFixed(1)}%
              </p>
              <span className="text-[11px] text-slate-500 font-mono">
                {kpis.utilizationRate > 100 ? 'Over Budget' : 'Within Cap'}
              </span>
            </div>
            {/* Mini Radial Ring */}
            <div className="relative flex items-center justify-center shrink-0">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 40 40">
                <circle
                  cx="20"
                  cy="20"
                  r="16"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="4"
                />
                <circle
                  cx="20"
                  cy="20"
                  r="16"
                  fill="none"
                  stroke={kpis.utilizationRate > 100 ? '#F43F5E' : '#10B981'}
                  strokeWidth="4"
                  strokeDasharray={`${Math.min(kpis.utilizationRate, 100)} 100`}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-[10px] font-bold font-mono text-slate-800">
                {kpis.utilizationRate.toFixed(0)}%
              </span>
            </div>
          </div>
        </div>

        {/* Stitch-Styled Plan vs Actual Spending Trend Chart + Spend by Team Ranking */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-3 border-t border-slate-100">
          {/* Monthly Comparison Grouped Bar Chart */}
          <div className="lg:col-span-8 bg-[#F5F6FB]/70 border border-[#E6E9F4] rounded-xl p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div>
                <span className="text-xs font-bold text-slate-900 block tracking-tight">
                  Plan vs Actual Spending Trend
                </span>
                <span className="text-[11px] text-slate-500">
                  Monthly comparison (Jan – Nov · SGD $M)
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-600 font-medium">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#4F46E5]/40 border border-[#4F46E5]" /> Planned
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#059669]" /> Actual
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#BA1A1A]" /> Over Plan
                </span>
              </div>
            </div>

            {/* Monthly Trend Bars */}
            <div className="relative pt-2">
              <div className="flex gap-2">
                <div className="flex flex-col justify-between h-28 pb-4 text-right text-[10px] font-mono text-slate-400 tabular-nums shrink-0">
                  <span>$2.5M</span>
                  <span>$1.7M</span>
                  <span>$0.8M</span>
                  <span>$0</span>
                </div>
                <div className="relative flex-1 h-28">
                  {/* Dashed Gridlines */}
                  <div className="absolute inset-x-0 top-0 bottom-4 flex flex-col justify-between pointer-events-none">
                    <div className="border-t border-dashed border-slate-200 w-full" />
                    <div className="border-t border-dashed border-slate-200 w-full" />
                    <div className="border-t border-dashed border-slate-200 w-full" />
                    <div className="border-t border-slate-200 w-full" />
                  </div>
                  {/* Bars Grid */}
                  <div className="relative z-10 grid grid-cols-11 gap-1 h-full items-end">
                    {[
                      { m: 'Jan', plan: 1.45, actual: 1.38 },
                      { m: 'Feb', plan: 1.55, actual: 1.48 },
                      { m: 'Mar', plan: 1.70, actual: 1.76 },
                      { m: 'Apr', plan: 1.80, actual: 1.68 },
                      { m: 'May', plan: 1.90, actual: 1.82 },
                      { m: 'Jun', plan: 2.00, actual: 2.18 },
                      { m: 'Jul', plan: 1.95, actual: 1.84 },
                      { m: 'Aug', plan: 2.05, actual: 1.92 },
                      { m: 'Sep', plan: 2.10, actual: 1.89 },
                      { m: 'Oct', plan: 2.10, actual: 2.10 },
                      { m: 'Nov', plan: 2.15, actual: 1.90 },
                    ].map((d) => {
                      const maxVal = 2.5;
                      const planPct = Math.round((d.plan / maxVal) * 100);
                      const actPct = Math.round((d.actual / maxVal) * 100);
                      const isOver = d.actual > d.plan;
                      return (
                        <div
                          key={d.m}
                          title={`${d.m}: Plan $${d.plan}M | Actual $${d.actual}M`}
                          className="flex flex-col items-center h-full justify-end group cursor-pointer"
                        >
                          <div className="w-full flex items-end justify-center gap-0.5 px-0.5">
                            <div
                              className="w-1.5 sm:w-2 rounded-t-xs bg-indigo-500/35 border border-b-0 border-indigo-500/60 group-hover:bg-indigo-500/60 transition-all"
                              style={{ height: `${planPct}%` }}
                            />
                            <div
                              className={`w-1.5 sm:w-2 rounded-t-xs ${
                                isOver ? 'bg-[#BA1A1A]' : 'bg-[#059669]'
                              } group-hover:opacity-85 transition-all`}
                              style={{ height: `${actPct}%` }}
                            />
                          </div>
                          <span
                            className={`h-4 flex items-center text-[10px] font-mono ${
                              isOver ? 'text-rose-600 font-bold' : 'text-slate-500'
                            }`}
                          >
                            {d.m}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Spend by Team Mini Rank Bars */}
          <div className="lg:col-span-4 bg-[#F5F6FB]/70 border border-[#E6E9F4] rounded-xl p-3.5 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 tracking-tight">
                Spend by Team
              </span>
              <span className="text-[10px] font-semibold text-violet-700 bg-violet-50 px-1.5 py-0.5 rounded-full border border-violet-100">
                All 3
              </span>
            </div>
            {teams.map((t, i) => {
              const gradients = [
                'from-[#7C3AED] to-[#4F46E5]',
                'from-[#06B6D4] to-[#2563EB]',
                'from-[#059669] to-[#0D9488]',
              ];
              const pct = Math.min(Math.round((t.ytdActual / t.ytdPlan) * 100), 100);
              const isOver = t.ytdActual > t.ytdPlan;

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTeam?.(t.id)}
                  className="text-left group hover:opacity-90 transition-all"
                >
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-800 text-[11px] truncate max-w-[130px] group-hover:text-violet-700 transition-colors">
                      {t.teamName.split('&')[0]}
                    </span>
                    <span
                      className={`font-mono text-[11px] font-bold ${
                        isOver ? 'text-rose-600' : 'text-slate-700'
                      }`}
                    >
                      ${(t.ytdActual / 1000000).toFixed(2)}M
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${gradients[i % 3]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Guidance */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Overall Enterprise spend is within fiscal bounds (+${(kpis.variance / 1000).toFixed(0)}k favorable).
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            Audit Check &amp; Balance Active
          </span>
        </div>
      </Card>
    </section>
  );
};
