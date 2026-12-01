import React, { useState, useEffect, useCallback } from 'react';
import { X, Search, Link2, AlertCircle, FileText, Check, Loader2 } from 'lucide-react';
import { reconciliationService } from '../services/reconciliation.service';
import { MatchedDocument } from '../types/reconciliation.types';
import { formatDate } from '../../../utils/formatters';

interface ManualMatchDialogProps {
  isOpen: boolean;
  onClose: () => void;
  bankTransactionId: string;
  bankAmount: number;
  currency?: string;
  onMatchSelected: (documentId: string, documentType: string) => Promise<void>;
}

export const ManualMatchDialog: React.FC<ManualMatchDialogProps> = ({
  isOpen,
  onClose,
  bankAmount,
  currency = 'SGD',
  onMatchSelected,
}) => {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<MatchedDocument[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [apiUnavailable, setApiUnavailable] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchDocuments = useCallback(async (q: string) => {
    setIsLoading(true);
    setApiUnavailable(false);
    setErrorMessage(null);
    try {
      const results = await reconciliationService.findMatchingDocuments({
        query: q || undefined,
      });
      setSearchResults(results);
    } catch {
      setApiUnavailable(true);
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setSelectedDocId(null);
      setErrorMessage(null);
      fetchDocuments(query);
    }
  }, [isOpen, query, fetchDocuments]);

  if (!isOpen) return null;

  const handleLink = async () => {
    if (!selectedDocId) return;
    const doc = searchResults.find((d) => d.id === selectedDocId);
    if (!doc) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await onMatchSelected(doc.id, doc.documentType);
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Manual matching requires backend connectivity.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (val: number) =>
    `${currency} ${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg">
              <Link2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Manual Document Matching</h3>
              <p className="text-xs text-slate-500">
                Search and select an extracted source document to link with this bank transaction
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b border-slate-200 bg-white">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by Reference, Document No, Vendor, or Amount..."
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-2.5 text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin mb-2 text-purple-600" />
              <span className="text-xs">Searching documents in database...</span>
            </div>
          ) : apiUnavailable ? (
            <div className="py-12 text-center text-slate-400">
              <AlertCircle className="w-8 h-8 mx-auto mb-2 text-amber-500" />
              <p className="text-sm font-semibold text-slate-700">Manual matching data is currently unavailable.</p>
              <p className="text-xs text-slate-400 mt-1">Backend service connection required to fetch document records.</p>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <FileText className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p className="text-sm font-semibold text-slate-700">No matching documents found</p>
              <p className="text-xs text-slate-400 mt-1">Try refining your search query or upload new payment documents.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {searchResults.map((doc) => {
                const isSelected = selectedDocId === doc.id;
                const diff = Math.abs(bankAmount - doc.amount);
                return (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-purple-600 bg-purple-50/50 ring-2 ring-purple-100'
                        : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                            isSelected
                              ? 'border-purple-600 bg-purple-600 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">
                              {doc.documentNumber || 'Document'}
                            </span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                              {doc.documentType}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {doc.counterparty || 'Unknown Counterparty'} • Date: {formatDate(doc.date)}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-xs font-mono font-bold text-slate-900">
                          {formatCurrency(doc.amount)}
                        </div>
                        <div
                          className={`text-[10px] font-mono mt-0.5 ${
                            diff === 0 ? 'text-emerald-700 font-semibold' : 'text-amber-700'
                          }`}
                        >
                          {diff === 0 ? 'Exact Amount Match' : `Diff: ${formatCurrency(diff)}`}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleLink}
            disabled={isSubmitting || !selectedDocId}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 shadow-sm transition-colors disabled:opacity-50"
          >
            {isSubmitting ? (
              <span>Linking...</span>
            ) : (
              <>
                <Link2 className="w-4 h-4" />
                Link & Reconcile
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
