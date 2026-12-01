import React from 'react';
import { Search, RotateCcw, Calendar } from 'lucide-react';
import { FilterState } from '../types/reconciliation.types';
import { DateInput } from '../../../components/common/DateInput';

interface ReconciliationFiltersProps {
  filters: FilterState;
  onFilterChange: (newFilters: Partial<FilterState>) => void;
  onResetFilters: () => void;
  totalResults: number;
  suppliers: string[];
  currencies: string[];
}

export const ReconciliationFilters: React.FC<ReconciliationFiltersProps> = ({
  filters,
  onFilterChange,
  onResetFilters,
  totalResults,
  suppliers,
  currencies,
}) => {
  const isFiltered =
    filters.status !== 'ALL' ||
    filters.supplier !== 'ALL' ||
    filters.currency !== 'ALL' ||
    filters.confidence !== 'ALL' ||
    filters.dateFrom !== '' ||
    filters.dateTo !== '' ||
    filters.searchQuery.trim() !== '';

  return (
    <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-2xs mb-4 space-y-3">
      {/* Top Search & Primary Filters Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        {/* Search Bar */}
        <div className="lg:col-span-4 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search transaction, reference, invoice, supplier..."
            value={filters.searchQuery}
            onChange={(e) => onFilterChange({ searchQuery: e.target.value })}
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-colors text-slate-900 placeholder:text-slate-400"
          />
        </div>

        {/* Status Filter */}
        <div className="lg:col-span-2">
          <select
            value={filters.status}
            onChange={(e) => onFilterChange({ status: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-700 font-medium"
          >
            <option value="ALL">Status: All Statuses</option>
            <option value="MATCHED">Matched</option>
            <option value="PARTIAL">Partial Matches</option>
            <option value="UNMATCHED">Unmatched</option>
            <option value="APPROVED">Approved</option>
            <option value="OVERRIDDEN">Overridden</option>
            <option value="EXCEPTIONS">Exceptions Only</option>
          </select>
        </div>

        {/* Vendor / Supplier Filter */}
        <div className="lg:col-span-2">
          <select
            value={filters.supplier}
            onChange={(e) => onFilterChange({ supplier: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-700 font-medium"
          >
            <option value="ALL">Vendor: All Vendors</option>
            {suppliers.map((supplier) => (
              <option key={supplier} value={supplier}>{supplier}</option>
            ))}
          </select>
        </div>

        {/* Currency Filter */}
        <div className="lg:col-span-2">
          <select
            value={filters.currency}
            onChange={(e) => onFilterChange({ currency: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-700 font-medium"
          >
            <option value="ALL">Currency: All</option>
            {currencies.map((currency) => (
              <option key={currency} value={currency}>{currency}</option>
            ))}
            <option value="EUR">EUR - Euro</option>
          </select>
        </div>

        {/* Confidence Filter */}
        <div className="lg:col-span-2">
          <select
            value={filters.confidence}
            onChange={(e) => onFilterChange({ confidence: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-700 font-medium"
          >
            <option value="ALL">Confidence: All</option>
            <option value="HIGH">High (90% - 100%)</option>
            <option value="MEDIUM">Medium (70% - 89%)</option>
            <option value="LOW">Low (&lt; 70%)</option>
            <option value="ZERO">Unmatched (0%)</option>
          </select>
        </div>
      </div>

      {/* Date Range & Clear Filters Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-slate-100">
        <div className="flex items-center gap-2 text-xs text-slate-600 flex-wrap">
          <div className="flex items-center gap-1.5 font-medium text-slate-700">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <span>Transaction Date:</span>
          </div>
          <div className="w-32">
            <DateInput
              value={filters.dateFrom}
              onChange={(e) => onFilterChange({ dateFrom: e.target.value })}
              placeholder="DD-MM-YYYY"
              className="py-1 px-2 text-xs"
            />
          </div>
          <span className="text-slate-400">to</span>
          <div className="w-32">
            <DateInput
              value={filters.dateTo}
              onChange={(e) => onFilterChange({ dateTo: e.target.value })}
              placeholder="DD-MM-YYYY"
              className="py-1 px-2 text-xs"
            />
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 text-xs">
          <span className="text-slate-500 font-medium">
            Showing <strong className="text-slate-900 font-semibold">{totalResults}</strong> transactions
          </span>

          {isFiltered && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-medium px-2 py-1 rounded hover:bg-rose-50 transition-colors"
            >
              <RotateCcw className="w-3 h-3" /> Clear Filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
