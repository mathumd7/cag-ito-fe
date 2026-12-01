import React, { useState, useMemo } from 'react';
import {
  Search,
  Send,
  Plus,
  AlertTriangle,
  Cloud,
  ChevronDown,
  X,
} from 'lucide-react';
import { useToast } from '../../components/common/ToastContext';
import {
  INITIAL_LLM_CONFIGS,
  LlmConfiguration,
  LlmModelType,
  ORGANIZATIONS,
  PROVIDER_META,
} from './llm/providerMetaConfig';
import { LlmConfigCard } from './llm/LlmConfigCard';
import { LlmConfigFormModal } from './llm/LlmConfigFormModal';
import { LlmTestPromptModal } from './llm/LlmTestPromptModal';

type ConfirmAction =
  | { type: 'activate'; config: LlmConfiguration }
  | { type: 'deactivate'; config: LlmConfiguration }
  | { type: 'delete'; config: LlmConfiguration }
  | null;

export const LLMConfigurationPage: React.FC = () => {
  const { showToast } = useToast();

  const [configs, setConfigs] = useState<LlmConfiguration[]>(INITIAL_LLM_CONFIGS);
  const [selectedOrg, setSelectedOrg] = useState<string>(ORGANIZATIONS[0]);
  const [activeTab, setActiveTab] = useState<LlmModelType>('chat');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal states
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingConfig, setEditingConfig] = useState<LlmConfiguration | null>(null);
  const [testPromptOpen, setTestPromptOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);

  const orgTabConfigs = useMemo(
    () =>
      configs.filter(
        (c) => c.organization === selectedOrg && c.modelType === activeTab
      ),
    [configs, selectedOrg, activeTab]
  );

  const filteredConfigs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return orgTabConfigs;
    return orgTabConfigs.filter((c) => {
      const provName = PROVIDER_META[c.provider].name.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.modelName.toLowerCase().includes(q) ||
        provName.includes(q)
      );
    });
  }, [orgTabConfigs, searchQuery]);

  const activeChatConfig = useMemo(
    () =>
      configs.find(
        (c) =>
          c.organization === selectedOrg &&
          c.modelType === 'chat' &&
          c.isActive
      ) || null,
    [configs, selectedOrg]
  );

  const hasActiveInTab = orgTabConfigs.some((c) => c.isActive);

  const handleOpenCreate = () => {
    setFormMode('create');
    setEditingConfig(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (config: LlmConfiguration) => {
    setFormMode('edit');
    setEditingConfig(config);
    setFormModalOpen(true);
  };

  const handleSaveConfig = (
    data: Omit<LlmConfiguration, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>,
    editId?: string
  ) => {
    const today = 'Nov 25, 2026';
    if (editId) {
      setConfigs((prev) =>
        prev.map((c) =>
          c.id === editId ? { ...c, ...data, updatedAt: today } : c
        )
      );
      showToast('success', 'Configuration Updated', `${data.name} saved.`);
    } else {
      const isFirstInScope = !configs.some(
        (c) => c.organization === data.organization && c.modelType === data.modelType
      );
      const newConfig: LlmConfiguration = {
        ...data,
        id: `llm-${Date.now()}`,
        isActive: isFirstInScope,
        createdAt: today,
        updatedAt: today,
      };
      setConfigs((prev) => [newConfig, ...prev]);
      setSelectedOrg(data.organization);
      showToast('success', 'Configuration Added', `${data.name} created.`);
    }
    setFormModalOpen(false);
  };

  const handleTestConnection = async (config: LlmConfiguration) => {
    await new Promise((res) => setTimeout(res, 550));
    showToast(
      'success',
      'Connection Healthy',
      `${PROVIDER_META[config.provider].name} (${config.modelName}) responded in 142ms.`
    );
  };

  const handleConfirmProceed = () => {
    if (!confirmAction) return;
    const { type, config } = confirmAction;

    if (type === 'activate') {
      setConfigs((prev) =>
        prev.map((c) => {
          if (
            c.organization === config.organization &&
            c.modelType === config.modelType
          ) {
            return { ...c, isActive: c.id === config.id };
          }
          return c;
        })
      );
      showToast('success', 'LLM Activated', `${config.name} is now active for ${config.organization}.`);
    } else if (type === 'deactivate') {
      setConfigs((prev) =>
        prev.map((c) => (c.id === config.id ? { ...c, isActive: false } : c))
      );
      showToast('info', 'LLM Deactivated', `${config.name} has been deactivated.`);
    } else if (type === 'delete') {
      setConfigs((prev) => prev.filter((c) => c.id !== config.id));
      showToast('success', 'Configuration Deleted', `${config.name} was removed.`);
    }
    setConfirmAction(null);
  };

  const existingActiveForReplace =
    confirmAction?.type === 'activate'
      ? configs.find(
          (c) =>
            c.organization === confirmAction.config.organization &&
            c.modelType === confirmAction.config.modelType &&
            c.isActive &&
            c.id !== confirmAction.config.id
        )
      : null;

  return (
    <div className="w-full bg-white dark:bg-[#0f1117] min-h-[calc(100vh-4rem)] p-3 sm:p-4 lg:p-5 transition-colors duration-200">
      <div className="w-full flex flex-col gap-4">
        {/* A. Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              LLM Configuration
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Configure the LLM provider used for AI features. Only one active LLM per organization.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={!activeChatConfig}
              onClick={() => setTestPromptOpen(true)}
              title={
                activeChatConfig
                  ? `Test ${activeChatConfig.name}`
                  : 'Activate a Chat LLM to send a test prompt'
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-[#181b24] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-purple-300 dark:hover:border-purple-700 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Send className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              Send Test Prompt
            </button>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add LLM
            </button>
          </div>
        </div>

        {/* B. Filter & Scope Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#181b24] pl-9 pr-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-600"
            />
          </div>

          <div className="relative min-w-[180px]">
            <select
              value={selectedOrg}
              onChange={(e) => setSelectedOrg(e.target.value)}
              aria-label="Organization"
              className="w-full appearance-none rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#181b24] px-3.5 py-2 pr-8 text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 cursor-pointer"
            >
              {ORGANIZATIONS.map((org) => (
                <option key={org} value={org}>
                  {org}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Conditional Warning Banner */}
        {selectedOrg && orgTabConfigs.length > 0 && !hasActiveInTab && (
          <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs font-medium text-amber-800 dark:text-amber-300">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>No active LLM — AI features are disabled. Activate one below.</span>
          </div>
        )}

        {/* C. Model Type Tabs */}
        <div className="flex items-center gap-6 border-b border-slate-200 dark:border-slate-800">
          {(['chat', 'embedding'] as const).map((tab) => {
            const isCurrent = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`pb-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer capitalize ${
                  isCurrent
                    ? 'border-purple-700 text-purple-700 dark:text-purple-400 dark:border-purple-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {tab === 'chat' ? 'Chat' : 'Embedding'}
              </button>
            );
          })}
        </div>

        {/* D. Configuration Card Grid / Empty States */}
        {!selectedOrg ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#181b24] p-12 text-center text-xs text-slate-500 dark:text-slate-400">
            Pick an organization to manage its LLMs.
          </div>
        ) : orgTabConfigs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#181b24] p-12 flex flex-col items-center justify-center text-center gap-3">
            <div className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-white">
                No {activeTab} LLM configured for {selectedOrg}.
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Connect a provider like OpenAI, AWS Bedrock, or a Local LLM to enable AI features.
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add LLM
            </button>
          </div>
        ) : filteredConfigs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#181b24] p-10 text-center text-xs text-slate-500 dark:text-slate-400">
            No configurations match &lsquo;{searchQuery}&rsquo;.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredConfigs.map((cfg) => (
                <LlmConfigCard
                  key={cfg.id}
                  config={cfg}
                  onTest={handleTestConnection}
                  onRequestActivate={(c) => setConfirmAction({ type: 'activate', config: c })}
                  onRequestDeactivate={(c) => setConfirmAction({ type: 'deactivate', config: c })}
                  onEdit={handleOpenEdit}
                  onRequestDelete={(c) => setConfirmAction({ type: 'delete', config: c })}
                />
              ))}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Showing <strong>1–{filteredConfigs.length}</strong> of{' '}
              <strong>{orgTabConfigs.length}</strong> configurations
            </p>
          </>
        )}
      </div>

      {/* Modal 1: Add / Edit Form */}
      <LlmConfigFormModal
        isOpen={formModalOpen}
        mode={formMode}
        modelType={activeTab}
        defaultOrganization={selectedOrg}
        initialConfig={editingConfig}
        onClose={() => setFormModalOpen(false)}
        onSave={handleSaveConfig}
      />

      {/* Modal 2: Send Test Prompt */}
      <LlmTestPromptModal
        isOpen={testPromptOpen}
        activeConfig={activeChatConfig}
        onClose={() => setTestPromptOpen(false)}
      />

      {/* Modal 3: Confirmations */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#181b24] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {confirmAction.type === 'activate'
                  ? 'Activate LLM Configuration'
                  : confirmAction.type === 'deactivate'
                    ? 'Deactivate LLM Configuration'
                    : 'Delete LLM Configuration'}
              </h3>
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {confirmAction.type === 'activate' && existingActiveForReplace ? (
                <>
                  Activating <strong>{confirmAction.config.name}</strong> will automatically deactivate{' '}
                  <strong>{existingActiveForReplace.name}</strong> for{' '}
                  <strong>{confirmAction.config.organization}</strong>.
                </>
              ) : confirmAction.type === 'activate' ? (
                <>
                  Activate <strong>{confirmAction.config.name}</strong> for{' '}
                  <strong>{confirmAction.config.organization}</strong>?
                </>
              ) : confirmAction.type === 'deactivate' ? (
                <>
                  Deactivating <strong>{confirmAction.config.name}</strong> will stop AI features for{' '}
                  <strong>{confirmAction.config.organization}</strong> until another configuration is activated.
                </>
              ) : (
                <>
                  Are you sure you want to permanently delete{' '}
                  <strong>{confirmAction.config.name}</strong>? This action cannot be undone.
                </>
              )}
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmProceed}
                className={`px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer ${
                  confirmAction.type === 'delete'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : confirmAction.type === 'deactivate'
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {confirmAction.type === 'activate'
                  ? 'Activate'
                  : confirmAction.type === 'deactivate'
                    ? 'Deactivate'
                    : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
