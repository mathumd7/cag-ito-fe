import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FolderSync,
  KeyRound,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import { FloatingAlert } from '../../components/common/FloatingAlert';

interface TeamsFolderSource {
  id: string;
  label: string;
  folderUrl: string;
}

interface BudgetSourceConfig {
  folders: TeamsFolderSource[];
  tenantId: string;
  clientId: string;
  clientSecret: string;
}

interface IngestedBudgetFile {
  id: string;
  fileName: string;
  fileSize: string;
  sourceLabel: string;
  uploadedBy: string;
  uploadedInTeamsAt: string;
  ingestedAt: string;
  recordsCount: number;
  status: 'Synced' | 'Processing';
}

const INITIAL_CONFIG: BudgetSourceConfig = {
  folders: [
    {
      id: 'src-1',
      label: 'Platform & Cloud — FY26 Budget',
      folderUrl:
        'https://enterprise.sharepoint.com/sites/FinOpsGovernance/Shared%20Documents/Platform-Cloud-FY26',
    },
    {
      id: 'src-2',
      label: 'Data & AI Ops — FY26 Budget',
      folderUrl:
        'https://enterprise.sharepoint.com/sites/FinOpsGovernance/Shared%20Documents/Data-AI-FY26',
    },
    {
      id: 'src-3',
      label: 'Enterprise Security — FY26 Budget',
      folderUrl:
        'https://enterprise.sharepoint.com/sites/FinOpsGovernance/Shared%20Documents/Security-FY26',
    },
  ],
  tenantId: '7f4a9c2e-8b1d-4e3a-9c52-1a6d8e0f4b21',
  clientId: '3c91d4a8-2f7b-419c-b8e4-90a2d5f1c738',
  clientSecret: '••••••••••••••••••••••••••••',
};

const INITIAL_INGESTED_FILES: IngestedBudgetFile[] = [
  {
    id: 'bf-1',
    fileName: 'Platform_Cloud_FY26_Budget_v3.xlsx',
    fileSize: '428 KB',
    sourceLabel: 'Platform & Cloud — FY26 Budget',
    uploadedBy: 'Marcus Chen',
    uploadedInTeamsAt: 'Nov 26, 2026 · 09:15 AM',
    ingestedAt: 'Nov 26, 2026 · 09:20 AM',
    recordsCount: 42,
    status: 'Synced',
  },
  {
    id: 'bf-2',
    fileName: 'Data_AI_Ops_Q4_Reallocation.xlsx',
    fileSize: '312 KB',
    sourceLabel: 'Data & AI Ops — FY26 Budget',
    uploadedBy: 'David Lindqvist',
    uploadedInTeamsAt: 'Nov 25, 2026 · 04:40 PM',
    ingestedAt: 'Nov 25, 2026 · 04:45 PM',
    recordsCount: 29,
    status: 'Synced',
  },
  {
    id: 'bf-3',
    fileName: 'Enterprise_Security_FY26_Plan.xlsx',
    fileSize: '264 KB',
    sourceLabel: 'Enterprise Security — FY26 Budget',
    uploadedBy: 'Priya Nair',
    uploadedInTeamsAt: 'Nov 24, 2026 · 11:10 AM',
    ingestedAt: 'Nov 24, 2026 · 11:15 AM',
    recordsCount: 24,
    status: 'Synced',
  },
  {
    id: 'bf-4',
    fileName: 'Platform_Cloud_Nov_Variance_Update.xlsx',
    fileSize: '196 KB',
    sourceLabel: 'Platform & Cloud — FY26 Budget',
    uploadedBy: 'Claire Bennett',
    uploadedInTeamsAt: 'Nov 22, 2026 · 02:05 PM',
    ingestedAt: 'Nov 22, 2026 · 02:10 PM',
    recordsCount: 18,
    status: 'Synced',
  },
];

export const BudgetSourceConfigurationPage: React.FC = () => {
  const [savedConfig, setSavedConfig] = useState<BudgetSourceConfig>(INITIAL_CONFIG);
  const [folders, setFolders] = useState<TeamsFolderSource[]>(INITIAL_CONFIG.folders);
  const [tenantId, setTenantId] = useState(INITIAL_CONFIG.tenantId);
  const [clientId, setClientId] = useState(INITIAL_CONFIG.clientId);
  const [clientSecret, setClientSecret] = useState(INITIAL_CONFIG.clientSecret);

  const [ingestedFiles, setIngestedFiles] = useState<IngestedBudgetFile[]>(
    INITIAL_INGESTED_FILES
  );
  const [fileSearch, setFileSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('ALL');

  const [showSecret, setShowSecret] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isConnected, setIsConnected] = useState(true);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!errorMessage && !successMessage) return;
    const timer = window.setTimeout(() => {
      setErrorMessage(null);
      setSuccessMessage(null);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [errorMessage, successMessage]);

  const handleCopy = async (field: string, value: string) => {
    if (!value.trim()) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      setErrorMessage('Clipboard access denied by browser.');
    }
  };

  const handleAddFolder = () => {
    setFolders((prev) => [
      ...prev,
      {
        id: `src-${Date.now()}`,
        label: '',
        folderUrl: '',
      },
    ]);
  };

  const handleUpdateFolder = (
    id: string,
    field: 'label' | 'folderUrl',
    value: string
  ) => {
    setFolders((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveFolder = (id: string) => {
    if (folders.length <= 1) return;
    setFolders((prev) => prev.filter((item) => item.id !== id));
  };

  const validateFields = (): boolean => {
    setErrorMessage(null);
    if (!tenantId.trim() || !clientId.trim()) {
      setErrorMessage('Tenant ID and Client ID are required.');
      return false;
    }

    for (let i = 0; i < folders.length; i += 1) {
      const f = folders[i];
      if (!f.label.trim() || !f.folderUrl.trim()) {
        setErrorMessage(`Please fill in both Label Name and Folder URL for row ${i + 1}.`);
        return false;
      }
      try {
        const parsed = new URL(f.folderUrl.trim());
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
          setErrorMessage(`Row ${i + 1} Folder URL must start with https:// or http://.`);
          return false;
        }
      } catch {
        setErrorMessage(`Row ${i + 1} has an invalid Microsoft Teams / SharePoint URL.`);
        return false;
      }
    }
    return true;
  };

  const handleTestConnection = () => {
    if (!validateFields()) return;
    setIsTesting(true);
    setSuccessMessage(null);
    window.setTimeout(() => {
      setIsTesting(false);
      setIsConnected(true);
      setSuccessMessage(
        `Verified connection across ${folders.length} Microsoft Teams folder${
          folders.length > 1 ? 's' : ''
        }.`
      );
    }, 500);
  };

  const handleSyncNow = () => {
    if (!validateFields()) return;
    setIsSyncing(true);
    setSuccessMessage(null);
    window.setTimeout(() => {
      setIsSyncing(false);
      const nowLabel = 'Today, Just now';
      setIngestedFiles((prev) =>
        prev.map((file, idx) =>
          idx === 0 ? { ...file, ingestedAt: nowLabel, status: 'Synced' } : file
        )
      );
      setSuccessMessage('Checked Microsoft Teams folders for new budget Excel uploads.');
    }, 550);
  };

  const handleReset = () => {
    setFolders(savedConfig.folders);
    setTenantId(savedConfig.tenantId);
    setClientId(savedConfig.clientId);
    setClientSecret(savedConfig.clientSecret);
    setErrorMessage(null);
    setSuccessMessage('Restored last saved Microsoft Teams budget source settings.');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateFields()) return;
    setIsSaving(true);
    setSuccessMessage(null);

    window.setTimeout(() => {
      const normalizedFolders = folders.map((f) => ({
        ...f,
        label: f.label.trim(),
        folderUrl: f.folderUrl.trim(),
      }));
      const updated: BudgetSourceConfig = {
        folders: normalizedFolders,
        tenantId: tenantId.trim(),
        clientId: clientId.trim(),
        clientSecret,
      };
      setSavedConfig(updated);
      setFolders(normalizedFolders);
      setIsSaving(false);
      setIsConnected(true);
      setSuccessMessage(
        `Saved ${normalizedFolders.length} Teams folder source${
          normalizedFolders.length > 1 ? 's' : ''
        } and Entra ID credentials.`
      );
    }, 450);
  };

  const isDirty =
    JSON.stringify(folders) !== JSON.stringify(savedConfig.folders) ||
    tenantId !== savedConfig.tenantId ||
    clientId !== savedConfig.clientId ||
    clientSecret !== savedConfig.clientSecret;

  const filteredFiles = ingestedFiles.filter((file) => {
    const matchesSearch =
      file.fileName.toLowerCase().includes(fileSearch.toLowerCase()) ||
      file.uploadedBy.toLowerCase().includes(fileSearch.toLowerCase()) ||
      file.sourceLabel.toLowerCase().includes(fileSearch.toLowerCase());
    const matchesSource =
      sourceFilter === 'ALL' || file.sourceLabel === sourceFilter;
    return matchesSearch && matchesSource;
  });

  const uniqueSourceLabels = Array.from(
    new Set([
      ...folders.map((f) => f.label.trim()).filter(Boolean),
      ...ingestedFiles.map((f) => f.sourceLabel),
    ])
  );

  return (
    <div className="w-full bg-white dark:bg-[#0f1117] min-h-[calc(100vh-4rem)] p-3 sm:p-4 lg:p-5 transition-colors duration-200">
      <FloatingAlert
        errorMessage={errorMessage}
        successMessage={successMessage}
        onDismiss={() => {
          setErrorMessage(null);
          setSuccessMessage(null);
        }}
      />

      <div className="w-full flex flex-col gap-5">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/50 flex items-center justify-center text-purple-700 dark:text-purple-300 shrink-0 shadow-2xs">
              <FolderSync className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Budget Source Configuration
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Configure Microsoft Teams folders and review ingested budget Excel workbooks.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                isConnected
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/50'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/50'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isConnected ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {isConnected ? 'Connected' : 'Pending Verification'}
            </span>
          </div>
        </div>

        {/* Main Configuration Form */}
        <form
          onSubmit={handleSave}
          className="w-full bg-white/95 dark:bg-[#181b24] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col gap-6 transition-colors"
        >
          {/* Section 1: Multiple Teams Folder Paths */}
          <div className="space-y-4">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Microsoft Teams Folder Paths
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Add one or more SharePoint / Teams folder URLs with their label names.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddFolder}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Folder</span>
              </button>
            </div>

            <div className="space-y-3">
              {folders.map((folder, index) => (
                <div
                  key={folder.id}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-3 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-[#12151e]/60 items-end"
                >
                  <div className="lg:col-span-4 flex flex-col gap-1.5">
                    <label
                      htmlFor={`folder-label-${folder.id}`}
                      className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Label Name {index + 1} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id={`folder-label-${folder.id}`}
                      type="text"
                      required
                      value={folder.label}
                      onChange={(e) =>
                        handleUpdateFolder(folder.id, 'label', e.target.value)
                      }
                      placeholder="e.g. Platform & Cloud — FY26 Budget"
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#202433] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                    />
                  </div>

                  <div className="lg:col-span-7 flex flex-col gap-1.5">
                    <label
                      htmlFor={`folder-url-${folder.id}`}
                      className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Teams / SharePoint Folder URL <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <input
                        id={`folder-url-${folder.id}`}
                        type="url"
                        required
                        value={folder.folderUrl}
                        onChange={(e) =>
                          handleUpdateFolder(folder.id, 'folderUrl', e.target.value)
                        }
                        placeholder="https://tenant.sharepoint.com/sites/FinOps/Shared%20Documents/Budgets"
                        className="w-full pl-3.5 pr-20 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#202433] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                      />
                      <div className="absolute right-2 flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleCopy(`folder-${folder.id}`, folder.folderUrl)}
                          title="Copy Folder URL"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          {copiedField === `folder-${folder.id}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {folder.folderUrl.trim().startsWith('http') && (
                          <a
                            href={folder.folderUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open SharePoint Folder"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-1 flex justify-end">
                    <button
                      type="button"
                      disabled={folders.length <= 1}
                      onClick={() => handleRemoveFolder(folder.id)}
                      title="Remove Folder Source"
                      aria-label={`Remove ${folder.label || `folder ${index + 1}`}`}
                      className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-300 dark:hover:border-rose-800 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Entra ID Credentials */}
          <div className="space-y-4">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Microsoft Entra ID App Credentials
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Application identity used to read budget Excel files from Microsoft Teams.
                </p>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <KeyRound className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                Graph API Read-Only
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Tenant ID */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="budget-tenant-id"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Tenant ID <span className="text-rose-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    id="budget-tenant-id"
                    type="text"
                    required
                    value={tenantId}
                    onChange={(e) => setTenantId(e.target.value)}
                    placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                    className="w-full pl-3.5 pr-10 py-2.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#202433] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopy('tenantId', tenantId)}
                    title="Copy Tenant ID"
                    className="absolute right-2.5 p-1.5 rounded-lg text-slate-400 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    {copiedField === 'tenantId' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Client ID */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="budget-client-id"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Client ID <span className="text-rose-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    id="budget-client-id"
                    type="text"
                    required
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                    className="w-full pl-3.5 pr-10 py-2.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#202433] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopy('clientId', clientId)}
                    title="Copy Client ID"
                    className="absolute right-2.5 p-1.5 rounded-lg text-slate-400 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    {copiedField === 'clientId' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Client Secret */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="budget-client-secret"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Client Secret
                </label>
                <div className="relative flex items-center">
                  <input
                    id="budget-client-secret"
                    type={showSecret ? 'text' : 'password'}
                    value={clientSecret}
                    onCopy={(e) => e.preventDefault()}
                    onCut={(e) => e.preventDefault()}
                    onChange={(e) => setClientSecret(e.target.value)}
                    placeholder="Enter Azure App Client Secret"
                    className="w-full pl-3.5 pr-10 py-2.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#202433] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret((prev) => !prev)}
                    aria-label={showSecret ? 'Hide client secret' : 'Show client secret'}
                    className="absolute right-2.5 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={isTesting}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#202433] hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
              <span>{isTesting ? 'Verifying...' : 'Test Connection'}</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleReset}
                disabled={!isDirty || isSaving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 shadow-xs transition-colors cursor-pointer disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Saving...' : 'Save Configuration'}</span>
              </button>
            </div>
          </div>
        </form>

        {/* Section 3: Ingested Budget Excel Files Table */}
        <section className="w-full bg-white/95 dark:bg-[#181b24] border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden transition-colors">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Ingested Budget Excel Files
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Audit trail of budget workbooks fetched from Microsoft Teams into the application.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="search"
                  value={fileSearch}
                  onChange={(e) => setFileSearch(e.target.value)}
                  placeholder="Search..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#202433] text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-purple-500/20"
                />
              </div>

              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                aria-label="Filter by source folder"
                className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#202433] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/20 cursor-pointer"
              >
                <option value="ALL">All Sources</option>
                {uniqueSourceLabels.map((lbl) => (
                  <option key={lbl} value={lbl}>
                    {lbl}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleSyncNow}
                disabled={isSyncing}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 dark:bg-[#202433] border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Excel File</th>
                  <th className="py-3.5 px-4">Source Folder</th>
                  <th className="py-3.5 px-4">Uploaded By</th>
                  <th className="py-3.5 px-4">Uploaded in Teams / Excel</th>
                  <th className="py-3.5 px-4">Synced to App</th>
                  <th className="py-3.5 px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-xs">
                {filteredFiles.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No ingested budget Excel files match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredFiles.map((file) => (
                    <tr
                      key={file.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-emerald-100/80 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                            <FileSpreadsheet className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">
                              {file.fileName}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {file.fileSize} · {file.recordsCount} budget lines
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 dark:text-slate-200 font-medium">
                        {file.sourceLabel}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200">
                        {file.uploadedBy}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                        {file.uploadedInTeamsAt}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                        {file.ingestedAt}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            file.status === 'Synced'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              file.status === 'Synced' ? 'bg-emerald-500' : 'bg-amber-500'
                            }`}
                          />
                          {file.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export default BudgetSourceConfigurationPage;
