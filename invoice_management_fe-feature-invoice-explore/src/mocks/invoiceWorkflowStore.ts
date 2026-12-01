export type WorkflowInvoiceStatus =
  | 'Pending Review'
  | 'Approved'
  | 'Rejected';

export interface WorkflowInvoiceItem {
  id: string;
  fileName: string;
  fileType: 'PDF' | 'IMG';
  fileSize: string;
  pageCount: number;
  packetSummary: string;
  uploadDate: string;
  uploadTime?: string;
  uploadedBy?: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  poNumber: string;
  doReference: string;
  vendorName: string;
  currency: 'SGD' | 'USD';
  subtotal: number;
  gstRate: number;
  gstAmount: number;
  amount: number;
  confidence: number;
  project: string;
  costCenter: string;
  glAccount: string;
  lineDescription: string;
  status: WorkflowInvoiceStatus;
  reviewComment?: string;
}

const STORAGE_KEY = 'invoice_workflow_items_v3';

// Session-level object URLs for real uploaded PDFs/images
const uploadedFileUrls = new Map<string, string>();

export function registerUploadedFileUrl(id: string, file: File): string {
  const url = URL.createObjectURL(file);
  uploadedFileUrls.set(id, url);
  return url;
}

export function getUploadedFileUrl(id: string): string | undefined {
  return uploadedFileUrls.get(id);
}

export const PROJECT_BUDGET_STATUS: Record<
  string,
  { owner: string; overBudget: boolean; note: string }
> = {
  'TG Melt-Shop Operations': {
    owner: 'Marcus Chen',
    overBudget: false,
    note: 'Within remaining budget under CC-4102 Melt-Shop Operations.',
  },
  'Scrap & Logistics Fleet': {
    owner: 'David Lindqvist',
    overBudget: true,
    note: 'Project is currently -$14.2k over YTD plan. Verify weighing tickets / DO before approval.',
  },
  'CAPEX — Caging & Tooling': {
    owner: 'Priya Nair',
    overBudget: false,
    note: 'Within approved CAPEX Works Order allocation.',
  },
  'Port & Wharf Handling': {
    owner: 'Marcus Chen',
    overBudget: false,
    note: 'Within remaining budget under CC-4200 Marine & Logistics.',
  },
};

export const INITIAL_WORKFLOW_INVOICES: WorkflowInvoiceItem[] = [
  {
    id: 'inv-1',
    fileName: 'SEMGAS_ARI26003896SS.pdf',
    fileType: 'PDF',
    fileSize: '312 KB',
    pageCount: 1,
    packetSummary: '1 page: Tax Invoice',
    uploadDate: '28 Aug 2026',
    uploadTime: '10:15 AM',
    uploadedBy: 'Ong Yong Liang',
    invoiceNumber: 'ARI26003896SS',
    invoiceDate: '2026-08-28',
    dueDate: '2026-09-27',
    poNumber: 'PU064026002564',
    doReference: 'SMH260012407 / CV-26060457',
    vendorName: 'SEMGAS SUPPLY PTE. LTD.',
    currency: 'SGD',
    subtotal: 248.0,
    gstRate: 9,
    gstAmount: 22.32,
    amount: 270.32,
    confidence: 98,
    project: 'TG Melt-Shop Operations',
    costCenter: 'CC-4102 Melt-Shop Operations',
    glAccount: '6120 • Industrial Gas & Consumables',
    lineDescription: 'SUNGAS 50 KG LW FILLED (4 CYL @ S$62.00)',
    status: 'Pending Review',
  },
  {
    id: 'inv-2',
    fileName: 'NEOLEADER_26090015_Packet.pdf',
    fileType: 'PDF',
    fileSize: '1.4 MB',
    pageCount: 5,
    packetSummary: '5 pages: Tax Invoice + Purchase Summary + 3 Weighing Tickets',
    uploadDate: '03 Sep 2026',
    uploadTime: '03:42 PM',
    uploadedBy: 'Lee Chai Ling',
    invoiceNumber: '26090015',
    invoiceDate: '2026-09-03',
    dueDate: '2026-09-03',
    poNumber: '6412601644',
    doReference: 'FGIS26090049 (3 Tickets)',
    vendorName: 'NEOLEADER CRANE PTE. LTD.',
    currency: 'SGD',
    subtotal: 17706.6,
    gstRate: 9,
    gstAmount: 1593.59,
    amount: 19300.19,
    confidence: 95,
    project: 'Scrap & Logistics Fleet',
    costCenter: 'CC-4310 Scrap & Recycling',
    glAccount: '6310 • Scrap Material & Crane Haulage',
    lineDescription: 'RFS_OP1 Scrap Haulage (43,720 kg · Vehicle XE8555C)',
    status: 'Pending Review',
  },
  {
    id: 'inv-3',
    fileName: 'LEN_MENG_LMIV260004.pdf',
    fileType: 'PDF',
    fileSize: '890 KB',
    pageCount: 3,
    packetSummary: '3 pages: Tax Invoice + Delivery Order + Works Order',
    uploadDate: '06 Jan 2026',
    uploadTime: '11:08 AM',
    uploadedBy: 'Sim Wei Poh',
    invoiceNumber: 'LMIV260004',
    invoiceDate: '2026-01-06',
    dueDate: '2026-03-07',
    poNumber: '9050128724',
    doReference: 'LMDO260004 / QA/0599/2025-R1',
    vendorName: 'LEN MENG ENGINEERING & CONSTRUCTION PTE LTD',
    currency: 'SGD',
    subtotal: 4800.0,
    gstRate: 9,
    gstAmount: 432.0,
    amount: 5232.0,
    confidence: 96,
    project: 'CAPEX — Caging & Tooling',
    costCenter: 'CC-4501 CAPEX Fabrication',
    glAccount: '6410 • CAPEX Tools & Fixture Installation',
    lineDescription: 'Caging — Supply & fabrication of template carrier (3 sets)',
    status: 'Pending Review',
  },
  {
    id: 'inv-4',
    fileName: 'LEEDEN_NOX_G2625630-3.pdf',
    fileType: 'PDF',
    fileSize: '1.1 MB',
    pageCount: 4,
    packetSummary: '4 pages: Tax Invoice + 3 Delivery Orders',
    uploadDate: '31 Aug 2026',
    uploadTime: '02:19 PM',
    uploadedBy: 'Florence Kueh',
    invoiceNumber: 'G2625630-3',
    invoiceDate: '2026-08-31',
    dueDate: '2026-09-30',
    poNumber: 'PU064026000622',
    doReference: 'G2625630, G2627031, G2628189',
    vendorName: 'Leeden National Oxygen Ltd',
    currency: 'SGD',
    subtotal: 3150.0,
    gstRate: 9,
    gstAmount: 283.5,
    amount: 3433.5,
    confidence: 97,
    project: 'TG Melt-Shop Operations',
    costCenter: 'CC-4102 Melt-Shop Operations',
    glAccount: '6120 • Industrial Gas & Consumables',
    lineDescription: 'CARBON DIOXIDE 25KG (150 CYL) + Transport Charges',
    status: 'Approved',
  },
  {
    id: 'inv-5',
    fileName: 'JURONG_PORT_GB2600033692.pdf',
    fileType: 'PDF',
    fileSize: '264 KB',
    pageCount: 1,
    packetSummary: '1 page: Tax Invoice (Zero-Rated GST)',
    uploadDate: '31 Aug 2026',
    uploadTime: '09:30 AM',
    uploadedBy: 'Ong Jia Ying',
    invoiceNumber: 'GB2600033692',
    invoiceDate: '2026-08-31',
    dueDate: '2026-09-30',
    poNumber: 'ASN-60883833',
    doReference: 'Voy 2607 · Berth J17',
    vendorName: 'Jurong Port Pte Ltd',
    currency: 'SGD',
    subtotal: 18584.39,
    gstRate: 0,
    gstAmount: 0.0,
    amount: 18584.39,
    confidence: 99,
    project: 'Port & Wharf Handling',
    costCenter: 'CC-4200 Marine & Logistics',
    glAccount: '6240 • Wharfage & Port Handling',
    lineDescription: 'Wharfage/Wharfhandling/General/Local (6,757.96 Ton @ S$2.75)',
    status: 'Approved',
  },
  {
    id: 'inv-6',
    fileName: 'HMB_PRECISION_020141.pdf',
    fileType: 'PDF',
    fileSize: '740 KB',
    pageCount: 3,
    packetSummary: '3 pages: Tax Invoice + Delivery Order + Service Contract',
    uploadDate: '13 Aug 2026',
    uploadTime: '04:55 PM',
    uploadedBy: 'Leow Hui Chan',
    invoiceNumber: '020141',
    invoiceDate: '2026-08-13',
    dueDate: '2026-10-12',
    poNumber: 'CT064026005106',
    doReference: 'DO 21042 · QA/8338/2026',
    vendorName: 'HMB PRECISION ENGINEERING & SERVICES',
    currency: 'SGD',
    subtotal: 540.0,
    gstRate: 9,
    gstAmount: 48.6,
    amount: 588.6,
    confidence: 94,
    project: 'TG Melt-Shop Operations',
    costCenter: 'CC-4102 Melt-Shop Operations',
    glAccount: '6140 • Repair & Maintenance (Mechanical)',
    lineDescription: 'Replacement parts at Hall J Air Receiver (1 Job)',
    status: 'Rejected',
    reviewComment: 'Confirm Hall J completion sign-off chop on DO 21042 before re-submission.',
  },
];

export function loadWorkflowInvoices(): WorkflowInvoiceItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_WORKFLOW_INVOICES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_WORKFLOW_INVOICES;
  } catch {
    return INITIAL_WORKFLOW_INVOICES;
  }
}

export function saveWorkflowInvoices(items: WorkflowInvoiceItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function createExtractedInvoiceFromFile(file: File): WorkflowInvoiceItem {
  const lower = file.name.toLowerCase();
  const isPdf = lower.endsWith('.pdf');
  const sizeKb = Math.max(48, Math.round(file.size / 1024));

  let vendorName = 'SEMGAS SUPPLY PTE. LTD.';
  let project = 'TG Melt-Shop Operations';
  let costCenter = 'CC-4102 Melt-Shop Operations';
  let glAccount = '6120 • Industrial Gas & Consumables';
  let lineDescription = 'Industrial Supply & Consumables';
  let subtotal = 248.0;
  let gstRate = 9;

  if (lower.includes('neoleader') || lower.includes('crane')) {
    vendorName = 'NEOLEADER CRANE PTE. LTD.';
    project = 'Scrap & Logistics Fleet';
    costCenter = 'CC-4310 Scrap & Recycling';
    glAccount = '6310 • Scrap Material & Crane Haulage';
    lineDescription = 'RFS_OP1 Scrap Haulage & Weighing';
    subtotal = 17706.6;
  } else if (lower.includes('jurong')) {
    vendorName = 'Jurong Port Pte Ltd';
    project = 'Port & Wharf Handling';
    costCenter = 'CC-4200 Marine & Logistics';
    glAccount = '6240 • Wharfage & Port Handling';
    lineDescription = 'Wharfage / Wharfhandling / Local';
    subtotal = 18584.39;
    gstRate = 0;
  } else if (lower.includes('leeden')) {
    vendorName = 'Leeden National Oxygen Ltd';
    project = 'TG Melt-Shop Operations';
    costCenter = 'CC-4102 Melt-Shop Operations';
    glAccount = '6120 • Industrial Gas & Consumables';
    lineDescription = 'Carbon Dioxide 25KG + Transport';
    subtotal = 3150.0;
  }

  const gstAmount = +(subtotal * (gstRate / 100)).toFixed(2);
  const amount = +(subtotal + gstAmount).toFixed(2);

  return {
    id: `inv-${Date.now()}`,
    fileName: file.name,
    fileType: isPdf ? 'PDF' : 'IMG',
    fileSize: `${sizeKb} KB`,
    pageCount: isPdf ? 3 : 1,
    packetSummary: isPdf ? '3 pages: Tax Invoice + DO + Supporting Docs' : '1 page: Scanned Bill',
    uploadDate: '25 Nov 2026',
    uploadTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    uploadedBy: 'Admin User',
    invoiceNumber: `INV-${Math.floor(10000 + Math.random() * 89999)}`,
    invoiceDate: '2026-11-25',
    dueDate: '2026-12-25',
    poNumber: `PU064026${Math.floor(1000 + Math.random() * 8999)}`,
    doReference: `DO-${Math.floor(100000 + Math.random() * 899999)}`,
    vendorName,
    currency: 'SGD',
    subtotal,
    gstRate,
    gstAmount,
    amount,
    confidence: isPdf ? 96 : 91,
    project,
    costCenter,
    glAccount,
    lineDescription,
    status: 'Pending Review',
  };
}
