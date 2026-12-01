import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { LoadingState } from '../../components/common/LoadingState';
import { useToast } from '../../components/common/ToastContext';
import { emailApi } from '../../services/api';
import { Email } from '../../types';
import { formatDateTime } from '../../utils/formatters';
import {
  ArrowLeft,
  Paperclip,
  Play,
  ExternalLink,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { cn } from '../../utils/cn';

export const EmailDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [email, setEmail] = useState<Email | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);

  useEffect(() => {
    const fetchEmail = async () => {
      setIsLoading(true);
      try {
        const targetId = id || 'eml-001';
        const res = await emailApi.getEmailById(targetId);
        setEmail(res.data);
      } catch (err) {
        console.error(err);
        showToast('error', 'Email Not Found', 'Could not retrieve email information.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchEmail();
  }, [id]);

  const handleProcessAttachment = async (attachmentId: string) => {
    if (!email) return;
    setIsProcessing(true);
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
      await new Promise((r) => setTimeout(r, 450));
    }

    try {
      const res = await emailApi.processEmailAttachment(email.id, attachmentId);
      showToast('success', 'Attachment Ingested', 'Invoice extracted. Navigating to common review workspace.');
      setIsProcessing(false);
      navigate(`/invoices/${res.data.invoiceId}/review`);
    } catch (err) {
      showToast('error', 'Processing failed', 'Could not process attachment.');
      setIsProcessing(false);
    }
  };

  if (isLoading || !email) {
    return (
      <PageContainer>
        <LoadingState message="Loading email thread and attachment metadata..." />
      </PageContainer>
    );
  }

  return (
    <PageContainer maxWidth="narrow">
      <PageHeader
        title={email.subject}
        subtitle="Email Ingestion Stream &bull; Monitored Inbox"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
              onClick={() => navigate('/email')}
            >
              Back to Inbox
            </Button>
            {email.attachments?.[0]?.extractedInvoiceId && (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
                onClick={() => navigate(`/invoices/${email.attachments[0].extractedInvoiceId}/review`)}
              >
                View Extracted Invoice
              </Button>
            )}
          </div>
        }
      />

      <div className="space-y-6">
        {/* Email Header Card */}
        <Card>
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between pb-3 border-b border-slate-100 gap-2">
              <div className="flex items-center gap-2">
                <StatusBadge status={email.processingStatus} size="sm" />
                <span className="text-slate-400 font-mono">ID: {email.id}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-500 font-mono">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{formatDateTime(email.receivedDate)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700">
              <div>
                <span className="text-slate-400 block text-[10px] font-bold">From</span>
                <span className="font-semibold text-slate-900">{email.senderName || email.sender}</span>
                <span className="text-slate-500 block text-[11px]">&lt;{email.sender}&gt;</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold">To</span>
                <span className="font-medium text-slate-800">{email.recipient}</span>
              </div>
            </div>

            {/* Email Body Preview */}
            <div className="pt-3 border-t border-slate-100">
              <span className="text-slate-400 block text-[10px] font-bold mb-2">Message Body</span>
              <div className="p-4 rounded-xl bg-slate-50 text-slate-800 border border-slate-200/80 leading-relaxed font-sans text-xs">
                {email.bodyPreview}
              </div>
            </div>
          </div>
        </Card>

        {/* Attachments Section */}
        <Card
          header={
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Paperclip className="w-4 h-4 text-brand-600" />
                <span>Detected Invoice Attachments ({email.attachments?.length || 0})</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">DocuEngine OCR Enabled</span>
            </div>
          }
        >
          <div className="space-y-3">
            {email.attachments?.map((att) => (
              <div
                key={att.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-brand-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Paperclip className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 truncate">{att.filename}</h4>
                    <p className="text-[11px] text-slate-500 font-mono">
                      {att.size} &bull; {att.fileType}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge status={att.processingStatus} size="sm" />
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<Play className="w-3.5 h-3.5" />}
                    onClick={() => handleProcessAttachment(att.id)}
                  >
                    Process Attachment
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Processing Step Modal */}
      <Modal
        isOpen={isProcessing}
        onClose={() => setIsProcessing(false)}
        title="Processing Email Attachment"
        description="Executing common OCR extraction & verification pipeline..."
      >
        <div className="py-4 space-y-4 text-xs">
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
