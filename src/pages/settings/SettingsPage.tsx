import React, { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { useToast } from '../../components/common/ToastContext';
import { Save, Shield, Sliders, Database } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { showToast } = useToast();
  const [ocrThreshold, setOcrThreshold] = useState('85');
  const [gstRate, setGstRate] = useState('9.0');
  const [apiBaseUrl, setApiBaseUrl] = useState('http://localhost:8080/api/v1');
  const [autoMatchThreshold, setAutoMatchThreshold] = useState('95');
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveSettings = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      showToast('success', 'Settings Saved', 'Platform processing parameters updated successfully.');
    }, 400);
  };

  return (
    <PageContainer maxWidth="narrow">
      <PageHeader
        title="Platform & Integration Settings"
        subtitle="Configure OCR confidence parameters, GST computation, Spring Boot backend endpoints, and auto-reconciliation thresholds."
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Save className="w-4 h-4" />}
            isLoading={isSaving}
            onClick={handleSaveSettings}
          >
            Save Changes
          </Button>
        }
      />

      <div className="space-y-6">
        {/* OCR & Rule Engine Configuration */}
        <Card
          header={
            <div className="flex items-center gap-2 font-bold text-xs text-slate-800">
              <Sliders className="w-4 h-4 text-brand-600" />
              <span>Document Extraction & Business Rules</span>
            </div>
          }
        >
          <div className="space-y-4">
            <Input
              label="Minimum OCR Confidence Threshold (%)"
              helperText="Invoices with confidence below this threshold will be flagged for Mandatory Review."
              value={ocrThreshold}
              onChange={(e) => setOcrThreshold(e.target.value)}
              type="number"
            />
            <Input
              label="Default GST / Tax Rate (%)"
              helperText="Standard Goods and Services Tax applied during line-item subtotal verification."
              value={gstRate}
              onChange={(e) => setGstRate(e.target.value)}
              type="number"
              step="0.1"
            />
          </div>
        </Card>

        {/* 3-Way Reconciliation Settings */}
        <Card
          header={
            <div className="flex items-center gap-2 font-bold text-xs text-slate-800">
              <Shield className="w-4 h-4 text-emerald-600" />
              <span>3-Way Bank Reconciliation Engine</span>
            </div>
          }
        >
          <div className="space-y-4">
            <Input
              label="Auto-Match Settlement Score (%)"
              helperText="Reconciliations reaching this score will be auto-promoted without manual approval."
              value={autoMatchThreshold}
              onChange={(e) => setAutoMatchThreshold(e.target.value)}
              type="number"
            />
            <Select
              label="Line-Item Level Matching Strategy"
              defaultValue="sku_delivery"
              options={[
                { value: 'sku_delivery', label: 'Match Item Description & Quantity against GRN/DO' },
                { value: 'lump_sum', label: 'Reconcile Total Settlement Debit Only' },
              ]}
            />
          </div>
        </Card>

        {/* Future Spring Boot Integration Endpoint */}
        <Card
          header={
            <div className="flex items-center gap-2 font-bold text-xs text-slate-800">
              <Database className="w-4 h-4 text-indigo-600" />
              <span>Spring Boot REST API Backend Configuration</span>
            </div>
          }
        >
          <div className="space-y-4">
            <Input
              label="Spring Boot REST API Base URL"
              helperText="Target endpoint when switching from mock services to production REST client."
              value={apiBaseUrl}
              onChange={(e) => setApiBaseUrl(e.target.value)}
            />
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
              <p className="font-semibold text-slate-800">Architecture Ready:</p>
              <p className="mt-0.5">
                The frontend service abstraction in <code className="font-mono text-brand-600">src/services/api/</code> is structured to swap the mock latency layer with Axios HTTP calls directly to Spring Boot controllers in Phase 4.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </PageContainer>
  );
};
