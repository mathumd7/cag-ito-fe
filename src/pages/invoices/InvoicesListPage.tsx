import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { PageContainer } from '../../components/layout/PageContainer';
import { StatCard } from '../../components/common/StatCard';
import { Table, Column } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ConfidenceBadge } from '../../components/invoices/ConfidenceBadge';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { DateInput } from '../../components/common/DateInput';
import { Select } from '../../components/common/Select';
import { useToast } from '../../components/common/ToastContext';
import { invoiceApi, InvoiceFilterParams } from '../../services/api';
import { Invoice } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  FileText,
  UploadCloud,
  Search,
  Eye,
  Edit3,
  XCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Layers,
  Trash2,
  Plus,
  Check,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { cn } from '../../utils/cn';

export interface ExtractedDraft {
  documentId?: string;
  originalFilename?: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  vendorName: string;
  vendorRegNo: string;
  vendorAddress: string;
  vendorEmail?: string;
  vendorPhone?: string;
  bankName?: string;
  bankAccountNumber?: string;
  swiftCode?: string;
  poNumber: string;
  doNumber: string;
  customerName: string;
  currency: string;
  paymentTerms: string;
  discount: number;
  freight: number;
  confidence: number;
  lineItems: Array<{
    lineNumber: number;
    description: string;
    grade?: string;
    specification?: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    amount: number;
  }>;
}

export interface ExtraFieldOption {
  id: string;
  label: string;
  category: string;
  placeholder: string;
}

export const EXTRA_FIELD_OPTIONS: ExtraFieldOption[] = [
  { id: 'vendorRegNo', label: 'Vendor Registration / UEN No.', category: 'Vendor Profile', placeholder: 'e.g. 196100107W' },
  { id: 'vendorAddress', label: 'Vendor Billing Address', category: 'Vendor Profile', placeholder: 'Full registered business address' },
  { id: 'vendorEmail', label: 'Vendor Contact Email', category: 'Vendor Profile', placeholder: 'billing@vendor.com' },
  { id: 'vendorPhone', label: 'Vendor Phone Number', category: 'Vendor Profile', placeholder: '+65 6265 1233' },
  { id: 'bankName', label: 'Bank Name', category: 'Payment & Banking', placeholder: 'e.g. DBS Bank Singapore' },
  { id: 'bankAccountNumber', label: 'Bank Account Number', category: 'Payment & Banking', placeholder: 'e.g. 003-902184-1' },
  { id: 'swiftCode', label: 'SWIFT / BIC Code', category: 'Payment & Banking', placeholder: 'e.g. DBSSSGSG' },
  { id: 'discount', label: 'Discount Amount', category: 'Commercials', placeholder: '0.00' },
  { id: 'freight', label: 'Freight Charges', category: 'Commercials', placeholder: '0.00' },
  { id: 'confidence', label: 'Extraction Quality Score', category: 'Audit & System', placeholder: '0.96' },
];

export const InvoicesListPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || 'ALL');
  const [vendorFilter, setVendorFilter] = useState<string>(searchParams.get('vendor') || 'ALL');
  const [sourceFilter, setSourceFilter] = useState<string>(searchParams.get('source') || 'ALL');
  const [currencyFilter, setCurrencyFilter] = useState<string>(searchParams.get('currency') || 'ALL');

  // Upload & Extraction Modal State
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isSavingApproved, setIsSavingApproved] = useState(false);
  const [extractedDraft, setExtractedDraft] = useState<ExtractedDraft | null>(null);
  const [visibleExtraFields, setVisibleExtraFields] = useState<string[]>([]);
  const [showFieldPicker, setShowFieldPicker] = useState(false);

  // Reject Modal State
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [rejectReason, setRejectReason] = useState('Incorrect Data');
  const [rejectComments, setRejectComments] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchInvoices = async () => {
    setIsLoading(true);
    try {
      const params: InvoiceFilterParams = {
        search: searchQuery,
        status: statusFilter === 'ALL' ? undefined : (statusFilter as any),
        vendor: vendorFilter,
        source: sourceFilter,
        currency: currencyFilter,
        page: currentPage,
        pageSize: 10,
      };

      const res = await invoiceApi.getInvoices(params);
      setInvoices(res.data.items);
      setTotalItems(res.data.total);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error(err);
      showToast('error', 'Failed to load invoices', 'An error occurred while fetching invoice records.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [searchQuery, statusFilter, vendorFilter, sourceFilter, currencyFilter, currentPage]);

  const handleStatusTabClick = (status: string) => {
    setStatusFilter(status);
    setCurrentPage(1);
    if (status === 'ALL') {
      searchParams.delete('status');
    } else {
      searchParams.set('status', status);
    }
    setSearchParams(searchParams);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setVendorFilter('ALL');
    setSourceFilter('ALL');
    setCurrencyFilter('ALL');
    setCurrentPage(1);
    setSearchParams({});
  };

  // Upload & Extraction Handlers
  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const allowed = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/bmp', 'image/tiff'];
    if (!allowed.includes(file.type) && !file.type.startsWith('image/') && !file.name.match(/\.(pdf|png|jpe?g|webp|bmp|tiff)$/i)) {
      showToast('error', 'Unsupported File Format', 'Please upload a PDF, PNG, JPG, JPEG, WEBP, or screenshot image file.');
      return;
    }
    setSelectedFile(file);
    setExtractedDraft(null);
  };

  const handleExtractDocument = async () => {
    if (!selectedFile) return;
    setIsExtracting(true);
    try {
      const res = await invoiceApi.extractInvoice(selectedFile);
      const inv = res.data;
      setExtractedDraft({
        documentId: inv.documentId,
        originalFilename: inv.documentName || selectedFile.name,
        invoiceNumber: inv.invoiceNumber,
        invoiceDate: inv.invoiceDate || new Date().toISOString().split('T')[0],
        dueDate: inv.dueDate || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
        vendorName: inv.vendor.name,
        vendorRegNo: inv.vendor.registrationNumber || '',
        vendorAddress: inv.vendor.address || '',
        vendorEmail: (inv.vendor as any).email || (inv.vendor as any).contactEmail || '',
        vendorPhone: (inv.vendor as any).phone || '',
        bankName: (inv.vendor as any).bankName || '',
        bankAccountNumber: (inv.vendor as any).bankAccountNumber || '',
        swiftCode: (inv.vendor as any).swiftCode || '',
        poNumber: inv.poNumber || '',
        doNumber: inv.doNumber || '',
        customerName: inv.customerName || 'Singapore Infrastructure Development Board',
        currency: inv.currency || 'SGD',
        paymentTerms: inv.paymentTerms || '30 days',
        discount: inv.discount || 0,
        freight: inv.freight || 0,
        confidence: inv.confidence || 0.96,
        lineItems: (inv.lineItems || []).map((li: any, idx: number) => ({
          lineNumber: li.lineNumber || idx + 1,
          description: li.description,
          grade: li.grade || '',
          specification: li.specification || '',
          quantity: li.quantity || 1,
          unit: li.unit || 'MT',
          unitPrice: li.unitPrice || 0,
          amount: li.amount || (li.quantity || 1) * (li.unitPrice || 0),
        })),
      });
      setVisibleExtraFields([]);
      setShowFieldPicker(false);
    } catch (err: any) {
      console.error(err);
      const errorMsg = err?.message || (typeof err === 'string' ? err : 'The document does not have any details');
      if (errorMsg.includes('does not have any details')) {
        showToast('error', 'No Invoice Details Found', 'No invoice details or required fields found in the uploaded file. Please ensure the document is clear and legible.');
      } else {
        showToast('error', 'Extraction Failed', errorMsg);
      }
    } finally {
      setIsExtracting(false);
    }
  };

  const toggleExtraField = (fieldId: string) => {
    setVisibleExtraFields((prev) =>
      prev.includes(fieldId) ? prev.filter((id) => id !== fieldId) : [...prev, fieldId]
    );
  };

  const handleApproveAndSave = async () => {
    if (!extractedDraft) return;
    if (!extractedDraft.invoiceNumber.trim() || !extractedDraft.vendorName.trim()) {
      showToast('error', 'Validation Error', 'Invoice number and Vendor name are mandatory.');
      return;
    }

    setIsSavingApproved(true);
    try {
      await invoiceApi.saveApprovedInvoice({
        documentId: extractedDraft.documentId,
        originalFilename: extractedDraft.originalFilename,
        invoiceNumber: extractedDraft.invoiceNumber,
        invoiceDate: extractedDraft.invoiceDate,
        dueDate: extractedDraft.dueDate,
        vendorName: extractedDraft.vendorName,
        vendorRegNo: extractedDraft.vendorRegNo,
        vendorAddress: extractedDraft.vendorAddress,
        poNumber: extractedDraft.poNumber,
        doNumber: extractedDraft.doNumber,
        customerName: extractedDraft.customerName,
        currency: extractedDraft.currency,
        paymentTerms: extractedDraft.paymentTerms,
        discount: extractedDraft.discount,
        freight: extractedDraft.freight,
        extractionConfidence: extractedDraft.confidence,
        lineItems: extractedDraft.lineItems,
      });

      showToast('success', 'Invoice Saved for Review', `Invoice ${extractedDraft.invoiceNumber} has been saved and queued for manual verification.`);
      setUploadModalOpen(false);
      setSelectedFile(null);
      setExtractedDraft(null);
      handleStatusTabClick('ALL');
      fetchInvoices();
    } catch (err) {
      console.error(err);
      showToast('error', 'Save Failed', 'Could not save invoice to the database.');
    } finally {
      setIsSavingApproved(false);
    }
  };

  const handleUpdateLineItem = (index: number, field: string, value: any) => {
    if (!extractedDraft) return;
    const items = [...extractedDraft.lineItems];
    const item = { ...items[index], [field]: value };
    if (field === 'quantity' || field === 'unitPrice') {
      const qty = Number(field === 'quantity' ? value : item.quantity) || 0;
      const price = Number(field === 'unitPrice' ? value : item.unitPrice) || 0;
      item.amount = Math.round(qty * price * 100) / 100;
    }
    items[index] = item;
    setExtractedDraft({ ...extractedDraft, lineItems: items });
  };

  const handleAddLineItem = () => {
    if (!extractedDraft) return;
    const nextLineNum = extractedDraft.lineItems.length + 1;
    const newItem = {
      lineNumber: nextLineNum,
      description: 'New Material / Service Item',
      grade: '',
      specification: '',
      quantity: 1,
      unit: 'MT',
      unitPrice: 100,
      amount: 100,
    };
    setExtractedDraft({
      ...extractedDraft,
      lineItems: [...extractedDraft.lineItems, newItem],
    });
  };

  const handleRemoveLineItem = (index: number) => {
    if (!extractedDraft || extractedDraft.lineItems.length <= 1) return;
    const items = extractedDraft.lineItems.filter((_, idx) => idx !== index);
    setExtractedDraft({ ...extractedDraft, lineItems: items });
  };

  const handleOpenReject = (invoice: Invoice, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedInvoice(invoice);
    setRejectReason('Incorrect Data');
    setRejectComments('');
    setRejectModalOpen(true);
  };

  const handleConfirmReject = async () => {
    if (!selectedInvoice) return;
    setIsSubmitting(true);
    try {
      await invoiceApi.rejectInvoice(
        selectedInvoice.id,
        `${rejectReason}${rejectComments ? `: ${rejectComments}` : ''}`
      );
      showToast('warning', 'Invoice Rejected', `Invoice ${selectedInvoice.invoiceNumber} was marked as Rejected.`);
      setRejectModalOpen(false);
      fetchInvoices();
    } catch (err) {
      showToast('error', 'Rejection failed', 'Could not reject invoice.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Summary counts
  const pendingCount = invoices.filter((i) => i.processingStatus === 'Pending Review').length;
  const validatedCount = invoices.filter((i) => i.processingStatus === 'Validated').length;
  const processingCount = invoices.filter((i) => i.processingStatus === 'Processing').length;
  const exceptionCount = invoices.filter((i) => i.processingStatus === 'Exception').length;

  const statusTabs = [
    { key: 'ALL', label: 'All Invoices', count: totalItems },
    { key: 'Pending Review', label: 'Pending Review', count: statusFilter === 'Pending Review' ? totalItems : pendingCount, badgeColor: 'bg-amber-500/15 text-amber-600 border-amber-200' },
    { key: 'Validated', label: 'Validated', count: statusFilter === 'Validated' ? totalItems : validatedCount, badgeColor: 'bg-emerald-500/15 text-emerald-600 border-emerald-200' },
    { key: 'Processing', label: 'Processing', count: statusFilter === 'Processing' ? totalItems : processingCount, badgeColor: 'bg-blue-500/15 text-blue-600 border-blue-200' },
    { key: 'Exception', label: 'Exceptions', count: statusFilter === 'Exception' ? totalItems : exceptionCount, badgeColor: 'bg-rose-500/15 text-rose-600 border-rose-200' },
  ];

  const columns: Column<Invoice>[] = [
    {
      header: 'Invoice #',
      accessorKey: 'invoiceNumber',
      className: 'whitespace-nowrap min-w-[150px]',
      cell: (row) => (
        <div>
          <div className="font-mono font-bold text-slate-900 hover:text-brand-600 transition-colors">{row.invoiceNumber}</div>
          <div className="text-[10px] text-slate-400 font-mono">ID: {row.id.slice(0, 10)}...</div>
        </div>
      ),
    },
    {
      header: 'Vendor',
      className: 'min-w-[200px]',
      cell: (row) => (
        <div>
          <div className="font-semibold text-slate-800 truncate max-w-[220px]">{row.vendor.name}</div>
          <div className="text-[10px] text-slate-400 font-mono">Reg: {row.vendor.registrationNumber}</div>
        </div>
      ),
    },
    {
      header: 'Date',
      className: 'whitespace-nowrap min-w-[120px]',
      cell: (row) => (
        <div className="font-mono text-xs text-slate-600 space-y-0.5">
          <div className="font-medium text-slate-800">{formatDate(row.invoiceDate)}</div>
          <div className="text-[10px] text-slate-400">Due: {formatDate(row.dueDate)}</div>
        </div>
      ),
    },
    {
      header: 'PO / DO Number',
      className: 'whitespace-nowrap min-w-[140px]',
      cell: (row) => (
        <div className="font-mono text-[11px] text-slate-600 space-y-0.5">
          <div>PO: <strong className="text-slate-800">{row.poNumber}</strong></div>
          <div>DO: <span className="text-slate-500">{row.doNumber}</span></div>
        </div>
      ),
    },
    {
      header: 'Amount',
      headerClassName: 'text-right',
      className: 'text-right whitespace-nowrap min-w-[110px]',
      cell: (row) => (
        <div className="font-mono font-bold text-slate-900 text-sm">
          {formatCurrency(row.totalAmount, row.currency)}
        </div>
      ),
    },
    {
      header: 'Source',
      headerClassName: 'text-center',
      className: 'text-center whitespace-nowrap min-w-[130px]',
      cell: (row) => (
        <span className="text-[11px] font-medium text-slate-600 px-2 py-1 rounded-md bg-slate-100 border border-slate-200 inline-flex items-center justify-center min-w-[112px] w-[114px] h-6.5 whitespace-nowrap select-none">
          {row.source}
        </span>
      ),
    },
    {
      header: 'Confidence',
      headerClassName: 'text-center',
      className: 'text-center whitespace-nowrap min-w-[100px]',
      cell: (row) => <ConfidenceBadge confidence={row.confidence} size="sm" showLabel={false} />,
    },
    {
      header: 'Status',
      headerClassName: 'text-center',
      className: 'text-center whitespace-nowrap min-w-[130px]',
      cell: (row) => <StatusBadge status={row.processingStatus} size="sm" />,
    },
    {
      header: 'Actions',
      headerClassName: 'text-center',
      className: 'text-center whitespace-nowrap min-w-[120px]',
      cell: (row) => {
        const isFinalized = row.processingStatus === 'Validated' || row.processingStatus === 'Rejected';

        return (
          <div className="flex items-center justify-center gap-1.5 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="sm"
              className="p-1 h-7 w-7 text-slate-500 hover:text-brand-600 hover:bg-slate-100 rounded-lg shrink-0"
              onClick={() => navigate(`/invoices/${row.id}`)}
              title="View Details"
            >
              <Eye className="w-3.5 h-3.5" />
            </Button>
            {!isFinalized && (
              <>
                <Button
                  variant={row.processingStatus === 'Pending Review' ? 'primary' : 'outline'}
                  size="sm"
                  leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                  className="h-7 text-xs px-2.5 shadow-sm shrink-0 whitespace-nowrap"
                  onClick={() => navigate(`/invoices/${row.id}/review`)}
                  title="Review & Verify"
                >
                  Review
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-1 h-7 w-7 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg shrink-0"
                  onClick={(e) => handleOpenReject(row, e)}
                  title="Reject Invoice"
                >
                  <XCircle className="w-3.5 h-3.5" />
                </Button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <PageContainer maxWidth="wide">
      <PageHeader
        title="Invoice Processing"
        subtitle="Manage, upload, review, and verify vendor invoices processed through manual upload, email attachments, and API ingestion."
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<UploadCloud className="w-4 h-4" />}
            onClick={() => setUploadModalOpen(true)}
          >
            Upload Invoice
          </Button>
        }
      />

      {/* KPI Cards (Clickable for Instant Filtering) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-5">
        <div className="cursor-pointer transition-transform hover:-translate-y-0.5" onClick={() => handleStatusTabClick('ALL')}>
          <StatCard
            label="Total Invoices"
            value={totalItems}
            icon={<FileText className="w-4 h-4 text-brand-600" />}
            iconBg="bg-brand-50"
            className={statusFilter === 'ALL' ? 'ring-2 ring-brand-600 shadow-md' : ''}
          />
        </div>
        <div className="cursor-pointer transition-transform hover:-translate-y-0.5" onClick={() => handleStatusTabClick('Pending Review')}>
          <StatCard
            label="Pending Review"
            value={pendingCount}
            icon={<Clock className="w-4 h-4 text-amber-600" />}
            iconBg="bg-amber-50"
            className={statusFilter === 'Pending Review' ? 'ring-2 ring-amber-500 shadow-md' : ''}
          />
        </div>
        <div className="cursor-pointer transition-transform hover:-translate-y-0.5" onClick={() => handleStatusTabClick('Validated')}>
          <StatCard
            label="Validated"
            value={validatedCount}
            icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
            iconBg="bg-emerald-50"
            className={statusFilter === 'Validated' ? 'ring-2 ring-emerald-500 shadow-md' : ''}
          />
        </div>
        <div className="cursor-pointer transition-transform hover:-translate-y-0.5" onClick={() => handleStatusTabClick('Processing')}>
          <StatCard
            label="Processing"
            value={processingCount}
            icon={<Clock className="w-4 h-4 text-purple-600" />}
            iconBg="bg-purple-50"
            className={statusFilter === 'Processing' ? 'ring-2 ring-purple-500 shadow-md' : ''}
          />
        </div>
        <div className="cursor-pointer transition-transform hover:-translate-y-0.5" onClick={() => handleStatusTabClick('Exception')}>
          <StatCard
            label="Exceptions"
            value={exceptionCount}
            icon={<AlertTriangle className="w-4 h-4 text-rose-600" />}
            iconBg="bg-rose-50"
            className={statusFilter === 'Exception' ? 'ring-2 ring-rose-500 shadow-md' : ''}
          />
        </div>
      </div>

      {/* Unified Status Tabs Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eee7db] pb-3 mb-4">
        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
          {statusTabs.map((tab) => {
            const isActive = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleStatusTabClick(tab.key)}
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                  isActive
                    ? 'bg-[#24062f] text-white shadow-sm ring-1 ring-purple-900/30 font-semibold'
                    : 'bg-white text-slate-700 hover:bg-warm-100 border border-[#eee7db]'
                )}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={cn(
                      'px-1.5 py-0.2 rounded-full text-[10px] font-bold',
                      isActive ? 'bg-white/20 text-white' : tab.badgeColor || 'bg-warm-100 text-slate-700'
                    )}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Showing <strong className="text-slate-800">{invoices.length}</strong> of {totalItems} invoices
        </div>
      </div>

      {/* Search & Secondary Filter Toolbar */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-card mb-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {/* Search */}
          <div className="lg:col-span-2">
            <Input
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              leftIcon={<Search className="w-4 h-4 text-slate-400" />}
            />
          </div>

          {/* Vendor Filter */}
          <Select
            value={vendorFilter}
            onChange={(e) => {
              setVendorFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={[
              { value: 'ALL', label: 'All Vendors' },
              { value: 'NatSteel Holdings Pte Ltd', label: 'NatSteel Holdings' },
              { value: 'Keppel Logistics Ltd', label: 'Keppel Logistics' },
              { value: 'Sembcorp Marine Industrial', label: 'Sembcorp Marine' },
              { value: 'YCH Supply Chain Group', label: 'YCH Supply Chain' },
              { value: 'Singapore Telecommunications Ltd', label: 'Singtel' },
              { value: 'Jurong Port Logistics Hub', label: 'Jurong Port' },
            ]}
          />

          {/* Source Filter */}
          <Select
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={[
              { value: 'ALL', label: 'All Ingestion Sources' },
              { value: 'Manual Upload', label: 'Manual Upload' },
              { value: 'Email Attachment', label: 'Email Attachment' },
              { value: 'API', label: 'API Gateway' },
            ]}
          />

          {/* Currency Filter */}
          <Select
            value={currencyFilter}
            onChange={(e) => {
              setCurrencyFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={[
              { value: 'ALL', label: 'All Currencies' },
              { value: 'SGD', label: 'SGD (S$)' },
              { value: 'USD', label: 'USD ($)' },
              { value: 'EUR', label: 'EUR (€)' },
            ]}
          />

          {/* Reset button */}
          <div className="flex items-center">
            <Button
              variant="outline"
              size="md"
              className="w-full text-xs text-slate-600 hover:text-slate-900"
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={handleResetFilters}
            >
              Reset
            </Button>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <Table
        columns={columns}
        data={invoices}
        isLoading={isLoading}
        emptyText="No invoices found matching your criteria"
        emptySubtext="Try selecting another status tab or clearing your filters."
        onRowClick={(row) => navigate(`/invoices/${row.id}`)}
        page={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        onPageChange={setCurrentPage}
      />

      {/* ============================================================ */}
      {/* Upload & Staged Extraction Verification Modal */}
      {/* ============================================================ */}
      <Modal
        isOpen={uploadModalOpen}
        onClose={() => {
          if (!isExtracting && !isSavingApproved) {
            setUploadModalOpen(false);
            setSelectedFile(null);
            setExtractedDraft(null);
          }
        }}
        title={
          extractedDraft ? (
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-600" />
              <span>Review & Verify Extracted Invoice</span>
            </div>
          ) : (
            'Upload Vendor Invoice Document'
          )
        }
        description={
          extractedDraft
            ? 'Review the OCR extracted fields, edit any line items or values, and approve to store in the database.'
            : 'Select or drag and drop a PDF or image invoice. The system will extract all fields for your verification before saving.'
        }
        maxWidth={extractedDraft ? '4xl' : 'lg'}
        footer={
          !extractedDraft ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setUploadModalOpen(false);
                  setSelectedFile(null);
                }}
                disabled={isExtracting}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Sparkles className="w-4 h-4" />}
                onClick={handleExtractDocument}
                disabled={!selectedFile}
                isLoading={isExtracting}
              >
                {isExtracting ? 'Extracting Data...' : 'Extract Document Data'}
              </Button>
            </>
          ) : (
            <div className="flex items-center justify-between w-full">
              <Button
                variant="outline"
                size="sm"
                className="text-slate-600 hover:text-rose-600 hover:bg-rose-50 border-slate-300"
                onClick={() => {
                  setExtractedDraft(null);
                  setSelectedFile(null);
                }}
                disabled={isSavingApproved}
              >
                Discard / Re-upload
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setUploadModalOpen(false);
                    setSelectedFile(null);
                    setExtractedDraft(null);
                  }}
                  disabled={isSavingApproved}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Check className="w-4 h-4" />}
                  onClick={handleApproveAndSave}
                  isLoading={isSavingApproved}
                  className="bg-brand-600 hover:bg-brand-700 text-white shadow-sm"
                >
                  Save for Review
                </Button>
              </div>
            </div>
          )
        }
      >
        <div className="space-y-4">
          {!extractedDraft ? (
            <>
              {/* Dropzone Area */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFileSelect(e.dataTransfer.files);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200',
                  isDragging
                    ? 'border-brand-500 bg-brand-500/5 ring-4 ring-brand-500/10'
                    : selectedFile
                    ? 'border-emerald-400 bg-emerald-500/5'
                    : 'border-slate-300 hover:border-brand-400 hover:bg-slate-50'
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.bmp,.tiff,image/*"
                  onChange={(e) => handleFileSelect(e.target.files)}
                />

                <div className="w-14 h-14 mx-auto rounded-full bg-brand-50 flex items-center justify-center text-brand-600 mb-3 shadow-inner">
                  <UploadCloud className="w-7 h-7" />
                </div>

                {selectedFile ? (
                  <div>
                    {selectedFile.type.startsWith('image/') && (
                      <div className="mb-2 max-w-[220px] max-h-[140px] mx-auto overflow-hidden rounded-lg border border-slate-200 shadow-sm bg-slate-50">
                        <img
                          src={URL.createObjectURL(selectedFile)}
                          alt="Invoice Preview"
                          className="w-full h-full object-contain max-h-[140px]"
                        />
                      </div>
                    )}
                    <p className="text-sm font-semibold text-emerald-700">{selectedFile.name}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for OCR extraction
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFile(null);
                      }}
                      className="mt-2 text-xs text-rose-600 hover:underline flex items-center justify-center gap-1 mx-auto font-medium"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove File
                    </button>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Click to upload or drag and drop invoice
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      PDF, PNG, JPG, Screenshots & Photos up to 25MB (e.g., NatSteel, Keppel, Sembcorp)
                    </p>
                  </div>
                )}
              </div>

              {/* Sample Quick Demo Files (Disabled - Upload real documents only)
              {!selectedFile && (
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold text-slate-500">
                    Quick Demo Invoices
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const mockFile = new File(['mock content'], 'NS-INV-2026-00125_NatSteel.pdf', {
                          type: 'application/pdf',
                        });
                        setSelectedFile(mockFile);
                      }}
                      className="p-2.5 rounded-lg border border-slate-200 hover:border-brand-300 hover:bg-brand-50/40 text-left transition-all text-xs flex items-center justify-between"
                    >
                      <div>
                        <div className="font-semibold text-slate-800">NatSteel Holdings</div>
                        <div className="text-[10px] text-slate-500">Rebar & Wire Rods • 9% GST</div>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-brand-600">$27,032.00</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const mockFile = new File(['mock content'], 'KEP-INV-2026_Keppel_Logistics.pdf', {
                          type: 'application/pdf',
                        });
                        setSelectedFile(mockFile);
                      }}
                      className="p-2.5 rounded-lg border border-slate-200 hover:border-brand-300 hover:bg-brand-50/40 text-left transition-all text-xs flex items-center justify-between"
                    >
                      <div>
                        <div className="font-semibold text-slate-800">Keppel Logistics</div>
                        <div className="text-[10px] text-slate-500">Heavy Cargo Freight Haulage</div>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-brand-600">$15,805.00</span>
                    </button>
                  </div>
                </div>
              )} */}
            </>
          ) : (
            /* ============================================================ */
            /* Interactive Verification & Edit Form (Staged Before Save)    */
            /* ============================================================ */
            <div className="space-y-5">
              {/* Extraction Banner */}
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-300/60 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center font-bold">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">
                      AI OCR Extraction Quality: {Math.round(extractedDraft.confidence * 100)}%
                    </h4>
                    <p className="text-slate-600 text-[11px]">
                      File: <strong>{extractedDraft.originalFilename}</strong> &bull; <span className="text-amber-800 font-semibold">Not saved in database yet</span>
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-white border border-amber-300 text-amber-900 font-semibold text-[11px] shadow-sm">
                  Pending Verification
                </span>
              </div>

              {/* Invoice Details Section */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                    <FileText className="w-4 h-4 text-brand-600" />
                    <span>Invoice Details</span>
                  </div>

                  {/* Configurable Add Extra Fields Dropdown */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowFieldPicker(!showFieldPicker)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100/80 border border-brand-200 rounded-lg transition-colors shadow-2xs"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>+ Add / Show Extra Fields</span>
                      {visibleExtraFields.length > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full bg-brand-600 text-white text-[10px] font-bold">
                          {visibleExtraFields.length}
                        </span>
                      )}
                    </button>

                    {showFieldPicker && (
                      <div className="absolute right-0 mt-1.5 w-72 bg-white rounded-xl shadow-xl border border-slate-200 z-30 p-2.5 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between px-1 pb-1.5 border-b border-slate-100">
                          <span className="font-bold text-slate-800">Extracted Available Fields</span>
                          <button
                            type="button"
                            onClick={() => setShowFieldPicker(false)}
                            className="text-slate-400 hover:text-slate-600 p-0.5 rounded"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-[10px] text-slate-500 px-1">
                          Select extra fields extracted from the file to display & edit:
                        </p>
                        <div className="max-h-56 overflow-y-auto space-y-1 pt-1">
                          {EXTRA_FIELD_OPTIONS.map((field) => {
                            const isSelected = visibleExtraFields.includes(field.id);
                            return (
                              <button
                                key={field.id}
                                type="button"
                                onClick={() => toggleExtraField(field.id)}
                                className={cn(
                                  "w-full flex items-center justify-between p-2 rounded-lg text-left text-xs transition-colors",
                                  isSelected
                                    ? "bg-brand-50 text-brand-900 font-semibold border border-brand-200"
                                    : "hover:bg-slate-100/70 text-slate-700"
                                )}
                              >
                                <div>
                                  <div className="font-medium text-slate-800">{field.label}</div>
                                  <div className="text-[10px] text-slate-500">{field.category}</div>
                                </div>
                                {isSelected ? (
                                  <Check className="w-4 h-4 text-brand-600 shrink-0" />
                                ) : (
                                  <Plus className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Row 1: Core Parties & Invoice Identifier */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Vendor Name <span className="text-rose-500">*</span>
                    </label>
                    <Input
                      value={extractedDraft.vendorName}
                      onChange={(e) => setExtractedDraft({ ...extractedDraft, vendorName: e.target.value })}
                      placeholder="e.g. NatSteel Holdings Pte Ltd"
                      className="bg-white font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Customer Name
                    </label>
                    <Input
                      value={extractedDraft.customerName}
                      onChange={(e) => setExtractedDraft({ ...extractedDraft, customerName: e.target.value })}
                      placeholder="e.g. ABC Construction Pte Ltd"
                      className="bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Invoice Number <span className="text-rose-500">*</span>
                    </label>
                    <Input
                      value={extractedDraft.invoiceNumber}
                      onChange={(e) => setExtractedDraft({ ...extractedDraft, invoiceNumber: e.target.value })}
                      placeholder="e.g. NS-INV-2026-00125"
                      className="bg-white font-mono font-bold"
                    />
                  </div>
                </div>

                {/* Row 2: Dates and Order References */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                  <DateInput
                    label="Invoice Date"
                    value={extractedDraft.invoiceDate}
                    onChange={(e) => setExtractedDraft({ ...extractedDraft, invoiceDate: e.target.value })}
                  />
                  <DateInput
                    label="Due Date"
                    value={extractedDraft.dueDate}
                    onChange={(e) => setExtractedDraft({ ...extractedDraft, dueDate: e.target.value })}
                  />
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Purchase Order Number
                    </label>
                    <Input
                      value={extractedDraft.poNumber}
                      onChange={(e) => setExtractedDraft({ ...extractedDraft, poNumber: e.target.value })}
                      placeholder="e.g. PO-2026-00458"
                      className="bg-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Delivery Order Number
                    </label>
                    <Input
                      value={extractedDraft.doNumber}
                      onChange={(e) => setExtractedDraft({ ...extractedDraft, doNumber: e.target.value })}
                      placeholder="e.g. DO-2026-00891"
                      className="bg-white font-mono"
                    />
                  </div>
                </div>

                {/* Row 3: Commercial & Payment Terms */}
                <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 text-xs pt-1">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Currency
                    </label>
                    <Select
                      value={extractedDraft.currency}
                      onChange={(e) => setExtractedDraft({ ...extractedDraft, currency: e.target.value })}
                      options={[
                        { value: 'SGD', label: 'SGD - Singapore Dollar' },
                        { value: 'USD', label: 'USD - US Dollar' },
                        { value: 'EUR', label: 'EUR - Euro' },
                        { value: 'GBP', label: 'GBP - British Pound' },
                      ]}
                      className="bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Payment Terms
                    </label>
                    <Input
                      value={extractedDraft.paymentTerms}
                      onChange={(e) => setExtractedDraft({ ...extractedDraft, paymentTerms: e.target.value })}
                      placeholder="e.g. 30 days"
                      className="bg-white"
                    />
                  </div>
                </div>

                {/* Optional Selected Extra Extracted Fields */}
                {visibleExtraFields.length > 0 && (
                  <div className="pt-3 mt-3 border-t border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                      <span>Additional Extracted Fields ({visibleExtraFields.length})</span>
                      <button
                        type="button"
                        onClick={() => setVisibleExtraFields([])}
                        className="text-slate-400 hover:text-rose-600 font-normal"
                      >
                        Hide all extra fields
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                      {visibleExtraFields.includes('vendorRegNo') && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-[11px] font-semibold text-slate-700">
                              Registration / UEN No.
                            </label>
                            <button
                              type="button"
                              onClick={() => toggleExtraField('vendorRegNo')}
                              className="text-slate-400 hover:text-rose-500 text-[10px]"
                              title="Hide field"
                            >
                              ✕
                            </button>
                          </div>
                          <Input
                            value={extractedDraft.vendorRegNo}
                            onChange={(e) => setExtractedDraft({ ...extractedDraft, vendorRegNo: e.target.value })}
                            placeholder="e.g. 196100107W"
                            className="bg-white"
                          />
                        </div>
                      )}

                      {visibleExtraFields.includes('vendorAddress') && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-[11px] font-semibold text-slate-700">
                              Vendor Billing Address
                            </label>
                            <button
                              type="button"
                              onClick={() => toggleExtraField('vendorAddress')}
                              className="text-slate-400 hover:text-rose-500 text-[10px]"
                              title="Hide field"
                            >
                              ✕
                            </button>
                          </div>
                          <Input
                            value={extractedDraft.vendorAddress}
                            onChange={(e) => setExtractedDraft({ ...extractedDraft, vendorAddress: e.target.value })}
                            placeholder="Full registered address"
                            className="bg-white"
                          />
                        </div>
                      )}

                      {visibleExtraFields.includes('vendorEmail') && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-[11px] font-semibold text-slate-700">
                              Vendor Email
                            </label>
                            <button
                              type="button"
                              onClick={() => toggleExtraField('vendorEmail')}
                              className="text-slate-400 hover:text-rose-500 text-[10px]"
                              title="Hide field"
                            >
                              ✕
                            </button>
                          </div>
                          <Input
                            value={extractedDraft.vendorEmail || ''}
                            onChange={(e) => setExtractedDraft({ ...extractedDraft, vendorEmail: e.target.value })}
                            placeholder="billing@vendor.com"
                            className="bg-white"
                          />
                        </div>
                      )}

                      {visibleExtraFields.includes('vendorPhone') && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-[11px] font-semibold text-slate-700">
                              Vendor Phone
                            </label>
                            <button
                              type="button"
                              onClick={() => toggleExtraField('vendorPhone')}
                              className="text-slate-400 hover:text-rose-500 text-[10px]"
                              title="Hide field"
                            >
                              ✕
                            </button>
                          </div>
                          <Input
                            value={extractedDraft.vendorPhone || ''}
                            onChange={(e) => setExtractedDraft({ ...extractedDraft, vendorPhone: e.target.value })}
                            placeholder="+65 6265 1233"
                            className="bg-white"
                          />
                        </div>
                      )}

                      {visibleExtraFields.includes('bankName') && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-[11px] font-semibold text-slate-700">
                              Bank Name
                            </label>
                            <button
                              type="button"
                              onClick={() => toggleExtraField('bankName')}
                              className="text-slate-400 hover:text-rose-500 text-[10px]"
                              title="Hide field"
                            >
                              ✕
                            </button>
                          </div>
                          <Input
                            value={extractedDraft.bankName || ''}
                            onChange={(e) => setExtractedDraft({ ...extractedDraft, bankName: e.target.value })}
                            placeholder="e.g. DBS Bank Singapore"
                            className="bg-white"
                          />
                        </div>
                      )}

                      {visibleExtraFields.includes('bankAccountNumber') && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-[11px] font-semibold text-slate-700">
                              Bank Account Number
                            </label>
                            <button
                              type="button"
                              onClick={() => toggleExtraField('bankAccountNumber')}
                              className="text-slate-400 hover:text-rose-500 text-[10px]"
                              title="Hide field"
                            >
                              ✕
                            </button>
                          </div>
                          <Input
                            value={extractedDraft.bankAccountNumber || ''}
                            onChange={(e) => setExtractedDraft({ ...extractedDraft, bankAccountNumber: e.target.value })}
                            placeholder="e.g. 003-902184-1"
                            className="bg-white font-mono"
                          />
                        </div>
                      )}

                      {visibleExtraFields.includes('swiftCode') && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-[11px] font-semibold text-slate-700">
                              SWIFT / BIC Code
                            </label>
                            <button
                              type="button"
                              onClick={() => toggleExtraField('swiftCode')}
                              className="text-slate-400 hover:text-rose-500 text-[10px]"
                              title="Hide field"
                            >
                              ✕
                            </button>
                          </div>
                          <Input
                            value={extractedDraft.swiftCode || ''}
                            onChange={(e) => setExtractedDraft({ ...extractedDraft, swiftCode: e.target.value })}
                            placeholder="e.g. DBSSSGSG"
                            className="bg-white font-mono"
                          />
                        </div>
                      )}

                      {visibleExtraFields.includes('discount') && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-[11px] font-semibold text-slate-700">
                              Discount Amount ($)
                            </label>
                            <button
                              type="button"
                              onClick={() => toggleExtraField('discount')}
                              className="text-slate-400 hover:text-rose-500 text-[10px]"
                              title="Hide field"
                            >
                              ✕
                            </button>
                          </div>
                          <Input
                            type="number"
                            step="any"
                            value={extractedDraft.discount}
                            onChange={(e) => setExtractedDraft({ ...extractedDraft, discount: parseFloat(e.target.value) || 0 })}
                            placeholder="0.00"
                            className="bg-white font-mono"
                          />
                        </div>
                      )}

                      {visibleExtraFields.includes('freight') && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-[11px] font-semibold text-slate-700">
                              Freight / Shipping ($)
                            </label>
                            <button
                              type="button"
                              onClick={() => toggleExtraField('freight')}
                              className="text-slate-400 hover:text-rose-500 text-[10px]"
                              title="Hide field"
                            >
                              ✕
                            </button>
                          </div>
                          <Input
                            type="number"
                            step="any"
                            value={extractedDraft.freight}
                            onChange={(e) => setExtractedDraft({ ...extractedDraft, freight: parseFloat(e.target.value) || 0 })}
                            placeholder="0.00"
                            className="bg-white font-mono"
                          />
                        </div>
                      )}

                      {visibleExtraFields.includes('confidence') && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-[11px] font-semibold text-slate-700">
                              Extraction Quality Score
                            </label>
                            <button
                              type="button"
                              onClick={() => toggleExtraField('confidence')}
                              className="text-slate-400 hover:text-rose-500 text-[10px]"
                              title="Hide field"
                            >
                              ✕
                            </button>
                          </div>
                          <Input
                            value={`${Math.round(extractedDraft.confidence * 100)}% Confidence`}
                            disabled
                            className="bg-slate-100 font-semibold text-slate-600"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Line Items Table */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                    <Layers className="w-4 h-4 text-brand-600" />
                    <span>Extracted Line Items ({extractedDraft.lineItems.length})</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs text-brand-600 hover:text-brand-700 hover:bg-brand-50"
                    leftIcon={<Plus className="w-3.5 h-3.5" />}
                    onClick={handleAddLineItem}
                  >
                    Add Item
                  </Button>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                  <div className="overflow-x-auto max-h-56">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead className="bg-slate-100/90 text-slate-700 font-semibold border-b border-slate-200 sticky top-0 z-10">
                        <tr className="divide-x divide-slate-200">
                          <th className="p-2 w-10 text-center">#</th>
                          <th className="p-2 min-w-[200px]">Description</th>
                          <th className="p-2 min-w-[140px]">Grade / Spec</th>
                          <th className="p-2 w-24 text-right">Qty</th>
                          <th className="p-2 w-20 text-center">Unit</th>
                          <th className="p-2 w-28 text-right">Price ($)</th>
                          <th className="p-2 w-28 text-right">Amount ($)</th>
                          <th className="p-2 w-12 text-center"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {extractedDraft.lineItems.map((item, idx) => (
                          <tr key={idx} className="divide-x divide-slate-200 hover:bg-slate-50/60">
                            <td className="p-1.5 text-center font-mono text-slate-400 font-medium">
                              {idx + 1}
                            </td>
                            <td className="p-1.5">
                              <input
                                type="text"
                                value={item.description}
                                onChange={(e) => handleUpdateLineItem(idx, 'description', e.target.value)}
                                className="w-full p-1 text-xs border border-slate-200 rounded focus:ring-1 focus:ring-brand-500 focus:outline-none"
                              />
                            </td>
                            <td className="p-1.5">
                              <input
                                type="text"
                                value={item.grade || ''}
                                onChange={(e) => handleUpdateLineItem(idx, 'grade', e.target.value)}
                                placeholder="Spec / Grade"
                                className="w-full p-1 text-xs border border-slate-200 rounded focus:ring-1 focus:ring-brand-500 focus:outline-none"
                              />
                            </td>
                            <td className="p-1.5">
                              <input
                                type="number"
                                step="any"
                                min="0"
                                value={item.quantity}
                                onChange={(e) => handleUpdateLineItem(idx, 'quantity', e.target.value)}
                                className="w-full p-1 text-xs text-right font-mono border border-slate-200 rounded focus:ring-1 focus:ring-brand-500 focus:outline-none"
                              />
                            </td>
                            <td className="p-1.5">
                              <input
                                type="text"
                                value={item.unit}
                                onChange={(e) => handleUpdateLineItem(idx, 'unit', e.target.value)}
                                className="w-full p-1 text-xs text-center border border-slate-200 rounded focus:ring-1 focus:ring-brand-500 focus:outline-none"
                              />
                            </td>
                            <td className="p-1.5">
                              <input
                                type="number"
                                step="any"
                                min="0"
                                value={item.unitPrice}
                                onChange={(e) => handleUpdateLineItem(idx, 'unitPrice', e.target.value)}
                                className="w-full p-1 text-xs text-right font-mono font-medium border border-slate-200 rounded focus:ring-1 focus:ring-brand-500 focus:outline-none"
                              />
                            </td>
                            <td className="p-1.5 text-right font-mono font-bold text-slate-800">
                              ${item.amount.toFixed(2)}
                            </td>
                            <td className="p-1.5 text-center">
                              {extractedDraft.lineItems.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveLineItem(idx)}
                                  className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                                  title="Delete Line"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Real-time Recalculated Financial Totals */}
                {(() => {
                  const draftSubtotal = extractedDraft.lineItems.reduce((acc, it) => acc + (it.amount || 0), 0);
                  const draftGst = Math.round(draftSubtotal * 0.09 * 100) / 100;
                  const draftTotal = Math.round((draftSubtotal + draftGst) * 100) / 100;
                  return (
                    <div className="flex justify-end pt-2">
                      <div className="w-72 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1 text-xs font-mono">
                        <div className="flex justify-between text-slate-600">
                          <span>Subtotal:</span>
                          <span>{formatCurrency(draftSubtotal, extractedDraft.currency)}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>GST (9%):</span>
                          <span>{formatCurrency(draftGst, extractedDraft.currency)}</span>
                        </div>
                        <div className="flex justify-between text-sm font-bold text-slate-900 pt-1.5 border-t border-slate-200">
                          <span>Total Amount:</span>
                          <span className="text-brand-700">{formatCurrency(draftTotal, extractedDraft.currency)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Reject Invoice Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title={`Reject Invoice: ${selectedInvoice?.invoiceNumber}`}
        description="Please select a business justification reason for rejecting this document."
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRejectModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleConfirmReject}
              isLoading={isSubmitting}
            >
              Reject Invoice
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select
            label="Rejection Reason"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            options={[
              { value: 'Incorrect Data', label: 'Incorrect Data / Line Item Calculation Error' },
              { value: 'Duplicate Invoice', label: 'Duplicate Invoice in Ledger' },
              { value: 'Invalid Invoice', label: 'Invalid / Unrecognized Invoice Format' },
              { value: 'PO Mismatch', label: 'PO Mismatch / Price Exceeds Authorized Amount' },
              { value: 'DO Mismatch', label: 'DO Mismatch / Missing Delivery Confirmation' },
              { value: 'Other', label: 'Other Business Discrepancy' },
            ]}
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Additional Audit Comments (Optional)
            </label>
            <textarea
              rows={3}
              value={rejectComments}
              onChange={(e) => setRejectComments(e.target.value)}
              placeholder="Provide context for accounts payable and vendor notification..."
              className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-slate-900"
            />
          </div>
        </div>
      </Modal>
    </PageContainer>
  );
};
