import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { PageContainer } from '../../components/layout/PageContainer';
import { StatCard } from '../../components/common/StatCard';
import { Table, Column } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { Select } from '../../components/common/Select';
import { Input } from '../../components/common/Input';
import { useToast } from '../../components/common/ToastContext';
import { exceptionApi } from '../../services/api';
import { ExceptionItem, ExceptionStatus } from '../../types';
import { formatDate } from '../../utils/formatters';
import {
  AlertOctagon,
  Search,
  CheckCircle2,
  Clock,
  RotateCcw,
  Eye,
  ShieldAlert,
} from 'lucide-react';

export const ExceptionsPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [exceptions, setExceptions] = useState<ExceptionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Detail / Resolution Modal
  const [selectedException, setSelectedException] = useState<ExceptionItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<ExceptionStatus>('Resolved');
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchExceptions = async () => {
    setIsLoading(true);
    try {
      const res = await exceptionApi.getExceptions();
      setExceptions(res.data);
    } catch (err) {
      console.error(err);
      showToast('error', 'Error loading exceptions', 'Could not retrieve exceptions ledger.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExceptions();
  }, []);

  const handleUpdateStatus = async () => {
    if (!selectedException) return;
    setIsUpdating(true);
    try {
      await exceptionApi.updateExceptionStatus(selectedException.id, newStatus);
      showToast('success', 'Exception Updated', `Exception ${selectedException.id} marked as ${newStatus}.`);
      setModalOpen(false);
      fetchExceptions();
    } catch (err) {
      showToast('error', 'Update Failed', 'Could not update exception.');
    } finally {
      setIsUpdating(false);
    }
  };

  const filtered = exceptions.filter((exc) => {
    const matchesSearch =
      exc.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (exc.invoiceNumber && exc.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (exc.vendorName && exc.vendorName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      exc.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesSeverity = severityFilter === 'ALL' || exc.severity === severityFilter;
    const matchesStatus = statusFilter === 'ALL' || exc.status === statusFilter;

    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const criticalCount = exceptions.filter((e) => e.severity === 'Critical' || e.severity === 'High').length;
  const openCount = exceptions.filter((e) => e.status === 'Open').length;
  const reviewCount = exceptions.filter((e) => e.status === 'Under Review').length;
  const resolvedCount = exceptions.filter((e) => e.status === 'Resolved').length;

  const columns: Column<ExceptionItem>[] = [
    {
      header: 'Exception ID / Type',
      cell: (row) => (
        <div>
          <div className="font-mono font-bold text-slate-900">{row.id}</div>
          <div className="text-xs font-semibold text-rose-700">{row.type}</div>
        </div>
      ),
    },
    {
      header: 'Invoice / Vendor',
      cell: (row) => (
        <div>
          <div className="font-mono font-bold text-slate-900">{row.invoiceNumber || 'N/A'}</div>
          <div className="text-[11px] text-slate-500 truncate max-w-[160px]">{row.vendorName || '-'}</div>
        </div>
      ),
    },
    {
      header: 'Created Date',
      cell: (row) => <span className="font-mono text-xs text-slate-600">{formatDate(row.createdDate)}</span>,
    },
    {
      header: 'Severity',
      headerClassName: 'text-center',
      className: 'text-center',
      cell: (row) => <StatusBadge status={row.severity} size="sm" />,
    },
    {
      header: 'Status',
      headerClassName: 'text-center',
      className: 'text-center',
      cell: (row) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      header: 'Assigned To',
      cell: (row) => <span className="text-xs text-slate-700 font-medium">{row.assignedTo}</span>,
    },
    {
      header: 'Action',
      headerClassName: 'text-right',
      className: 'text-right',
      cell: (row) => (
        <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-[11px] px-2.5"
            onClick={() => {
              setSelectedException(row);
              setNewStatus(row.status === 'Open' ? 'Under Review' : 'Resolved');
              setModalOpen(true);
            }}
          >
            <Eye className="w-3 h-3 mr-1" />
            Triage
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PageContainer maxWidth="wide">
      <PageHeader
        title="Exceptions Management"
        subtitle="Triage and resolve OCR extraction anomalies, price variance mismatches, PO/DO discrepancies, and unverified bank records."
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <StatCard
          label="Open Exceptions"
          value={openCount}
          icon={<AlertOctagon className="w-4 h-4 text-rose-600" />}
          iconBg="bg-rose-50"
        />
        <StatCard
          label="Critical / High Severity"
          value={criticalCount}
          change="Urgent"
          changeType="negative"
          icon={<ShieldAlert className="w-4 h-4 text-rose-600" />}
          iconBg="bg-rose-50"
        />
        <StatCard
          label="Under Review"
          value={reviewCount}
          icon={<Clock className="w-4 h-4 text-amber-600" />}
          iconBg="bg-amber-50"
        />
        <StatCard
          label="Resolved"
          value={resolvedCount}
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          iconBg="bg-emerald-50"
        />
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-card mb-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:w-72">
          <Input
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            options={[
              { value: 'ALL', label: 'All Severities' },
              { value: 'Critical', label: 'Critical' },
              { value: 'High', label: 'High' },
              { value: 'Medium', label: 'Medium' },
              { value: 'Low', label: 'Low' },
            ]}
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'ALL', label: 'All Statuses' },
              { value: 'Open', label: 'Open' },
              { value: 'Under Review', label: 'Under Review' },
              { value: 'Resolved', label: 'Resolved' },
              { value: 'Rejected', label: 'Rejected' },
            ]}
          />
          <Button
            variant="outline"
            size="md"
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            onClick={() => {
              setSearchQuery('');
              setSeverityFilter('ALL');
              setStatusFilter('ALL');
            }}
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Exceptions Table */}
      <Table
        columns={columns}
        data={filtered}
        isLoading={isLoading}
        emptyText="No exceptions found matching your filters"
        onRowClick={(row) => {
          setSelectedException(row);
          setNewStatus(row.status === 'Open' ? 'Under Review' : 'Resolved');
          setModalOpen(true);
        }}
      />

      {/* Exception Resolution & Triage Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          selectedException && (
            <div className="flex items-center gap-2">
              <span>Exception: {selectedException.id}</span>
              <StatusBadge status={selectedException.severity} size="sm" />
            </div>
          )
        }
        description={selectedException?.type}
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(false)}
              disabled={isUpdating}
            >
              Close
            </Button>
            {selectedException?.invoiceId && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setModalOpen(false);
                  navigate(`/invoices/${selectedException.invoiceId}/review`);
                }}
              >
                Inspect Invoice
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              onClick={handleUpdateStatus}
              isLoading={isUpdating}
            >
              Update Status
            </Button>
          </>
        }
      >
        {selectedException && (
          <div className="space-y-4 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5 leading-relaxed">
              <span className="text-slate-400 block text-[10px] font-bold">Issue Description</span>
              <p className="text-slate-800 font-medium">{selectedException.description}</p>
              {selectedException.suggestedAction && (
                <p className="text-brand-700 bg-brand-50 p-2 rounded border border-brand-200 mt-2">
                  <strong>Recommended Resolution:</strong> {selectedException.suggestedAction}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-slate-400 block text-[10px] font-bold">Assigned Reviewer</span>
                <span className="font-semibold text-slate-800">{selectedException.assignedTo}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold">Logged Timestamp</span>
                <span className="font-mono text-slate-700">{formatDate(selectedException.createdDate)}</span>
              </div>
            </div>

            <Select
              label="Update Triage Status"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as ExceptionStatus)}
              options={[
                { value: 'Open', label: 'Open' },
                { value: 'Under Review', label: 'Under Review' },
                { value: 'Resolved', label: 'Resolved (Exception Cleared)' },
                { value: 'Rejected', label: 'Rejected (Void Invoice/Transaction)' },
              ]}
            />
          </div>
        )}
      </Modal>
    </PageContainer>
  );
};
