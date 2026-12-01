import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { BudgetProject } from '../../types/budget.types';
import { formatCurrency } from '../../utils/formatters';
import { Send } from 'lucide-react';

interface SubmitJustificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: BudgetProject | null;
  onSubmit: (projectId: string, reason: string) => void;
}

export const SubmitJustificationModal: React.FC<SubmitJustificationModalProps> = ({
  isOpen,
  onClose,
  project,
  onSubmit,
}) => {
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!project) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      onSubmit(project.id, reason);
      setIsSubmitting(false);
      setReason('');
      onClose();
    }, 400);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Submit Budget Variance Justification"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
          <div className="font-bold text-slate-800">{project.projectName}</div>
          <div className="text-slate-500 flex justify-between">
            <span>Project Manager: {project.projectManager}</span>
            <span className="font-mono text-rose-600 font-bold">
              Over Budget: {formatCurrency(Math.abs(project.variance), 'SGD')}
            </span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Reason for Variance / Over-spend (Required for Section Head Endorsement):
          </label>
          <textarea
            required
            rows={4}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain root cause (e.g. emergency hardware replacements, scope creep, tariff escalation, or milestone rescheduling)..."
            className="w-full text-xs p-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-500 bg-white"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="outline" size="sm" type="button" onClick={onClose} className="text-xs">
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            type="submit"
            disabled={isSubmitting || !reason.trim()}
            className="text-xs"
            leftIcon={<Send className="w-3.5 h-3.5" />}
          >
            Submit for Endorsement
          </Button>
        </div>
      </form>
    </Modal>
  );
};
