import React from 'react';
import {
  Calendar,
  RefreshCw,
  FileSpreadsheet,
} from 'lucide-react';

interface FinOpsDashboardHeaderProps {
  onRefresh?: () => void;
  onExport?: () => void;
  fiscalYear?: string;
  period?: string;
  onFiscalYearChange?: (fy: string) => void;
  onPeriodChange?: (period: string) => void;
}

export const FinOpsDashboardHeader: React.FC<FinOpsDashboardHeaderProps> = ({
  onRefresh,
  onExport,
  fiscalYear = 'FY26',
  period = 'ytd',
  onFiscalYearChange,
  onPeriodChange,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
      {/* Title & Subtitle */}
      <div>
        <h1 className="text-2xl font-extrabold text-[#111827] tracking-tight font-sans">
          Financial Overview
        </h1>
        <p className="text-xs text-[#4B5563] mt-0.5 font-medium">
          YTD Plan, Actual, Variance &amp; Utilisation
        </p>
      </div>

      {/* Action Controls & Selectors matching Stitch Wireframe */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Fiscal Year Pill Selector */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F5F6FB] border border-[#E6E9F4] shadow-xs">
          <Calendar className="w-3.5 h-3.5 text-[#7C3AED]" />
          <select
            value={fiscalYear}
            onChange={(e) => onFiscalYearChange?.(e.target.value)}
            aria-label="Fiscal Year"
            className="bg-transparent border-none p-0 pr-4 text-xs font-semibold text-[#111827] focus:ring-0 cursor-pointer"
          >
            <option value="FY26">FY26</option>
            <option value="FY25">FY25</option>
          </select>
        </div>

        {/* Reporting Period Pill Selector */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F5F6FB] border border-[#E6E9F4] shadow-xs">
          <span className="w-2 h-2 rounded-full bg-[#06B6D4]" />
          <select
            value={period}
            onChange={(e) => onPeriodChange?.(e.target.value)}
            aria-label="Reporting Period"
            className="bg-transparent border-none p-0 pr-4 text-xs font-semibold text-[#111827] focus:ring-0 cursor-pointer"
          >
            <option value="ytd">YTD (Jan–Nov)</option>
            <option value="q4">Q4 2026</option>
            <option value="nov">Nov 2026</option>
          </select>
        </div>

        {/* Refresh Icon Button */}
        <button
          type="button"
          onClick={onRefresh}
          aria-label="Refresh financial ledgers"
          title="Refresh ledger figures"
          className="w-8 h-8 rounded-full border border-[#E6E9F4] bg-white flex items-center justify-center text-[#4B5563] hover:text-[#111827] hover:bg-[#F5F6FB] transition-colors shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        {/* Export Button matching Stitch (#12102E pill) */}
        <button
          type="button"
          onClick={onExport}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 text-xs font-semibold transition-all shadow-sm"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
          <span>Export</span>
        </button>
      </div>
    </div>
  );
};
