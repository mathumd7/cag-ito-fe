import React, { useState } from 'react';
import {
  Search,
  Download,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ChevronRight,
  X
} from 'lucide-react';

interface GLTransaction {
  id: string;
  glCode: string;
  glDescription: string;
  invoiceNo: string;
  vendor: string;
  project: string;
  costCenter: string;
  postingDate: string;
  amount: number;
  status: 'POSTED' | 'PENDING' | 'FLAGGED';
  paymentMethod: string;
  purchaseOrder: string;
  lineItemsCount: number;
}

const mockGLTransactions: GLTransaction[] = [
  {
    id: 'TXN-94021',
    glCode: '6120 - Cloud Computing',
    glDescription: 'IaaS & Managed PaaS compute cluster fees',
    invoiceNo: 'INV-2025-0891',
    vendor: 'Amazon Web Services Inc.',
    project: 'Core Cloud Migration',
    costCenter: 'CC-6102 (Infrastructure)',
    postingDate: 'Nov 20, 2025',
    amount: 142850.00,
    status: 'POSTED',
    paymentMethod: 'Corporate ACH Wire',
    purchaseOrder: 'PO-77402',
    lineItemsCount: 14
  },
  {
    id: 'TXN-94022',
    glCode: '6310 - AI & ML Compute',
    glDescription: 'Specialized accelerator & GPU cloud instances',
    invoiceNo: 'INV-2025-1104',
    vendor: 'CoreWeave Dedicated Inc.',
    project: 'LLM Inference Cluster',
    costCenter: 'CC-6301 (Machine Learning)',
    postingDate: 'Nov 19, 2025',
    amount: 88400.00,
    status: 'POSTED',
    paymentMethod: 'Corporate ACH Wire',
    purchaseOrder: 'PO-77391',
    lineItemsCount: 6
  },
  {
    id: 'TXN-94023',
    glCode: '6240 - Security & Identity Software',
    glDescription: 'SaaS identity directory subscriptions',
    invoiceNo: 'INV-2025-0722',
    vendor: 'Okta Enterprise Global',
    project: 'Zero-Trust IAM Rollout',
    costCenter: 'CC-6201 (Identity)',
    postingDate: 'Nov 18, 2025',
    amount: 45200.00,
    status: 'POSTED',
    paymentMethod: 'Prepaid Commercial Credit',
    purchaseOrder: 'PO-76810',
    lineItemsCount: 2
  },
  {
    id: 'TXN-94024',
    glCode: '6120 - Cloud Computing',
    glDescription: 'High-performance container networking mesh',
    invoiceNo: 'INV-2025-0950',
    vendor: 'Datadog Ingestion Services',
    project: 'K8s Multi-Region Mesh',
    costCenter: 'CC-6101 (Platform Eng)',
    postingDate: 'Nov 17, 2025',
    amount: 28400.00,
    status: 'FLAGGED',
    paymentMethod: 'Corporate Card',
    purchaseOrder: 'PO-77519',
    lineItemsCount: 8
  },
  {
    id: 'TXN-94025',
    glCode: '6320 - Data Storage & Lakehouse',
    glDescription: 'Cloud data warehouse processing credits',
    invoiceNo: 'INV-2025-1018',
    vendor: 'Snowflake Computing Inc.',
    project: 'Customer Data Lakehouse',
    costCenter: 'CC-6302 (Analytics)',
    postingDate: 'Nov 16, 2025',
    amount: 51200.00,
    status: 'PENDING',
    paymentMethod: 'Corporate ACH Wire',
    purchaseOrder: 'PO-77218',
    lineItemsCount: 5
  },
  {
    id: 'TXN-94026',
    glCode: '6240 - Security & Identity Software',
    glDescription: 'Automated compliance continuous audit tooling',
    invoiceNo: 'INV-2025-0644',
    vendor: 'Vanta Compliance Automations',
    project: 'SOC2 Automation Suite',
    costCenter: 'CC-6202 (Compliance)',
    postingDate: 'Nov 15, 2025',
    amount: 19500.00,
    status: 'POSTED',
    paymentMethod: 'Corporate ACH Wire',
    purchaseOrder: 'PO-76944',
    lineItemsCount: 1
  },
  {
    id: 'TXN-94027',
    glCode: '6120 - Cloud Computing',
    glDescription: 'Edge caching & CDN bandwidth distribution',
    invoiceNo: 'INV-2025-1190',
    vendor: 'Cloudflare Enterprise',
    project: 'Core Cloud Migration',
    costCenter: 'CC-6102 (Infrastructure)',
    postingDate: 'Nov 14, 2025',
    amount: 32900.00,
    status: 'POSTED',
    paymentMethod: 'Corporate ACH Wire',
    purchaseOrder: 'PO-77442',
    lineItemsCount: 3
  }
];

export const TransactionsGLPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGL, setSelectedGL] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [activeTxn, setActiveTxn] = useState<GLTransaction | null>(null);

  const filtered = mockGLTransactions.filter(txn => {
    const matchesSearch =
      txn.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      txn.vendor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      txn.project.toLowerCase().includes(searchQuery.toLowerCase()) ||
      txn.id.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesGL = selectedGL === 'ALL' ? true : txn.glCode.startsWith(selectedGL);
    const matchesStatus = selectedStatus === 'ALL' ? true : txn.status === selectedStatus;

    return matchesSearch && matchesGL && matchesStatus;
  });

  const totalPostedAmount = filtered
    .filter(t => t.status === 'POSTED')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="w-full bg-white dark:bg-[#0f1117] min-h-[calc(100vh-4rem)] p-3 sm:p-4 lg:p-5 space-y-4">
      {/* Header Bar */}
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-6 border border-[#E6E9F4] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#12102E]">Transactions & GL Accounts</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EEF2FF] text-[#4F46E5] border border-[#C7D2FE]">
              General Ledger Live Sync
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Reconcile enterprise invoice line-items with General Ledger accounts and cost allocation centers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 text-sm font-semibold shadow-sm transition-colors">
            <Download className="w-4 h-4 text-cyan-400" />
            Export GL Journal
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-5 border border-[#E6E9F4] shadow-sm">
          <div className="text-xs font-semibold uppercase text-slate-400">Total Filtered Transactions</div>
          <div className="text-2xl font-bold font-mono text-[#12102E] mt-1">{filtered.length}</div>
          <div className="text-xs text-slate-500 mt-1">Across 3 section portfolios</div>
        </div>

        <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-5 border border-[#E6E9F4] shadow-sm">
          <div className="text-xs font-semibold uppercase text-slate-400">Reconciled Posted Value</div>
          <div className="text-2xl font-bold font-mono text-emerald-600 mt-1">
            ${(totalPostedAmount / 1000).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}k
          </div>
          <div className="text-xs text-slate-500 mt-1">100% matched with ERP invoices</div>
        </div>

        <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-5 border border-[#E6E9F4] shadow-sm">
          <div className="text-xs font-semibold uppercase text-slate-400">Pending Postings</div>
          <div className="text-2xl font-bold font-mono text-amber-600 mt-1">
            {mockGLTransactions.filter(t => t.status === 'PENDING').length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Under controller period verification</div>
        </div>

        <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-5 border border-[#E6E9F4] shadow-sm">
          <div className="text-xs font-semibold uppercase text-slate-400">Flagged Exceptions</div>
          <div className="text-2xl font-bold font-mono text-rose-600 mt-1">
            {mockGLTransactions.filter(t => t.status === 'FLAGGED').length}
          </div>
          <div className="text-xs text-slate-500 mt-1">GL mismatch or overage tolerance</div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-4 border border-[#E6E9F4] shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedGL}
            onChange={(e) => setSelectedGL(e.target.value)}
            className="text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="ALL">All GL Accounts</option>
            <option value="6120">GL 6120 - Cloud Computing</option>
            <option value="6240">GL 6240 - Security Software</option>
            <option value="6310">GL 6310 - AI & ML Compute</option>
            <option value="6320">GL 6320 - Data Storage</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="ALL">All Statuses</option>
            <option value="POSTED">Posted</option>
            <option value="PENDING">Pending</option>
            <option value="FLAGGED">Flagged</option>
          </select>
        </div>
      </div>

      {/* Transactions Data Table */}
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-[#E6E9F4] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">TXN ID & Invoice</th>
                <th className="py-3 px-4">GL Account</th>
                <th className="py-3 px-4">Vendor & Project</th>
                <th className="py-3 px-4">Posting Date</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setActiveTxn(item)}
                  className="cursor-pointer hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="font-mono font-bold text-indigo-600">{item.id}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{item.invoiceNo}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900">{item.glCode}</div>
                    <div className="text-[11px] text-slate-400 line-clamp-1">{item.glDescription}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-800">{item.vendor}</div>
                    <div className="text-[11px] text-slate-500">{item.project} • {item.costCenter}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                    {item.postingDate}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      ${item.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {item.status === 'POSTED' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#D1FAE5] text-[#065F46]">
                        <CheckCircle2 className="w-3 h-3" /> Posted
                      </span>
                    )}
                    {item.status === 'PENDING' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#FEF3C7] text-[#78350F]">
                        <Clock className="w-3 h-3" /> Pending
                      </span>
                    )}
                    {item.status === 'FLAGGED' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#FFDAD6] text-[#93000A]">
                        <AlertTriangle className="w-3 h-3" /> Flagged
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <button className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-over Drawer for Transaction Details */}
      {activeTxn && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-md h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-6">
              {/* Drawer Top */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-mono font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                    {activeTxn.id}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">{activeTxn.invoiceNo}</h3>
                </div>
                <button
                  onClick={() => setActiveTxn(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Amount Banner */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-slate-900 to-[#12102E] text-white">
                <div className="text-xs text-slate-300 uppercase font-semibold">Posted Amount</div>
                <div className="text-2xl font-bold font-mono text-cyan-300 mt-1">
                  ${activeTxn.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Matched against Purchase Order <span className="text-white font-mono">{activeTxn.purchaseOrder}</span>
                </div>
              </div>

              {/* Details List */}
              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">General Ledger Account</span>
                  <span className="font-semibold text-slate-800 text-right">{activeTxn.glCode}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">GL Description</span>
                  <span className="text-slate-700 text-right max-w-[220px]">{activeTxn.glDescription}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Vendor</span>
                  <span className="font-semibold text-slate-800">{activeTxn.vendor}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Allocated Project</span>
                  <span className="font-semibold text-indigo-600">{activeTxn.project}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Cost Center</span>
                  <span className="font-semibold text-slate-800">{activeTxn.costCenter}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Posting Date</span>
                  <span className="font-semibold text-slate-800">{activeTxn.postingDate}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Payment Instrument</span>
                  <span className="font-semibold text-slate-800">{activeTxn.paymentMethod}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Line Items Ingested</span>
                  <span className="font-semibold text-slate-800">{activeTxn.lineItemsCount} lines</span>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <button
                onClick={() => setActiveTxn(null)}
                className="w-full py-2.5 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 text-xs font-semibold transition-colors"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionsGLPage;
