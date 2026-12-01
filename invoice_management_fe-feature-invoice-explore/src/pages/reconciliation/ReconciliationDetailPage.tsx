import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle, RefreshCw, Layers, ShieldCheck, Clock } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { PageContainer } from '../../components/layout/PageContainer';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { useToast } from '../../components/common/ToastContext';

// Domain Cards and Components
import { BankTransactionCard } from '../../modules/bank-reconciliation/components/BankTransactionCard';
import { PaymentAdviceCard } from '../../modules/bank-reconciliation/components/PaymentAdviceCard';
import { MatchAnalysisCard } from '../../modules/bank-reconciliation/components/MatchAnalysisCard';
import { MatchExplanation } from '../../modules/bank-reconciliation/components/MatchExplanation';
import { PaymentAllocationTable } from '../../modules/bank-reconciliation/components/PaymentAllocationTable';
import { ConfirmMatchDialog } from '../../modules/bank-reconciliation/components/ConfirmMatchDialog';
import { RejectMatchDialog } from '../../modules/bank-reconciliation/components/RejectMatchDialog';
import { ManualMatchDialog } from '../../modules/bank-reconciliation/components/ManualMatchDialog';

import { reconciliationService } from '../../modules/bank-reconciliation/services/reconciliation.service';
import { ReconciliationMatch, RejectionReason } from '../../modules/bank-reconciliation/types/reconciliation.types';
import { PaymentAdviceData } from '../../modules/bank-reconciliation/types/paymentAdvice.types';

export const ReconciliationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [matchData, setMatchData] = useState<ReconciliationMatch | null>(null);
  const [paymentAdvice, setPaymentAdvice] = useState<PaymentAdviceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Dialog states
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [manualMatchOpen, setManualMatchOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const targetId = id || 'rec-001';
        const rec = await reconciliationService.getReconciliation(targetId);
        setMatchData(rec);

        if (rec.matchedDocuments && rec.matchedDocuments.length > 0) {
          const doc = rec.matchedDocuments[0];
          const advice = await reconciliationService.getPaymentAdvice(doc.id);
          setPaymentAdvice(advice);
        }
      } catch (err: unknown) {
        console.error(err);
        const msg = err instanceof Error ? err.message : 'Could not retrieve reconciliation data.';
        setLoadError(msg);
        showToast('error', 'Error loading record', msg);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleConfirmMatch = async () => {
    if (!matchData) return;
    try {
      const updated = await reconciliationService.confirmMatch(matchData.id);
      setMatchData(updated);
      showToast('success', 'Reconciliation Confirmed', 'Match has been approved and ledger updated.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Confirmation requires backend connectivity.';
      showToast('error', 'Confirmation failed', msg);
      throw err;
    }
  };

  const handleRejectMatch = async (reason: RejectionReason, comment: string) => {
    if (!matchData) return;
    try {
      const updated = await reconciliationService.rejectMatch(matchData.id, reason, comment);
      setMatchData(updated);
      showToast('warning', 'Match Rejected', 'Transaction flagged as exception and unlinked.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Rejection requires backend connectivity.';
      showToast('error', 'Rejection failed', msg);
      throw err;
    }
  };

  const handleManualMatchLinked = async (docId: string, docType: string) => {
    if (!matchData) return;
    try {
      const updated = await reconciliationService.createManualMatch({
        bankTransactionId: matchData.bankTransaction.id,
        matchedDocumentId: docId,
        matchedDocumentType: docType,
      });
      setMatchData(updated);
      showToast('success', 'Manual Match Created', 'Document successfully linked to bank transaction.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Manual match requires backend connectivity.';
      showToast('error', 'Match failed', msg);
      throw err;
    }
  };

  if (isLoading) {
    return (
      <PageContainer>
        <LoadingState message="Extracting source documents & computing AI match analysis..." />
      </PageContainer>
    );
  }

  if (loadError || !matchData) {
    return (
      <PageContainer>
        <div className="py-16 text-center">
          <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-amber-200 text-amber-600">
            <Layers className="w-8 h-8" />
          </div>
          <h2 className="text-base font-bold text-slate-900">No reconciliation data available</h2>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            {loadError || 'The requested bank transaction or matched document has not been processed yet.'}
          </p>
          <div className="mt-6">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
              onClick={() => navigate('/reconciliation')}
            >
              Back to Reconciliation List
            </Button>
          </div>
        </div>
      </PageContainer>
    );
  }

  const getMatchStatusBadge = (status: string) => {
    switch (status) {
      case 'MATCHED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            MATCHED
          </span>
        );
      case 'PARTIAL':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            PARTIAL
          </span>
        );
      case 'EXCEPTION':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
            EXCEPTION
          </span>
        );
      case 'UNMATCHED':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300">
            UNMATCHED
          </span>
        );
    }
  };

  const getApprovalStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            APPROVED
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
            REJECTED
          </span>
        );
      case 'PENDING_REVIEW':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            PENDING REVIEW
          </span>
        );
    }
  };

  return (
    <PageContainer maxWidth="wide">
      {/* 1. Header: Reconciliation Match */}
      <PageHeader
        title={
          <div className="flex flex-wrap items-center gap-3">
            <span>Reconciliation Match</span>
            <span className="text-slate-400 font-normal">|</span>
            <span className="font-mono text-base font-semibold text-slate-700">
              Ref: {matchData.bankTransaction.reference || matchData.bankTransaction.id}
            </span>
            {getMatchStatusBadge(matchData.matchStatus)}
            {getApprovalStatusBadge(matchData.approvalStatus)}
          </div>
        }
        subtitle="Verification matrix cross-referencing extracted Bank Statement transaction against Payment Advice voucher allocations."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
              onClick={() => navigate('/reconciliation')}
            >
              Back
            </Button>
            <Button
              variant="danger"
              size="sm"
              leftIcon={<XCircle className="w-3.5 h-3.5" />}
              onClick={() => setRejectOpen(true)}
            >
              Reject Match
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              onClick={() => setManualMatchOpen(true)}
            >
              Manual Match
            </Button>
            <Button
              variant="success"
              size="sm"
              leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
              onClick={() => setConfirmOpen(true)}
            >
              Confirm Match
            </Button>
          </div>
        }
      />

      {/* 2. Top Section: 3 Major Information Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <BankTransactionCard transaction={matchData.bankTransaction} />
        <PaymentAdviceCard paymentAdvice={paymentAdvice} />
        <MatchAnalysisCard
          matchStatus={matchData.matchStatus}
          confidenceScore={matchData.confidenceScore}
          confidenceLevel={matchData.confidenceLevel}
          differenceAmount={matchData.differenceAmount}
          currency={matchData.bankTransaction.currency}
          factors={matchData.factors}
        />
      </div>

      {/* 3. Match Explanation: Why did this match? */}
      <div className="mb-6">
        <MatchExplanation
          factors={matchData.factors}
          explanation={matchData.matchExplanation}
          evidence={matchData.evidence}
          confidenceScore={matchData.confidenceScore}
        />
      </div>

      {/* 4. Payment Allocation Section */}
      <div className="mb-6">
        <PaymentAllocationTable
          summary={paymentAdvice?.summary}
          vouchers={paymentAdvice?.voucherRecords || []}
          currency={matchData.bankTransaction.currency}
        />
      </div>

      {/* 5. Auditability & Verification Record */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm text-xs text-slate-600 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Matched By:</span>
            <span className="font-semibold text-slate-800">{matchData.audit?.matchedBy || 'AI Reconciliation Engine'}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Matched At:</span>
            <span className="font-mono text-slate-700">{matchData.audit?.matchedAt || '—'}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Reviewed By:</span>
            <span className="font-semibold text-slate-800">{matchData.audit?.reviewedBy || 'Not yet reviewed'}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Reviewed At:</span>
            <span className="font-mono text-slate-700">{matchData.audit?.reviewedAt || '—'}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-[10px] uppercase font-bold">Approval Status:</span>
          {getApprovalStatusBadge(matchData.approvalStatus)}
        </div>
      </div>

      {/* Dialogs */}
      <ConfirmMatchDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmMatch}
        match={matchData}
      />

      <RejectMatchDialog
        isOpen={rejectOpen}
        onClose={() => setRejectOpen(false)}
        onReject={handleRejectMatch}
        transactionReference={matchData.bankTransaction.reference}
      />

      <ManualMatchDialog
        isOpen={manualMatchOpen}
        onClose={() => setManualMatchOpen(false)}
        bankTransactionId={matchData.bankTransaction.id}
        bankAmount={matchData.bankTransaction.depositAmount || matchData.bankTransaction.amount}
        currency={matchData.bankTransaction.currency}
        onMatchSelected={handleManualMatchLinked}
      />
    </PageContainer>
  );
};
