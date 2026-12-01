import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { PageContainer } from '../../components/layout/PageContainer';
import { Table, Column } from '../../components/common/Table';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Button } from '../../components/common/Button';
import { auditApi } from '../../services/api';
import { AuditLog } from '../../types';
import { formatDateTime } from '../../utils/formatters';
import { Search, RotateCcw } from 'lucide-react';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [userFilter, setUserFilter] = useState('ALL');

  useEffect(() => {
    const fetchLogs = async () => {
      setIsLoading(true);
      try {
        const res = await auditApi.getAuditLogs();
        setLogs(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLogs();
  }, []);

  const filtered = logs.filter((log) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      log.action.toLowerCase().includes(q) ||
      log.entityId.toLowerCase().includes(q) ||
      (log.details && log.details.toLowerCase().includes(q)) ||
      log.user.toLowerCase().includes(q);

    const matchesModule = moduleFilter === 'ALL' || log.entity === moduleFilter;
    const matchesUser = userFilter === 'ALL' || log.user === userFilter;

    return matchesSearch && matchesModule && matchesUser;
  });

  const columns: Column<AuditLog>[] = [
    {
      header: 'Timestamp',
      cell: (row) => (
        <span className="font-mono text-xs text-slate-700 whitespace-nowrap">
          {formatDateTime(row.timestamp)}
        </span>
      ),
    },
    {
      header: 'Actor / User',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[10px]">
            {row.user[0]}
          </div>
          <div>
            <div className="font-semibold text-slate-900 text-xs">{row.user}</div>
            <div className="text-[10px] text-slate-400">{row.role}</div>
          </div>
        </div>
      ),
    },
    {
      header: 'Action Performed',
      cell: (row) => (
        <span className="font-semibold text-xs text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
          {row.action}
        </span>
      ),
    },
    {
      header: 'Module & Entity ID',
      cell: (row) => (
        <div className="font-mono text-xs">
          <span className="text-[10px] text-slate-400 font-sans block font-bold">{row.entity}</span>
          <strong className="text-brand-700">{row.entityId}</strong>
        </div>
      ),
    },
    {
      header: 'Audit Trail Details',
      cell: (row) => (
        <span className="text-xs text-slate-600 truncate max-w-xs block" title={row.details}>
          {row.details || '-'}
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
      header: 'IP Address',
      headerClassName: 'text-right',
      className: 'text-right',
      cell: (row) => <span className="font-mono text-[10px] text-slate-400">{row.ipAddress || '10.0.4.10'}</span>,
    },
  ];

  return (
    <PageContainer maxWidth="wide">
      <PageHeader
        title="Audit Logs & Compliance Ledger"
        subtitle="Immutable chronological ledger recording document uploads, user edits, approval confirmations, and automated matching events."
      />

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
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            options={[
              { value: 'ALL', label: 'All Modules' },
              { value: 'Invoice', label: 'Invoices' },
              { value: 'Email', label: 'Email Ingestion' },
              { value: 'Bank Statement', label: 'Bank Statements' },
              { value: 'Reconciliation', label: 'Reconciliation' },
            ]}
          />
          <Select
            value={userFilter}
            onChange={(e) => setUserFilter(e.target.value)}
            options={[
              { value: 'ALL', label: 'All Users' },
              { value: 'Admin User', label: 'Admin User' },
              { value: 'David Lee', label: 'David Lee' },
              { value: 'Sarah Jenkins', label: 'Sarah Jenkins' },
              { value: 'Email Ingestion Service', label: 'Email Ingestion Service' },
              { value: 'AutoReconcile Engine', label: 'AutoReconcile Engine' },
            ]}
          />
          <Button
            variant="outline"
            size="md"
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            onClick={() => {
              setSearchQuery('');
              setModuleFilter('ALL');
              setUserFilter('ALL');
            }}
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Audit Table */}
      <Table
        columns={columns}
        data={filtered}
        isLoading={isLoading}
        emptyText="No audit logs matching your search"
      />
    </PageContainer>
  );
};
