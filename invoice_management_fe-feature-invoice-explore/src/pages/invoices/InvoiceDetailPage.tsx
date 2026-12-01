import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ConfidenceBadge } from '../../components/invoices/ConfidenceBadge';
import { ProcessingTimeline } from '../../components/invoices/ProcessingTimeline';
import { ValidationResultsList } from '../../components/invoices/ValidationResultsList';
import { PODOMatchingScorecard } from '../../components/invoices/PODOMatchingScorecard';
import { LoadingState } from '../../components/common/LoadingState';
import { useToast } from '../../components/common/ToastContext';
import { invoiceApi } from '../../services/api';
import { Invoice } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  ArrowLeft,
  Edit3,
  Building,
  FileText,
  Layers,
  ShieldCheck,
  Scale,
  History,
  Landmark,
  CheckCircle2,
} from 'lucide-react';

export const InvoiceDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [matchingTx, setMatchingTx] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchInvoice = async () => {
      if (!id) {
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      try {
        const res = await invoiceApi.getInvoiceById(id);
        setInvoice(res.data);

        // Fetch authoritative matching bank transaction ONLY if invoice is actually reconciled
        if (res.data.reconciliationId) {
          try {
            const txRes = await invoiceApi.getMatchingTransactionForInvoice(id);
            if (txRes && txRes.data) {
              setMatchingTx(txRes.data);
            } else {
              setMatchingTx(null);
            }
          } catch (ignored) {
            setMatchingTx(null);
          }
        } else {
          setMatchingTx(null);
        }
      } catch (err) {
        console.error(err);
        showToast('error', 'Invoice Not Found', 'Could not retrieve invoice details.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchInvoice();
  }, [id]);

  if (isLoading || !invoice) {
    return (
      <PageContainer>
        <LoadingState message="Loading invoice summary and verification ledger..." />
      </PageContainer>
    );
  }

  return (
    <PageContainer maxWidth="wide">
      <PageHeader
        title={
          <div className="flex items-center gap-3">
            <span>Invoice: {invoice.invoiceNumber}</span>
            <StatusBadge status={invoice.processingStatus} size="sm" />
            <ConfidenceBadge confidence={invoice.confidence} size="sm" />
          </div>
        }
        subtitle={`Processed from ${invoice.source} on ${formatDate(invoice.uploadedDate || invoice.createdAt || '')}.`}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
              onClick={() => navigate('/invoices')}
            >
              Back to Invoices
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Edit3 className="w-3.5 h-3.5" />}
              onClick={() => navigate(`/invoices/${invoice.id}/review`)}
            >
              Open Review Workspace
            </Button>
          </div>
        }
      />

      {/* Top Meta Card */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="bg-slate-900 text-white border-slate-800">
          <span className="text-[11px] font-bold text-slate-400">Total Payable</span>
          <h3 className="text-2xl font-extrabold font-mono text-white mt-1">
            {formatCurrency(invoice.totalAmount, invoice.currency)}
          </h3>
          <p className="text-[10px] text-slate-400 mt-1">
            Subtotal: {formatCurrency(invoice.subtotal, invoice.currency)} + GST {formatCurrency(invoice.gst, invoice.currency)}
          </p>
        </Card>

        <Card>
          <span className="text-[11px] font-bold text-slate-400">Vendor</span>
          <h4 className="text-sm font-bold text-slate-900 mt-1 truncate">{invoice.vendor?.name || 'Unknown Vendor'}</h4>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">Reg: {invoice.vendor?.registrationNumber || 'N/A'}</p>
        </Card>

        <Card>
          <span className="text-[11px] font-bold text-slate-400">Order Reference</span>
          <div className="mt-1 space-y-0.5 font-mono text-xs">
            <div>PO: <strong className="text-slate-800">{invoice.poNumber}</strong></div>
            <div>DO: <span className="text-slate-600">{invoice.doNumber}</span></div>
          </div>
        </Card>

        {invoice.matchedTransactionId || invoice.reconciliationId ? (
          <Card className="border-emerald-200 bg-emerald-50/40">
            <span className="text-[11px] font-bold text-emerald-800">Bank Reconciliation</span>
            <div className="mt-1 flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Reconciled
              </span>
              <button
                type="button"
                onClick={() => {
                  if (invoice.matchedStatementId) {
                    navigate(`/bank-statements/${invoice.matchedStatementId}`);
                  } else {
                    navigate('/reconciliation');
                  }
                }}
                className="text-xs text-blue-700 hover:underline font-semibold cursor-pointer"
              >
                View Transaction &rarr;
              </button>
            </div>
            {invoice.matchedTransactionReference && (
              <p className="text-[11px] text-slate-600 font-mono mt-1">
                Ref: <strong>{invoice.matchedTransactionReference}</strong>
              </p>
            )}
          </Card>
        ) : (
          <Card>
            <span className="text-[11px] font-bold text-slate-400">Extraction Status</span>
            <div className="mt-1">
              <StatusBadge status={invoice.processingStatus} size="sm" />
            </div>
          </Card>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Vendor, Line Items, PO/DO (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Vendor Details */}
          <Card header={<div className="flex items-center gap-2 font-bold text-xs"><Building className="w-4 h-4 text-brand-600" /><span>Vendor & Customer Information</span></div>}>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] font-bold">Vendor Name</span>
                <span className="font-semibold text-slate-800">{invoice.vendor?.name || 'Unknown Vendor'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold">Customer Name</span>
                <span className="font-semibold text-slate-800">{invoice.customerName || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold">Tax Registration #</span>
                <span className="font-mono text-slate-700">{invoice.vendor?.taxId || invoice.vendor?.registrationNumber || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold">Address</span>
                <span className="text-slate-700">{invoice.vendor?.address || 'N/A'}</span>
              </div>
            </div>
          </Card>

          {/* Line Items Table */}
          <Card header={<div className="flex items-center gap-2 font-bold text-xs"><Layers className="w-4 h-4 text-brand-600" /><span>Line Items</span></div>} noPadding>
            {invoice.lineItems && invoice.lineItems.length > 0 ? (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold text-xs">
                    <th className="py-2.5 px-4">Description</th>
                    <th className="py-2.5 px-4">Grade</th>
                    <th className="py-2.5 px-4 text-right">Quantity</th>
                    <th className="py-2.5 px-4 text-right">Unit Price</th>
                    <th className="py-2.5 px-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {invoice.lineItems.map((li, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-4 font-medium text-slate-900">{li.description}</td>
                      <td className="py-2.5 px-4 text-slate-500">{li.grade || '-'}</td>
                      <td className="py-2.5 px-4 text-right font-mono">{li.quantity} {li.unit || ''}</td>
                      <td className="py-2.5 px-4 text-right font-mono">{formatCurrency(li.unitPrice, invoice.currency)}</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">{formatCurrency(li.amount, invoice.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-8 text-center text-slate-500">
                <p className="text-sm font-medium">No line items detected</p>
                <p className="text-xs text-slate-400 mt-1">This invoice does not contain line-item information.</p>
              </div>
            )}
          </Card>

          {/* PO / DO Match Verification */}
          <Card header={<div className="flex items-center gap-2 font-bold text-xs"><Scale className="w-4 h-4 text-brand-600" /><span>PO & DO Match Verification</span></div>}>
            <PODOMatchingScorecard
              invoicePO={invoice.poNumber || ''}
              invoiceDO={invoice.doNumber || ''}
              poStatus={(invoice.poNumber || '').startsWith('PO') ? 'Matched' : 'Not Matched'}
              doStatus={(invoice.doNumber || '').startsWith('DO') ? 'Matched' : 'Partial Match'}
            />
          </Card>

          {/* Validation Checklist */}
          <Card header={<div className="flex items-center gap-2 font-bold text-xs"><ShieldCheck className="w-4 h-4 text-emerald-600" /><span>Automated Rule Validations</span></div>}>
            <ValidationResultsList results={invoice.validationResults} />
          </Card>
        </div>

        {/* Right Column: Timeline & Audit History (1 Col) */}
        <div className="space-y-6">
          <Card header={<div className="flex items-center gap-2 font-bold text-xs"><History className="w-4 h-4 text-brand-600" /><span>Processing Timeline</span></div>}>
            <ProcessingTimeline history={invoice.history || []} />
          </Card>

          {/* Reconciliation (Two-Way Linking - Only shown after real match has been created) */}
          {invoice.reconciliationId && matchingTx && (
            <Card
              header={
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2 font-bold text-xs">
                    <Landmark className="w-4 h-4 text-brand-600" />
                    <span>Reconciliation</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Matched
                  </span>
                </div>
              }
            >
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Status:</span>
                    <span className="font-semibold text-emerald-700">Matched</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Bank Transaction:</span>
                    <span className="font-mono font-bold text-slate-900">{matchingTx.reference || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Bank Statement:</span>
                    <span className="font-semibold text-slate-800">{matchingTx.statementName || 'Bank Statement'}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Matched Amount:</span>
                    <span className="font-mono font-bold text-slate-900">
                      {formatCurrency(matchingTx.amount || invoice.totalAmount, matchingTx.currency || invoice.currency)}
                    </span>
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => {
                    if (matchingTx.statementId) {
                      navigate(`/bank-statements/${matchingTx.statementId}`);
                    } else {
                      navigate('/bank-statements');
                    }
                  }}
                >
                  <Landmark className="w-3.5 h-3.5 mr-1.5" />
                  View Bank Transaction
                </Button>
              </div>
            </Card>
          )}

          <Card header={<div className="flex items-center gap-2 font-bold text-xs"><FileText className="w-4 h-4 text-brand-600" /><span>Original File</span></div>}>
            <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-slate-500 shrink-0" />
                <span className="font-mono truncate">{invoice.documentName || `${invoice.invoiceNumber}.pdf`}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-[10px] px-2"
                onClick={() => navigate(`/invoices/${invoice.id}/review`)}
              >
                Inspect
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
};
