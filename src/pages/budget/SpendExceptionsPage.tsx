import React, { useState } from 'react';
import { PageContainer } from '../../components/layout/PageContainer';

export const SpendExceptionsPage: React.FC = () => {
  const [activeCat, setActiveCat] = useState('all');
  const [teamFilter, setTeamFilter] = useState('all');
  const [periodFilter, setPeriodFilter] = useState('ytd');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedExc, setSelectedExc] = useState<any>(null);

  const exceptions = [
    {
      id: 'PRJ-104',
      team: 'Platform & Cloud',
      project: 'Core Cloud Migration',
      pm: 'Elena Vance',
      req: 'D. Morales',
      exp: '$1,295,000',
      act: '$1,479,200',
      diff: '-$184,200',
      due: 'Nov 15, 2026',
      type: 'Over Budget',
      remark: 'Unplanned GPU reservation surge',
    },
    {
      id: 'PRJ-301',
      team: 'Data & AI Ops',
      project: 'LLM Inference Cluster',
      pm: 'Hannah Park',
      req: 'K. Patel',
      exp: '$1,200,000',
      act: '$1,342,000',
      diff: '-$142,000',
      due: 'Nov 18, 2026',
      type: 'Over Budget',
      remark: 'Additional A100 nodes provisioned',
    },
    {
      id: 'PRJ-202',
      team: 'Enterprise Security',
      project: 'Zero-Trust IAM Rollout',
      pm: 'Omar Farooq',
      req: 'O. Farooq',
      exp: '$1,107,400',
      act: '$892,400',
      diff: '+$215,000',
      due: 'Nov 30, 2026',
      type: 'Behind on Spending',
      remark: 'Vendor milestone #3 slipped to Dec',
    },
    {
      id: 'PRJ-205',
      team: 'Enterprise Security',
      project: 'SIEM Log Retention',
      pm: 'Rachel Kim',
      req: 'R. Kim',
      exp: '$640,000',
      act: '$512,000',
      diff: '+$128,000',
      due: 'Nov 25, 2026',
      type: 'Behind on Spending',
      remark: 'Contract renewal pending legal review',
    },
    {
      id: 'PRJ-109',
      team: 'Platform & Cloud',
      project: 'K8s Multi-Region Mesh',
      pm: "Liam O'Connor",
      req: 'T. Brooks',
      exp: '$145,000',
      act: '$0',
      diff: '+$145,000',
      due: 'Nov 10, 2026',
      type: 'Missing Transaction',
      remark: 'PO-88412 approved, no ERP invoice posted',
    },
    {
      id: 'PRJ-304',
      team: 'Data & AI Ops',
      project: 'Snowflake Warehouse Tier',
      pm: 'Mateo Silva',
      req: 'M. Silva',
      exp: '$92,500',
      act: '$0',
      diff: '+$92,500',
      due: 'Nov 12, 2026',
      type: 'Missing Transaction',
      remark: 'Scheduled Q4 accrual missing GL posting',
    },
    {
      id: 'PRJ-112',
      team: 'Platform & Cloud',
      project: 'CDN Edge Renewal',
      pm: 'Sofia Alvarez',
      req: 'S. Alvarez',
      exp: '$68,400',
      act: '$0',
      diff: '+$68,400',
      due: 'Nov 04 (18d late)',
      type: 'Payment Delay',
      remark: 'AP hold — missing W-9 vendor verification',
    },
  ];

  const filtered = exceptions.filter(
    (e) =>
      (activeCat === 'all' || e.type === activeCat) &&
      (teamFilter === 'all' || e.team === teamFilter)
  );

  const handleOpenExc = (item: any) => {
    setSelectedExc(item);
    setDrawerOpen(true);
  };

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,ID,Team,Project,PM,Expected,Posted,Difference,DueDate,Status,Remark\n' +
      exceptions
        .map(
          (e) =>
            `"${e.id}","${e.team}","${e.project}","${e.pm}","${e.exp}","${e.act}","${e.diff}","${e.due}","${e.type}","${e.remark}"`
        )
        .join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Spend_Exceptions_FY26.csv`);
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
              Spend Exceptions &amp; Payment Tracking
            </h1>
            <p className="text-xs text-[#4B5563] mt-0.5 font-medium">
              Under-plan teams, over-budget projects, missing postings, and overdue invoices
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            Export Exceptions
          </button>
        </section>

        {/* 4 Summary Stat Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white/95 border border-[#E6E9F4] rounded-2xl p-5 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-[#4B5563] block">Over Budget</span>
              <span className="text-2xl font-extrabold text-[#BA1A1A] tabular-nums font-mono">2</span>
              <span className="text-xs text-[#4B5563] block mt-0.5">-$326.2k overrun</span>
            </div>
            <span className="w-10 h-10 rounded-full bg-[#FFDAD6] text-[#93000A] flex items-center justify-center font-bold">
              !
            </span>
          </div>

          <div className="bg-white/95 border border-[#E6E9F4] rounded-2xl p-5 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-[#4B5563] block">Under Plan</span>
              <span className="text-2xl font-extrabold text-[#B45309] tabular-nums font-mono">2</span>
              <span className="text-xs text-[#4B5563] block mt-0.5">+$343.0k unutilized</span>
            </div>
            <span className="w-10 h-10 rounded-full bg-[#FEF3C7] text-[#78350F] flex items-center justify-center font-bold">
              ◷
            </span>
          </div>

          <div className="bg-white/95 border border-[#E6E9F4] rounded-2xl p-5 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-[#4B5563] block">Missing Transactions</span>
              <span className="text-2xl font-extrabold text-[#7C3AED] tabular-nums font-mono">2</span>
              <span className="text-xs text-[#4B5563] block mt-0.5">$237.5k unposted</span>
            </div>
            <span className="w-10 h-10 rounded-full bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center font-bold">
              ?
            </span>
          </div>

          <div className="bg-white/95 border border-[#E6E9F4] rounded-2xl p-5 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-[#4B5563] block">Payment Delays</span>
              <span className="text-2xl font-extrabold text-[#BA1A1A] tabular-nums font-mono">1</span>
              <span className="text-xs text-[#4B5563] block mt-0.5">$68.4k · 18d overdue</span>
            </div>
            <span className="w-10 h-10 rounded-full bg-[#FFDAD6] text-[#93000A] flex items-center justify-center font-bold">
              ✕
            </span>
          </div>
        </section>

        {/* Category Pill Tabs + Filters */}
        <section className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'All Exceptions (7)' },
              { id: 'Over Budget', label: 'Over Budget (2)' },
              { id: 'Behind on Spending', label: 'Behind on Spending (2)' },
              { id: 'Missing Transaction', label: 'Missing Transactions (2)' },
              { id: 'Payment Delay', label: 'Payment Delays (1)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCat(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeCat === tab.id
                    ? 'bg-[#7C3AED] text-white'
                    : 'bg-white border border-[#E6E9F4] text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={teamFilter}
              onChange={(e) => setTeamFilter(e.target.value)}
              className="rounded-full border border-[#E6E9F4] bg-white text-xs font-semibold text-[#111827] py-1.5 pl-3.5 pr-8 focus:ring-0 cursor-pointer"
            >
              <option value="all">All Teams (3)</option>
              <option value="Platform & Cloud">Platform &amp; Cloud</option>
              <option value="Data & AI Ops">Data &amp; AI Ops</option>
              <option value="Enterprise Security">Enterprise Security</option>
            </select>
            <select
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              className="rounded-full border border-[#E6E9F4] bg-white text-xs font-semibold text-[#111827] py-1.5 pl-3.5 pr-8 focus:ring-0 cursor-pointer"
            >
              <option value="ytd">FY26 · YTD</option>
              <option value="q4">FY26 · Q4</option>
              <option value="nov">FY26 · Nov</option>
            </select>
          </div>
        </section>

        {/* Exceptions Table */}
        <section className="bg-white/95 border border-[#E6E9F4] rounded-2xl overflow-hidden shadow-[0_2px_6px_rgba(18,16,46,0.03),0_14px_36px_-10px_rgba(79,70,229,0.08)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#F5F6FB] border-b border-[#E6E9F4]">
                <tr>
                  <th scope="col" className="pl-5 pr-3 py-3 text-xs font-bold text-[#4B5563]">
                    Team &amp; Project
                  </th>
                  <th scope="col" className="px-3 py-3 text-xs font-bold text-[#4B5563]">
                    PM / Requestor
                  </th>
                  <th scope="col" className="px-3 py-3 text-xs font-bold text-[#4B5563] text-right">
                    Expected
                  </th>
                  <th scope="col" className="px-3 py-3 text-xs font-bold text-[#4B5563] text-right">
                    Posted
                  </th>
                  <th scope="col" className="px-3 py-3 text-xs font-bold text-[#4B5563] text-right">
                    Difference
                  </th>
                  <th scope="col" className="px-3 py-3 text-xs font-bold text-[#4B5563]">
                    Due Date
                  </th>
                  <th scope="col" className="px-3 py-3 text-xs font-bold text-[#4B5563]">
                    Status &amp; Reason
                  </th>
                  <th scope="col" className="pl-3 pr-5 py-3 text-xs font-bold text-[#4B5563] text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E9F4]">
                {filtered.map((e) => {
                  const badge =
                    e.type === 'Over Budget' || e.type === 'Payment Delay'
                      ? 'bg-[#FFDAD6] text-[#93000A]'
                      : e.type === 'Missing Transaction'
                      ? 'bg-[#EDE9FE] text-[#7C3AED]'
                      : 'bg-[#FEF3C7] text-[#78350F]';
                  const diffCls = e.diff.startsWith('-') ? 'text-[#BA1A1A]' : 'text-[#047857]';
                  return (
                    <tr
                      key={e.id}
                      onClick={() => handleOpenExc(e)}
                      className="hover:bg-[#F5F6FB] transition-colors cursor-pointer"
                    >
                      <td className="pl-5 pr-3 py-3">
                        <div className="text-xs font-bold text-[#111827]">{e.project}</div>
                        <div className="text-[11px] text-[#4B5563]">{e.team}</div>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <div className="text-xs font-medium text-[#111827]">{e.pm}</div>
                        <div className="text-[11px] text-[#4B5563]">Req: {e.req}</div>
                      </td>
                      <td className="px-3 py-3 text-right text-xs font-mono tabular-nums text-[#4B5563]">
                        {e.exp}
                      </td>
                      <td className="px-3 py-3 text-right text-xs font-mono tabular-nums text-[#111827] font-semibold">
                        {e.act}
                      </td>
                      <td className={`px-3 py-3 text-right text-xs font-mono font-bold tabular-nums ${diffCls}`}>
                        {e.diff}
                      </td>
                      <td className="px-3 py-3 text-xs text-[#4B5563] font-mono whitespace-nowrap">
                        {e.due}
                      </td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${badge}`}>
                          {e.type}
                        </span>
                        <div className="text-xs text-[#4B5563] mt-0.5 max-w-xs truncate">
                          {e.remark}
                        </div>
                      </td>
                      <td className="pl-3 pr-5 py-3 text-right" onClick={(ev) => ev.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => alert(`Follow-up notification sent to ${e.pm}`)}
                          className="inline-flex items-center px-3 py-1 rounded-full border border-[#E6E9F4] bg-white text-xs font-semibold text-[#111827] hover:bg-[#F5F6FB] cursor-pointer"
                        >
                          Notify
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Drawer */}
      {drawerOpen && selectedExc && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setDrawerOpen(false)} />
          <div className="relative w-full max-w-md bg-white min-h-screen shadow-2xl p-6 flex flex-col justify-between z-10">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E6E9F4]">
                <div>
                  <span className="text-xs font-mono text-[#7C3AED] font-semibold">{selectedExc.team} · {selectedExc.id}</span>
                  <h2 className="text-lg font-bold text-[#111827] mt-0.5">{selectedExc.project}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="w-8 h-8 rounded-full border border-[#E6E9F4] flex items-center justify-center text-[#4B5563] hover:bg-slate-100"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 my-5">
                <div className="p-3 rounded-xl bg-[#F5F6FB] border border-[#E6E9F4]">
                  <span className="text-xs text-[#4B5563] block font-medium">Expected</span>
                  <span className="text-sm font-bold font-mono text-[#111827]">{selectedExc.exp}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#F5F6FB] border border-[#E6E9F4]">
                  <span className="text-xs text-[#4B5563] block font-medium">Actual Posted</span>
                  <span className="text-sm font-bold font-mono text-[#111827]">{selectedExc.act}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#F5F6FB] border border-[#E6E9F4]">
                  <span className="text-xs text-[#4B5563] block font-medium">Variance</span>
                  <span className={`text-sm font-bold font-mono ${selectedExc.diff.startsWith('-') ? 'text-[#BA1A1A]' : 'text-[#047857]'}`}>{selectedExc.diff}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#F5F6FB] border border-[#E6E9F4]">
                  <span className="text-xs text-[#4B5563] block font-medium">Due Date</span>
                  <span className="text-sm font-semibold text-[#111827]">{selectedExc.due}</span>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-[#E6E9F4] bg-[#F5F6FB]/40">
                <span className="text-xs font-semibold text-[#111827] block mb-1">Status &amp; Cause</span>
                <p className="text-xs text-[#4B5563] leading-relaxed">{selectedExc.remark}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6E9F4] flex items-center justify-between">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="px-4 py-2 rounded-full border border-[#E6E9F4] text-xs font-semibold text-[#111827] hover:bg-[#F5F6FB]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  alert(`Alert escalated to ${selectedExc.pm} and Section Head.`);
                  setDrawerOpen(false);
                }}
                className="px-5 py-2 rounded-full bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 text-xs font-semibold"
              >
                Escalate Exception
              </button>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  );
};
