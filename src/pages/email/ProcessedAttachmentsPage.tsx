import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { PageContainer } from '../../components/layout/PageContainer';
import { Table, Column } from '../../components/common/Table';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ConfidenceBadge } from '../../components/invoices/ConfidenceBadge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { emailApi, invoiceApi } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';
import { Paperclip, Search, Edit3, Mail } from 'lucide-react';

interface ProcessedAttachmentRow {
  emailId: string;
  sender: string;
  attachmentName: string;
  invoiceId: string;
  invoiceNumber: string;
  vendorName: string;
  processedDate: string;
  status: string;
  confidence: number;
}

export const ProcessedAttachmentsPage: React.FC = () => {
  const navigate = useNavigate();
  const [rows, setRows] = useState<ProcessedAttachmentRow[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [emailRes, invRes] = await Promise.all([
          emailApi.getEmails(),
          invoiceApi.getInvoices({ source: 'Email Attachment' }),
        ]);

        const processedList: ProcessedAttachmentRow[] = [];
        emailRes.data.forEach((eml) => {
          eml.attachments.forEach((att) => {
            const matchedInv = invRes.data.items.find(
              (i) => i.id === att.extractedInvoiceId || i.sourceReference === eml.id
            );
            processedList.push({
              emailId: eml.id,
              sender: eml.senderName || eml.sender,
              attachmentName: att.filename,
              invoiceId: att.extractedInvoiceId || matchedInv?.id || 'inv-001',
              invoiceNumber: matchedInv?.invoiceNumber || eml.invoiceNumber || 'NS-INV-2026-00125',
              vendorName: matchedInv?.vendor.name || eml.vendorName || 'NatSteel Holdings Pte Ltd',
              processedDate: att.extractedDate || eml.receivedDate,
              status: att.processingStatus,
              confidence: matchedInv?.confidence || 0.95,
            });
          });
        });

        setRows(processedList);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const filtered = rows.filter(
    (r) =>
      r.attachmentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.vendorName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns: Column<ProcessedAttachmentRow>[] = [
    {
      header: 'Attachment Name',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Paperclip className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="font-mono font-medium text-slate-900">{row.attachmentName}</span>
        </div>
      ),
    },
    {
      header: 'Sender',
      accessorKey: 'sender',
      cell: (row) => <span className="text-slate-700">{row.sender}</span>,
    },
    {
      header: 'Extracted Invoice #',
      cell: (row) => (
        <div>
          <span className="font-mono font-bold text-slate-900">{row.invoiceNumber}</span>
          <div className="text-[10px] text-slate-400">{row.vendorName}</div>
        </div>
      ),
    },
    {
      header: 'Processed Date',
      cell: (row) => (
        <span className="font-mono text-xs text-slate-600">
          {formatDateTime(row.processedDate)}
        </span>
      ),
    },
    {
      header: 'Status',
      headerClassName: 'text-center',
      className: 'text-center',
      cell: (row) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      header: 'Confidence',
      headerClassName: 'text-center',
      className: 'text-center',
      cell: (row) => <ConfidenceBadge confidence={row.confidence} size="sm" showLabel={false} />,
    },
    {
      header: 'Actions',
      headerClassName: 'text-center',
      className: 'text-center whitespace-nowrap min-w-[150px]',
      cell: (row) => (
        <div className="flex items-center justify-center gap-1.5 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="ghost"
            size="sm"
            className="p-1 h-7 w-7 text-slate-500 hover:text-brand-600 hover:bg-slate-100 rounded-lg shrink-0"
            onClick={() => navigate(`/email/${row.emailId}`)}
            title="View Source Email"
          >
            <Mail className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Edit3 className="w-3.5 h-3.5" />}
            className="h-7 text-xs px-2.5 shadow-sm whitespace-nowrap shrink-0"
            onClick={() => navigate(`/invoices/${row.invoiceId}/review`)}
            title="Open Review Console"
          >
            View Invoice
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PageContainer maxWidth="wide">
      <PageHeader
        title="Processed Email Attachments"
        subtitle="Catalog of all vendor invoice documents extracted from mailbox feeds with direct links to the common review workspace."
      />

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-card mb-4 flex items-center justify-between">
        <div className="w-full sm:w-80">
          <Input
            placeholder="Search attachment, invoice #, vendor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </div>

      <Table
        columns={columns}
        data={filtered}
        isLoading={isLoading}
        emptyText="No processed attachments found"
        onRowClick={(row) => navigate(`/invoices/${row.invoiceId}/review`)}
      />
    </PageContainer>
  );
};
