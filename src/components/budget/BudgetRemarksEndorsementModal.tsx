import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { JustificationRemark } from '../../types/budget.types';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import {
  ShieldCheck,
  User,
  Clock,
  FileCheck2,
  Check,
  X,
} from 'lucide-react';

interface BudgetRemarksEndorsementModalProps {
  isOpen: boolean;
  onClose: () => void;
  remark: JustificationRemark | null;
  onEndorse: (remarkId: string, comments: string, approved: boolean) => void;
}

export const BudgetRemarksEndorsementModal: React.FC<BudgetRemarksEndorsementModalProps> = ({
  isOpen,
  onClose,
  remark,
  onEndorse,
}) => {
  const [endorseComments, setEndorseComments] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!remark) return null;

  const handleAction = (approved: boolean) => {
    setIsSubmitting(true);
    setTimeout(() => {
      onEndorse(remark.id, endorseComments, approved);
      setIsSubmitting(false);
      onClose();
    }, 400);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Budget Justification & Section Head Endorsement"
      maxWidth="xl"
    >
      <div className="space-y-4">
        {/* Project Header Info */}
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Project Overview
          </span>
          <h3 className="text-sm font-bold text-slate-900 mt-0.5">{remark.projectName}</h3>

          <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs font-medium">
            <div className="flex items-center gap-1.5 text-slate-700">
              <span className="text-slate-500">Variance:</span>
              <span
                className={`font-mono font-bold ${
                  remark.varianceAmount < 0 ? 'text-rose-600' : 'text-emerald-600'
                }`}
              >
                {remark.varianceAmount < 0 ? '-' : '+'}
                {formatCurrency(Math.abs(remark.varianceAmount), 'SGD')} (
                {remark.variancePercentage.toFixed(1)}%)
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-500">Status:</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  remark.endorsementStatus === 'Approved'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {remark.endorsementStatus}
              </span>
            </div>
          </div>
        </div>

        {/* 1. Submitted Justification Reason */}
        <div className="p-3.5 border border-slate-200 rounded-xl bg-white space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-100 pb-2">
            <span className="flex items-center gap-1.5 font-semibold text-slate-700">
              <User className="w-3.5 h-3.5 text-brand-600" />
              Submitted by: {remark.submittedBy} ({remark.submitterRole})
            </span>
            <span className="flex items-center gap-1 text-[11px]">
              <Clock className="w-3 h-3 text-slate-400" />
              {formatDateTime(remark.submittedAt)}
            </span>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-700">
              Justification & Business Reason:
            </label>
            <p className="mt-1 text-xs text-slate-800 bg-slate-50 p-2.5 rounded-lg border border-slate-100 leading-relaxed font-sans">
              "{remark.reason}"
            </p>
          </div>
        </div>

        {/* 2. Endorsement Trail or Form */}
        {remark.endorsedBy ? (
          <div className="p-3.5 border border-emerald-200 bg-emerald-50/50 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs border-b border-emerald-100 pb-2">
              <span className="flex items-center gap-1.5 font-bold text-emerald-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Endorsed by Section Head: {remark.endorsedBy} ({remark.endorserRole})
              </span>
              <span className="text-[11px] text-emerald-700 font-medium">
                {remark.endorsedAt ? formatDateTime(remark.endorsedAt) : ''}
              </span>
            </div>
            {remark.endorserComments && (
              <p className="text-xs text-emerald-900 italic bg-white/80 p-2 rounded border border-emerald-100">
                "{remark.endorserComments}"
              </p>
            )}
          </div>
        ) : (
          <div className="p-3.5 border border-amber-200 bg-amber-50/40 rounded-xl space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
              <FileCheck2 className="w-4 h-4 text-amber-600" />
              Section Head Endorsement (Check & Balance Governance)
            </div>
            <p className="text-[11px] text-slate-600">
              As Section Head, please review the above justification against department budget allocations before granting endorsement.
            </p>

            <textarea
              rows={2}
              value={endorseComments}
              onChange={(e) => setEndorseComments(e.target.value)}
              placeholder="Add review endorsement comments or contingency fund notes..."
              className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-500 bg-white"
            />

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleAction(false)}
                disabled={isSubmitting}
                className="text-xs text-rose-600 border-rose-300 hover:bg-rose-50 px-3 py-1.5"
                leftIcon={<X className="w-3.5 h-3.5 text-rose-600" />}
              >
                Reject Justification
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleAction(true)}
                disabled={isSubmitting}
                className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3 py-1.5 shadow-sm"
                leftIcon={<Check className="w-3.5 h-3.5 text-white" />}
              >
                Endorse & Approve Over-Spend
              </Button>
            </div>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};
