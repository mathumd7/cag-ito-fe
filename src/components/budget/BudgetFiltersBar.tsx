import React from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Download, Filter, RotateCcw } from 'lucide-react';

export interface BudgetFilterState {
  period: string;
  sectionHead: string;
  projectManager: string;
  costCenter: string;
  vendor: string;
}

interface BudgetFiltersBarProps {
  filters: BudgetFilterState;
  onFilterChange: (key: keyof BudgetFilterState, value: string) => void;
  onReset: () => void;
  onExportExcel: () => void;
}

export const BudgetFiltersBar: React.FC<BudgetFiltersBarProps> = ({
  filters,
  onFilterChange,
  onReset,
  onExportExcel,
}) => {
  return (
    <Card className="p-4 mb-6 shadow-sm border border-slate-200 bg-white">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Filter controls */}
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mr-1">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span>Filters:</span>
          </div>

          {/* Period */}
          <div className="flex flex-col gap-1">
            <select
              value={filters.period}
              onChange={(e) => onFilterChange('period', e.target.value)}
              className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800"
            >
              <option value="FY26-YTD">FY26 (YTD)</option>
              <option value="FY26-Q1">FY26 Q1</option>
              <option value="FY26-Q2">FY26 Q2</option>
              <option value="FY26-Q3">FY26 Q3 (Current)</option>
              <option value="FY26-Q4">FY26 Q4 (Forecast)</option>
              <option value="FY25">FY25 (Full Year)</option>
            </select>
          </div>

          {/* Section Head / Team */}
          <div className="flex flex-col gap-1">
            <select
              value={filters.sectionHead}
              onChange={(e) => onFilterChange('sectionHead', e.target.value)}
              className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800"
            >
              <option value="ALL">All Section Heads</option>
              <option value="Marcus Vance">Marcus Vance (Enterprise Infra)</option>
              <option value="Elena Rostova">Elena Rostova (Port Ops & Logistics)</option>
              <option value="Kenneth Chong">Kenneth Chong (Digital Transformation)</option>
            </select>
          </div>

          {/* Project Manager */}
          <div className="flex flex-col gap-1">
            <select
              value={filters.projectManager}
              onChange={(e) => onFilterChange('projectManager', e.target.value)}
              className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800"
            >
              <option value="ALL">All Project Managers</option>
              <option value="Sarah Jenkins">Sarah Jenkins</option>
              <option value="David Wong">David Wong</option>
              <option value="Kelvin Tan">Kelvin Tan</option>
              <option value="Rachel Sim">Rachel Sim</option>
              <option value="Priya Sundaram">Priya Sundaram</option>
              <option value="Alex Chen">Alex Chen</option>
            </select>
          </div>

          {/* Cost Center */}
          <div className="flex flex-col gap-1">
            <select
              value={filters.costCenter}
              onChange={(e) => onFilterChange('costCenter', e.target.value)}
              className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800"
            >
              <option value="ALL">All Cost Centers</option>
              <option value="CC-IT-101">CC-IT-101 (Cloud & Infra)</option>
              <option value="CC-OPS-202">CC-OPS-202 (Port Ops)</option>
              <option value="CC-DX-303">CC-DX-303 (Digital AI)</option>
            </select>
          </div>

          {/* Reset button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="text-slate-500 hover:text-slate-800 text-xs px-2.5 py-1.5"
            leftIcon={<RotateCcw className="w-3 h-3" />}
          >
            Reset
          </Button>
        </div>

        {/* Export to Excel Button */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onExportExcel}
            className="border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-xs shadow-sm"
            leftIcon={<Download className="w-3.5 h-3.5 text-emerald-600" />}
          >
            Export to Excel (.csv)
          </Button>
        </div>
      </div>
    </Card>
  );
};
