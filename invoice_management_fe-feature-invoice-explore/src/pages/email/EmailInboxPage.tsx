import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { PageContainer } from '../../components/layout/PageContainer';
import { StatCard } from '../../components/common/StatCard';
import { Tabs } from '../../components/common/Tabs';
import { Table, Column } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Input } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../components/common/ToastContext';
import { emailApi } from '../../services/api';
import { Email } from '../../types';
import { formatDateTime } from '../../utils/formatters';
import {
  Mail,
  Paperclip,
  Search,
  RefreshCw,
  Play,
  Eye,
  CheckCircle2,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '../../utils/cn';

export const EmailInboxPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [emails, setEmails] = useState<Email[]>([]);
  const [activeTab, setActiveTab] = useState('inbox');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Processing state
  const [processingEmail, setProcessingEmail] = useState<Email | null>(null);
  const [processingModalOpen, setProcessingModalOpen] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);

  const fetchEmails = async () => {
    setIsLoading(true);
    try {
      const res = await emailApi.getEmails({ search: searchQuery });
      setEmails(res.data);
    } catch (err) {
      console.error(err);
      showToast('error', 'Sync Failed', 'Could not sync with mailbox repository.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEmails();
  }, [searchQuery]);

  const handleProcessAttachment = async (email: Email, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!email.attachments || email.attachments.length === 0) return;
    setProcessingEmail(email);
    setProcessingModalOpen(true);
    setProcessingStep(0);

    const steps = [
      'Reading Email & Validating Sender Signature',
      'Downloading Vector Attachment Stream',
      'Executing OCR Table & Header Parsing',
      'Extracting Line Items & Calculating GST',
      'Generating Draft Review Console',
    ];

    for (let i = 0; i < steps.length; i++) {
      setProcessingStep(i);
      await new Promise((r) => setTimeout(r, 400));
    }

    try {
      const res = await emailApi.processEmailAttachment(email.id, email.attachments[0].id);
      showToast('success', 'Attachment Processed', `Invoice ${email.invoiceNumber || 'NS-INV-2026-00125'} parsed. Navigating to common Review console.`);
      setProcessingModalOpen(false);
      navigate(`/invoices/${res.data.invoiceId}/review`);
    } catch (err) {
      showToast('error', 'Processing Failed', 'Could not process attachment.');
      setProcessingModalOpen(false);
    }
  };

  // Filter based on active tab
  const filteredEmails = emails.filter((eml) => {
    if (activeTab === 'processed') return eml.processingStatus === 'Validated' || eml.processingStatus === 'Pending Review';
    if (activeTab === 'failed') return eml.processingStatus === 'Failed';
    return true; // all / inbox
  });

  const totalAttachments = emails.reduce((acc, e) => acc + (e.attachments?.length || 0), 0);
  const processedCount = emails.filter((e) => e.processingStatus === 'Validated').length;
  const pendingCount = emails.filter((e) => e.processingStatus === 'Pending Review').length;
  const failedCount = emails.filter((e) => e.processingStatus === 'Failed').length;

  const columns: Column<Email>[] = [
    {
      header: 'Sender / Subject',
      cell: (row) => (
        <div>
          <div className="font-semibold text-slate-900">{row.subject}</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
            <span className="font-medium text-slate-700">{row.senderName || row.sender}</span>
            <span>&lt;{row.sender}&gt;</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Received Date',
      cell: (row) => (
        <span className="font-mono text-xs text-slate-600">
          {formatDateTime(row.receivedDate)}
        </span>
      ),
    },
    {
      header: 'Attachments',
      cell: (row) => (
        <div className="space-y-1">
          {row.attachments?.map((att) => (
            <div key={att.id} className="flex items-center gap-1 text-[11px] font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
              <Paperclip className="w-3 h-3 text-slate-400 shrink-0" />
              <span className="truncate max-w-[140px]">{att.filename}</span>
              <span className="text-[9px] text-slate-400">({att.size})</span>
            </div>
          ))}
        </div>
      ),
    },
    {
      header: 'Invoice # / Vendor',
      cell: (row) => (
        <div>
          <div className="font-mono font-bold text-slate-900">{row.invoiceNumber || 'Pending'}</div>
          <div className="text-[11px] text-slate-500 truncate max-w-[160px]">{row.vendorName || '-'}</div>
        </div>
      ),
    },
    {
      header: 'Status',
      headerClassName: 'text-center',
      className: 'text-center',
      cell: (row) => <StatusBadge status={row.processingStatus} size="sm" />,
    },
    {
      header: 'Actions',
      headerClassName: 'text-right',
      className: 'text-right',
      cell: (row) => (
        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="ghost"
            size="sm"
            className="p-1 h-7 text-slate-500 hover:text-brand-600"
            onClick={() => navigate(`/email/${row.id}`)}
            title="View Email Details"
          >
            <Eye className="w-3.5 h-3.5" />
          </Button>
          {row.attachments && row.attachments.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-[11px] px-2 text-brand-700 border-brand-200 bg-brand-50 hover:bg-brand-100"
              onClick={(e) => handleProcessAttachment(row, e)}
            >
              <Play className="w-3 h-3 mr-1" />
              Process
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <PageContainer maxWidth="wide">
      <PageHeader
        title="Email Ingestion & Processing"
        subtitle="Automated email monitoring and attachment ingestion. Invoices received via mailbox are parsed through the common OCR review pipeline."
        actions={
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            onClick={fetchEmails}
          >
            Sync Mailbox
          </Button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
        <StatCard
          label="Emails Received"
          value={emails.length}
          icon={<Mail className="w-4 h-4 text-brand-600" />}
          iconBg="bg-brand-50"
        />
        <StatCard
          label="Attachments Found"
          value={totalAttachments}
          icon={<Paperclip className="w-4 h-4 text-indigo-600" />}
          iconBg="bg-indigo-50"
        />
        <StatCard
          label="Processed"
          value={processedCount}
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          iconBg="bg-emerald-50"
        />
        <StatCard
          label="Pending Review"
          value={pendingCount}
          icon={<Clock className="w-4 h-4 text-amber-600" />}
          iconBg="bg-amber-50"
        />
        <StatCard
          label="Failed"
          value={failedCount}
          icon={<AlertTriangle className="w-4 h-4 text-rose-600" />}
          iconBg="bg-rose-50"
        />
      </div>

      {/* Tab Navigation & Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-card mb-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Tabs
            activeTab={activeTab}
            onChange={setActiveTab}
            tabs={[
              { id: 'inbox', label: 'All Ingestion Feed', count: emails.length },
              { id: 'processed', label: 'Processed', count: processedCount + pendingCount },
              { id: 'failed', label: 'Failed', count: failedCount },
            ]}
          />

          <div className="w-full sm:w-72">
            <Input
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
        </div>
      </div>

      {/* Email Inbox Table */}
      <Table
        columns={columns}
        data={filteredEmails}
        isLoading={isLoading}
        emptyText="No emails found in this category"
        emptySubtext="All incoming email attachments have been processed."
        onRowClick={(row) => navigate(`/email/${row.id}`)}
      />

      {/* Processing Animation Modal */}
      <Modal
        isOpen={processingModalOpen}
        onClose={() => setProcessingModalOpen(false)}
        title="Processing Email Attachment"
        description="Executing common OCR extraction pipeline..."
      >
        <div className="py-4 space-y-4 text-xs">
          <div className="p-3 rounded-lg bg-slate-900 text-white font-mono flex items-center justify-between">
            <span className="truncate">{processingEmail?.attachments?.[0]?.filename}</span>
            <span className="text-[10px] text-brand-400 animate-pulse">Running OCR...</span>
          </div>

          <div className="space-y-2">
            {[
              'Reading Email & Validating Sender Signature',
              'Downloading Vector Attachment Stream',
              'Executing DocuEngine OCR Table Parser',
              'Extracting Line Items & Calculating GST',
              'Routing to Common Review Console',
            ].map((st, idx) => (
              <div
                key={idx}
                className={cn(
                  'flex items-center gap-2.5 p-2 rounded-lg border text-xs',
                  processingStep > idx && 'bg-emerald-50 text-emerald-900 border-emerald-200',
                  processingStep === idx && 'bg-brand-50 text-brand-900 border-brand-300 font-semibold',
                  processingStep < idx && 'bg-slate-50 text-slate-400 border-slate-200 opacity-50'
                )}
              >
                {processingStep > idx ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <div className="w-4 h-4 rounded-full border-2 border-brand-500 border-t-transparent animate-spin shrink-0" />
                )}
                <span>{st}</span>
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </PageContainer>
  );
};
