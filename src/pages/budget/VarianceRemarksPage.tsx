import React, { useState } from 'react';
import {
  FileText,
  Clock,
  CheckCircle2,
  HelpCircle,
  Download,
  Search,
  ChevronRight,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

interface VarianceRecord {
  id: string;
  project: string;
  code: string;
  sectionHead: string;
  costCenter: string;
  ytdPlan: number;
  ytdActual: number;
  variance: number;
  status: 'PENDING' | 'ENDORSED' | 'CLARIFICATION';
  cause: string;
  latestRemark: string;
  author: string;
  timestamp: string;
  auditTrail: {
    user: string;
    action: string;
    date: string;
    comment: string;
  }[];
}

const mockVariances: VarianceRecord[] = [
  {
    id: 'VAR-101',
    project: 'Core Cloud Migration',
    code: 'PRJ-101',
    sectionHead: 'Platform & Cloud (Marcus Chen)',
    costCenter: 'CC-6102 (Infrastructure)',
    ytdPlan: 3800000,
    ytdActual: 3984200,
    variance: -184200,
    status: 'PENDING',
    cause: 'Cross-region network egress during DB failover replication spikes',
    latestRemark: 'Data egress volumes between us-east-1 and eu-central-1 were 40% higher than projected during secondary DR rehearsal.',
    author: 'Marcus Chen',
    timestamp: 'Nov 18, 2025 • 14:22',
    auditTrail: [
      { user: 'Marcus Chen', action: 'Submitted Variance Explanation', date: 'Nov 18, 14:22', comment: 'Added justification for DB replication network egress spikes.' },
      { user: 'FinOps Bot', action: 'System Threshold Triggered', date: 'Nov 15, 09:00', comment: 'Variance exceeded 4.5% tolerance threshold (-$184.2k).' }
    ]
  },
  {
    id: 'VAR-102',
    project: 'LLM Inference Cluster',
    code: 'PRJ-102',
    sectionHead: 'Data & AI Ops (David Lindqvist)',
    costCenter: 'CC-6301 (Machine Learning)',
    ytdPlan: 2800000,
    ytdActual: 2942000,
    variance: -142000,
    status: 'CLARIFICATION',
    cause: 'GPU on-demand reservation gap while awaiting H100 reserved instance renewals',
    latestRemark: 'Reserved instances expired 2 weeks before new enterprise commitment went live. Required spot & on-demand failover.',
    author: 'David Lindqvist',
    timestamp: 'Nov 17, 2025 • 11:05',
    auditTrail: [
      { user: 'Claire Bennett (VP FinOps)', action: 'Clarification Requested', date: 'Nov 19, 10:15', comment: 'Can we amortize the spot overage against Q1 FY27 credits?' },
      { user: 'David Lindqvist', action: 'Submitted Variance Explanation', date: 'Nov 17, 11:05', comment: 'H100 reservation gap necessitated on-demand spot instances.' }
    ]
  },
  {
    id: 'VAR-103',
    project: 'Zero-Trust IAM Rollout',
    code: 'PRJ-103',
    sectionHead: 'Enterprise Security (Priya Nair)',
    costCenter: 'CC-6201 (Identity)',
    ytdPlan: 1800000,
    ytdActual: 1585000,
    variance: 215000,
    status: 'ENDORSED',
    cause: 'Vendor renegotiation savings & phased license deployment deferral',
    latestRemark: 'Favorable multi-year discount signed with Okta / Ping Identity saving $215k on enterprise directory sync seats.',
    author: 'Priya Nair',
    timestamp: 'Nov 14, 2025 • 16:45',
    auditTrail: [
      { user: 'Claire Bennett', action: 'Variance Endorsed', date: 'Nov 16, 09:30', comment: 'Under-run recognized and reallocation approved for SOC2 toolchain.' },
      { user: 'Priya Nair', action: 'Submitted Variance Explanation', date: 'Nov 14, 16:45', comment: 'Contract executed with enterprise tier tiering savings.' }
    ]
  },
  {
    id: 'VAR-104',
    project: 'K8s Multi-Region Mesh',
    code: 'PRJ-104',
    sectionHead: 'Platform & Cloud (Marcus Chen)',
    costCenter: 'CC-6101 (Platform Eng)',
    ytdPlan: 2100000,
    ytdActual: 2198400,
    variance: -98400,
    status: 'PENDING',
    cause: 'Istio telemetry log ingestion fees in Datadog exceeded indexing tiers',
    latestRemark: 'High-frequency tracing enabled for new customer onboarding cluster produced 85M excess spans.',
    author: 'Elena Rostova',
    timestamp: 'Nov 20, 2025 • 09:12',
    auditTrail: [
      { user: 'Elena Rostova', action: 'Submitted Variance Explanation', date: 'Nov 20, 09:12', comment: 'Sampling rate adjusted to 15% to contain subsequent run-rate.' }
    ]
  },
  {
    id: 'VAR-105',
    project: 'SOC2 Automation Suite',
    code: 'PRJ-105',
    sectionHead: 'Enterprise Security (Priya Nair)',
    costCenter: 'CC-6202 (Compliance)',
    ytdPlan: 950000,
    ytdActual: 834000,
    variance: 116000,
    status: 'PENDING',
    cause: 'Audit partner billing deferred to next fiscal quarter pending milestone deliverable',
    latestRemark: 'External auditor final signoff pending phase 3 penetration results; final invoice of $116k will post in P12.',
    author: 'Priya Nair',
    timestamp: 'Nov 19, 2025 • 15:40',
    auditTrail: [
      { user: 'Priya Nair', action: 'Submitted Variance Explanation', date: 'Nov 19, 15:40', comment: 'Deliverable pushed by 3 weeks, spending aligned.' }
    ]
  },
  {
    id: 'VAR-106',
    project: 'Customer Data Lakehouse',
    code: 'PRJ-106',
    sectionHead: 'Data & AI Ops (David Lindqvist)',
    costCenter: 'CC-6302 (Analytics)',
    ytdPlan: 1650000,
    ytdActual: 1684000,
    variance: -34000,
    status: 'PENDING',
    cause: 'Snowflake auto-clustering credit consumption during historical backfill',
    latestRemark: 'Historical telemetry data loaded into Bronze tier triggered warehouse scaling up to Large for 36 hours.',
    author: 'David Lindqvist',
    timestamp: 'Nov 21, 2025 • 17:10',
    auditTrail: [
      { user: 'David Lindqvist', action: 'Submitted Variance Explanation', date: 'Nov 21, 17:10', comment: 'Clustering suspension rule implemented.' }
    ]
  }
];

export const VarianceRemarksPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'ALL' | 'PENDING' | 'ENDORSED' | 'CLARIFICATION'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<VarianceRecord | null>(mockVariances[0]);
  const [newComment, setNewComment] = useState('');
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const filtered = mockVariances.filter(rec => {
    const matchesTab = activeTab === 'ALL' ? true : rec.status === activeTab;
    const matchesSearch = rec.project.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          rec.cause.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          rec.author.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const counts = {
    all: mockVariances.length,
    pending: mockVariances.filter(v => v.status === 'PENDING').length,
    endorsed: mockVariances.filter(v => v.status === 'ENDORSED').length,
    clarification: mockVariances.filter(v => v.status === 'CLARIFICATION').length
  };

  const handleEndorse = () => {
    if (!selectedRecord) return;
    selectedRecord.status = 'ENDORSED';
    selectedRecord.auditTrail.unshift({
      user: 'Claire Bennett (VP FinOps)',
      action: 'Variance Endorsed',
      date: 'Just now',
      comment: newComment || 'Approved variance explanation as valid enterprise budget operational swing.'
    });
    setNewComment('');
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  const handleClarify = () => {
    if (!selectedRecord || !newComment) return;
    selectedRecord.status = 'CLARIFICATION';
    selectedRecord.auditTrail.unshift({
      user: 'Claire Bennett (VP FinOps)',
      action: 'Clarification Requested',
      date: 'Just now',
      comment: newComment
    });
    setNewComment('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar matching Stitch */}
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-6 border border-[#E6E9F4] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#12102E]">Variance Remarks & Endorsements</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EEF2FF] text-[#4F46E5] border border-[#C7D2FE]">
              P11 Review Period
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Section Head budget justification explanations, audit log trails, and executive governance endorsements.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 text-sm font-semibold shadow-sm transition-colors">
            <Download className="w-4 h-4 text-cyan-400" />
            Export Audit Log
          </button>
        </div>
      </div>

      {/* Main Layout: Left Table + Right Slide-over / Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Tabular Remarks Review (7 or 8 cols depending on view) */}
        <div className="lg:col-span-7 bg-white/95 backdrop-blur-sm rounded-2xl p-6 border border-[#E6E9F4] shadow-sm space-y-4">
          {/* Tabs & Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 p-1 bg-slate-100/90 rounded-xl">
              <button
                onClick={() => setActiveTab('ALL')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === 'ALL' ? 'bg-white text-[#12102E] shadow-sm' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                All ({counts.all})
              </button>
              <button
                onClick={() => setActiveTab('PENDING')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === 'PENDING' ? 'bg-[#FFDAD6] text-[#93000A] shadow-sm' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Pending ({counts.pending})
              </button>
              <button
                onClick={() => setActiveTab('ENDORSED')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === 'ENDORSED' ? 'bg-[#D1FAE5] text-[#065F46] shadow-sm' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Endorsed ({counts.endorsed})
              </button>
              <button
                onClick={() => setActiveTab('CLARIFICATION')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === 'CLARIFICATION' ? 'bg-[#FEF3C7] text-[#78350F] shadow-sm' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Clarification ({counts.clarification})
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 w-full sm:w-56"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-3">Project & Section Head</th>
                  <th className="py-3 px-3">Variance</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Primary Cause</th>
                  <th className="py-3 px-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => {
                  const isSelected = selectedRecord?.id === item.id;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedRecord(item)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-indigo-50/60' : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-slate-900">{item.project}</div>
                        <div className="text-[11px] text-slate-500">{item.sectionHead}</div>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className={`font-mono font-bold ${item.variance < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                          {item.variance < 0 ? `-$${Math.abs(item.variance / 1000).toFixed(1)}k` : `+$${(item.variance / 1000).toFixed(1)}k`}
                        </span>
                        <div className="text-[10px] text-slate-400">Plan: ${(item.ytdPlan / 1e6).toFixed(2)}M</div>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {item.status === 'PENDING' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FFDAD6] text-[#93000A]">
                            <Clock className="w-3 h-3" /> Pending
                          </span>
                        )}
                        {item.status === 'ENDORSED' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#D1FAE5] text-[#065F46]">
                            <CheckCircle2 className="w-3 h-3" /> Endorsed
                          </span>
                        )}
                        {item.status === 'CLARIFICATION' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FEF3C7] text-[#78350F]">
                            <HelpCircle className="w-3 h-3" /> Clarification
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 max-w-[200px]">
                        <p className="line-clamp-2 text-slate-600 text-[11px] leading-relaxed">
                          {item.cause}
                        </p>
                      </td>
                      <td className="py-3.5 px-2 text-right">
                        <ChevronRight className={`w-4 h-4 ml-auto ${isSelected ? 'text-indigo-600' : 'text-slate-400'}`} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Detailed Endorsement & Audit Trail Panel (5 cols) */}
        <div className="lg:col-span-5 bg-white/95 backdrop-blur-sm rounded-2xl p-6 border border-[#E6E9F4] shadow-sm space-y-6">
          {selectedRecord ? (
            <>
              {/* Header Info */}
              <div className="border-b border-slate-100 pb-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                    {selectedRecord.id} • {selectedRecord.code}
                  </span>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                    selectedRecord.status === 'PENDING' ? 'bg-[#FFDAD6] text-[#93000A]' :
                    selectedRecord.status === 'ENDORSED' ? 'bg-[#D1FAE5] text-[#065F46]' : 'bg-[#FEF3C7] text-[#78350F]'
                  }`}>
                    {selectedRecord.status}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 mt-2">{selectedRecord.project}</h2>
                <div className="text-xs text-slate-500 mt-0.5">{selectedRecord.sectionHead}</div>
              </div>

              {/* Financial Snapshot */}
              <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
                <div>
                  <div className="text-[10px] uppercase font-semibold text-slate-400">YTD Plan</div>
                  <div className="text-xs font-bold font-mono text-slate-800">${(selectedRecord.ytdPlan / 1e6).toFixed(2)}M</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-semibold text-slate-400">YTD Actual</div>
                  <div className="text-xs font-bold font-mono text-slate-800">${(selectedRecord.ytdActual / 1e6).toFixed(2)}M</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-semibold text-slate-400">Variance</div>
                  <div className={`text-xs font-bold font-mono ${selectedRecord.variance < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {selectedRecord.variance < 0 ? `-$${Math.abs(selectedRecord.variance / 1000).toFixed(1)}k` : `+$${(selectedRecord.variance / 1000).toFixed(1)}k`}
                  </div>
                </div>
              </div>

              {/* Justification Remark Box */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-indigo-600" />
                  Section Head Justification & Mitigation
                </div>
                <div className="p-3.5 rounded-xl bg-indigo-50/50 border border-indigo-100/60 text-xs text-slate-700 leading-relaxed">
                  <p className="font-semibold text-indigo-950 mb-1">{selectedRecord.cause}</p>
                  <p className="text-slate-600">{selectedRecord.latestRemark}</p>
                  <div className="mt-2 text-[10px] text-slate-400 font-medium">
                    Authored by <span className="text-slate-600 font-semibold">{selectedRecord.author}</span> • {selectedRecord.timestamp}
                  </div>
                </div>
              </div>

              {/* Audit Timeline */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-600" />
                  Governance Audit Trail
                </div>
                <div className="space-y-3 border-l-2 border-slate-200 pl-4 ml-1">
                  {selectedRecord.auditTrail.map((audit, i) => (
                    <div key={i} className="relative text-xs">
                      <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-indigo-600 ring-4 ring-white" />
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-slate-800">{audit.action}</span>
                        <span className="text-slate-400 text-[10px]">{audit.date}</span>
                      </div>
                      <div className="text-slate-500 text-[10px]">by {audit.user}</div>
                      <p className="mt-1 text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100 text-[11px]">
                        "{audit.comment}"
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Endorsement Controls */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Enter endorsement notes or clarification prompt for Section Head..."
                  rows={2}
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 placeholder:text-slate-400"
                />

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleClarify}
                    className="flex-1 py-2 px-3 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 transition-colors"
                  >
                    Request Clarification
                  </button>
                  <button
                    onClick={handleEndorse}
                    className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white text-xs font-bold hover:opacity-90 transition-opacity shadow-sm flex items-center justify-center gap-1.5"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    Endorse Variance
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="py-16 text-center text-slate-400 text-xs">
              Select a variance item from the left table to inspect details and provide endorsement.
            </div>
          )}
        </div>
      </div>

      {showSuccessToast && (
        <div className="fixed bottom-6 right-6 bg-[#12102E] text-white px-4 py-3 rounded-xl shadow-lg border border-cyan-500/30 flex items-center gap-2 text-xs font-medium z-50">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          Variance successfully endorsed and logged into corporate governance record.
        </div>
      )}
    </div>
  );
};

export default VarianceRemarksPage;
