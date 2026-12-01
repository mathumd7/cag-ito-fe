import React, { useState, useEffect } from 'react';
import { X, Eye, EyeOff, AlertCircle, Server, ChevronDown } from 'lucide-react';
import {
  LlmConfiguration,
  LlmModelType,
  LlmProviderId,
  ORGANIZATIONS,
  PROVIDER_META,
} from './providerMetaConfig';

interface LlmConfigFormModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  modelType: LlmModelType;
  defaultOrganization: string;
  initialConfig?: LlmConfiguration | null;
  onClose: () => void;
  onSave: (configData: Omit<LlmConfiguration, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>, editId?: string) => void;
}

export const LlmConfigFormModal: React.FC<LlmConfigFormModalProps> = ({
  isOpen,
  mode,
  modelType,
  defaultOrganization,
  initialConfig,
  onClose,
  onSave,
}) => {
  const [provider, setProvider] = useState<LlmProviderId | ''>('');
  const [organization, setOrganization] = useState(defaultOrganization);
  const [name, setName] = useState('');
  const [credentials, setCredentials] = useState<Record<string, string>>({});
  const [visibleSecrets, setVisibleSecrets] = useState<Record<string, boolean>>({});
  const [modelName, setModelName] = useState('');

  // Chat params
  const [maxTokens, setMaxTokens] = useState(4096);
  const [temperature, setTemperature] = useState(0.7);
  const [topP, setTopP] = useState(1.0);

  // Embedding params
  const [dimensions, setDimensions] = useState(1536);
  const [contextWindow, setContextWindow] = useState(8191);

  // Common params
  const [maxRetries, setMaxRetries] = useState(3);
  const [timeoutSeconds, setTimeoutSeconds] = useState(60);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [topError, setTopError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setTopError(null);
    setVisibleSecrets({});

    if (mode === 'edit' && initialConfig) {
      setProvider(initialConfig.provider);
      setOrganization(initialConfig.organization);
      setName(initialConfig.name);
      // Keep password fields blank in edit mode so user only enters if changing
      const meta = PROVIDER_META[initialConfig.provider];
      const prefilled: Record<string, string> = {};
      meta.fields.forEach((f) => {
        prefilled[f.key] = f.type === 'password' ? '' : (initialConfig.credentials[f.key] || '');
      });
      setCredentials(prefilled);
      setModelName(initialConfig.modelName);
      setMaxTokens(initialConfig.maxTokens ?? 4096);
      setTemperature(initialConfig.temperature ?? 0.7);
      setTopP(initialConfig.topP ?? 1.0);
      setDimensions(initialConfig.dimensions ?? 1536);
      setContextWindow(initialConfig.contextWindow ?? 8191);
      setMaxRetries(initialConfig.maxRetries);
      setTimeoutSeconds(initialConfig.timeoutSeconds);
    } else {
      setProvider('');
      setOrganization(defaultOrganization || ORGANIZATIONS[0]);
      setName('');
      setCredentials({});
      setModelName('');
      setMaxTokens(4096);
      setTemperature(0.7);
      setTopP(1.0);
      setDimensions(1536);
      setContextWindow(8191);
      setMaxRetries(3);
      setTimeoutSeconds(60);
    }
  }, [isOpen, mode, initialConfig, defaultOrganization]);

  if (!isOpen) return null;

  const activeMeta = provider ? PROVIDER_META[provider] : null;
  const suggestedModels = activeMeta
    ? modelType === 'chat'
      ? activeMeta.chatModels
      : activeMeta.embeddingModels
    : [];

  const handleProviderChange = (newProv: LlmProviderId | '') => {
    setProvider(newProv);
    setErrors({});
    setTopError(null);
    if (newProv) {
      const meta = PROVIDER_META[newProv];
      setModelName(modelType === 'chat' ? meta.defaultChatModel : meta.defaultEmbeddingModel);
      const initCreds: Record<string, string> = {};
      meta.fields.forEach((f) => {
        initCreds[f.key] = f.chips && f.chips.length > 0 ? f.chips[0] : '';
      });
      setCredentials(initCreds);
    } else {
      setModelName('');
      setCredentials({});
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!provider || !activeMeta) {
      setTopError('Please select an LLM provider.');
      return;
    }

    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = 'Configuration name is required.';
    if (!modelName.trim()) nextErrors.modelName = 'Model name is required.';

    activeMeta.fields.forEach((f) => {
      const val = (credentials[f.key] || '').trim();
      const isSecretEditOptional = mode === 'edit' && f.type === 'password';
      if (f.required && !isSecretEditOptional && !val) {
        nextErrors[f.key] = `${f.label} is required.`;
      } else if (f.type === 'url' && val) {
        try {
          new URL(val);
        } catch {
          nextErrors[f.key] = 'Please enter a valid URL (e.g. https://...).';
        }
      }
    });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setTopError('Please fix the highlighted validation errors before saving.');
      return;
    }

    const finalCredentials: Record<string, string> = { ...credentials };
    if (mode === 'edit' && initialConfig) {
      activeMeta.fields.forEach((f) => {
        if (f.type === 'password' && !finalCredentials[f.key]) {
          finalCredentials[f.key] = initialConfig.credentials[f.key] || '••••••••••••••••';
        }
      });
    }

    onSave(
      {
        organization,
        modelType,
        provider,
        name: name.trim(),
        modelName: modelName.trim(),
        credentials: finalCredentials,
        ...(modelType === 'chat'
          ? { maxTokens, temperature, topP }
          : { dimensions, contextWindow }),
        maxRetries,
        timeoutSeconds,
      },
      mode === 'edit' && initialConfig ? initialConfig.id : undefined
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl max-h-[90vh] bg-white dark:bg-[#181b24] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              {mode === 'create' ? 'Add' : 'Edit'}{' '}
              {modelType === 'chat' ? 'Chat' : 'Embedding'} LLM Configuration
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Configure the connection details for this provider.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
          {topError && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{topError}</span>
            </div>
          )}

          {/* Provider & Organization Row */}
          {mode === 'create' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Provider <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={provider}
                    onChange={(e) => handleProviderChange(e.target.value as LlmProviderId | '')}
                    className="w-full appearance-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f1117] px-3.5 py-2.5 pr-9 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 cursor-pointer"
                  >
                    <option value="">Select a provider</option>
                    {Object.values(PROVIDER_META).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                <span className="text-[11px] text-slate-400">
                  LLM provider for this configuration.
                </span>
              </div>

              {provider && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Organization <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f1117] px-3.5 py-2.5 pr-9 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 cursor-pointer"
                    >
                      {ORGANIZATIONS.map((org) => (
                        <option key={org} value={org}>
                          {org}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                  <span className="text-[11px] text-slate-400">
                    The organization this LLM will be configured for.
                  </span>
                </div>
              )}
            </div>
          ) : (
            activeMeta && (
              <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0f1117] border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <span className={`w-7 h-7 rounded-lg border flex items-center justify-center ${activeMeta.accentBg} ${activeMeta.accentBorder} ${activeMeta.accentText}`}>
                    <Server className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {activeMeta.name}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-medium">
                  {organization}
                </span>
              </div>
            )
          )}

          {/* Selected Provider Banner + Dynamic Fields */}
          {activeMeta && (
            <>
              {mode === 'create' && (
                <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0f1117] border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <span className={`w-7 h-7 rounded-lg border flex items-center justify-center ${activeMeta.accentBg} ${activeMeta.accentBorder} ${activeMeta.accentText}`}>
                      <Server className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {activeMeta.name}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">Selected provider</span>
                </div>
              )}

              {/* Friendly Configuration Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  placeholder={`e.g. Production ${activeMeta.name}`}
                  className={`w-full rounded-xl border bg-slate-50/70 dark:bg-[#0f1117] px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 ${
                    errors.name ? 'border-rose-400' : 'border-slate-200 dark:border-slate-700'
                  }`}
                />
                {errors.name ? (
                  <span className="text-[11px] text-rose-500">{errors.name}</span>
                ) : (
                  <span className="text-[11px] text-slate-400">
                    A friendly display name for this configuration.
                  </span>
                )}
              </div>

              {/* Dynamic Provider Credential & Connection Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeMeta.fields.map((field) => {
                  const isSecret = field.type === 'password';
                  const isVisible = !!visibleSecrets[field.key];
                  return (
                    <div
                      key={field.key}
                      className={`flex flex-col gap-1.5 ${field.fullWidth ? 'sm:col-span-2' : ''}`}
                    >
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {field.label}{' '}
                        {field.required && mode === 'create' && (
                          <span className="text-rose-500">*</span>
                        )}
                      </label>
                      <div className="relative flex items-center">
                        <input
                          type={isSecret && !isVisible ? 'password' : 'text'}
                          autoComplete={isSecret ? 'new-password' : 'off'}
                          value={credentials[field.key] || ''}
                          onChange={(e) => {
                            setCredentials((prev) => ({ ...prev, [field.key]: e.target.value }));
                            if (errors[field.key]) {
                              setErrors((prev) => ({ ...prev, [field.key]: '' }));
                            }
                          }}
                          placeholder={
                            mode === 'edit' && isSecret
                              ? 'Leave blank to keep existing secret'
                              : field.placeholder
                          }
                          className={`w-full rounded-xl border bg-slate-50/70 dark:bg-[#0f1117] px-3.5 py-2.5 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 ${
                            isSecret ? 'pr-10' : ''
                          } ${
                            errors[field.key]
                              ? 'border-rose-400'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        />
                        {isSecret && (
                          <button
                            type="button"
                            onClick={() =>
                              setVisibleSecrets((prev) => ({
                                ...prev,
                                [field.key]: !prev[field.key],
                              }))
                            }
                            className="absolute right-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                          >
                            {isVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        )}
                      </div>
                      {errors[field.key] ? (
                        <span className="text-[11px] text-rose-500">{errors[field.key]}</span>
                      ) : (
                        field.helperText && (
                          <span className="text-[11px] text-slate-400">{field.helperText}</span>
                        )
                      )}
                      {field.chips && field.chips.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-0.5">
                          {field.chips.map((chip) => (
                            <button
                              key={chip}
                              type="button"
                              onClick={() =>
                                setCredentials((prev) => ({ ...prev, [field.key]: chip }))
                              }
                              className={`px-2 py-0.5 rounded-md text-[11px] font-mono transition-colors cursor-pointer ${
                                credentials[field.key] === chip
                                  ? 'bg-purple-600 text-white'
                                  : 'bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 hover:bg-purple-100'
                              }`}
                            >
                              {chip}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Model Selection + Quick-Select Chips */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {modelType === 'chat' ? 'Chat Model Name' : 'Embedding Model Name'}{' '}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={modelName}
                  onChange={(e) => {
                    setModelName(e.target.value);
                    if (errors.modelName) setErrors((prev) => ({ ...prev, modelName: '' }));
                  }}
                  placeholder={suggestedModels[0] || 'Enter model identifier'}
                  className={`w-full rounded-xl border bg-slate-50/70 dark:bg-[#0f1117] px-3.5 py-2.5 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 ${
                    errors.modelName ? 'border-rose-400' : 'border-slate-200 dark:border-slate-700'
                  }`}
                />
                {errors.modelName ? (
                  <span className="text-[11px] text-rose-500">{errors.modelName}</span>
                ) : (
                  <span className="text-[11px] text-slate-400">
                    {activeMeta.name} foundation model identifier.
                  </span>
                )}
                <div className="flex flex-wrap gap-1.5 mt-0.5">
                  {suggestedModels.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setModelName(m)}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-mono transition-colors cursor-pointer ${
                        modelName === m
                          ? 'bg-purple-600 text-white'
                          : 'bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 hover:bg-purple-100'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Advanced Parameters */}
              {modelType === 'chat' ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Max Tokens
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={1000000}
                        value={maxTokens}
                        onChange={(e) => setMaxTokens(Number(e.target.value))}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0f1117] px-3.5 py-2 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                      />
                      <span className="text-[11px] text-slate-400">1 — 1,000,000</span>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Max Retries
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={10}
                        value={maxRetries}
                        onChange={(e) => setMaxRetries(Number(e.target.value))}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0f1117] px-3.5 py-2 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                      />
                      <span className="text-[11px] text-slate-400">0 — 10</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                        <span>Temperature — {temperature.toFixed(1)}</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={2}
                        step={0.1}
                        value={temperature}
                        onChange={(e) => setTemperature(Number(e.target.value))}
                        className="w-full accent-purple-700 cursor-pointer"
                      />
                      <span className="text-[11px] text-slate-400">
                        Controls randomness. Lower = deterministic, higher = creative.
                      </span>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                        <span>Top P — {topP.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={topP}
                        onChange={(e) => setTopP(Number(e.target.value))}
                        className="w-full accent-purple-700 cursor-pointer"
                      />
                      <span className="text-[11px] text-slate-400">
                        Nucleus sampling threshold.
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Dimensions
                    </label>
                    <input
                      type="number"
                      min={64}
                      max={8192}
                      value={dimensions}
                      onChange={(e) => setDimensions(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0f1117] px-3.5 py-2 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Context Window
                    </label>
                    <input
                      type="number"
                      min={512}
                      max={128000}
                      value={contextWindow}
                      onChange={(e) => setContextWindow(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0f1117] px-3.5 py-2 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Max Retries
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={maxRetries}
                      onChange={(e) => setMaxRetries(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0f1117] px-3.5 py-2 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                    />
                  </div>
                </div>
              )}

              {/* Timeout */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Timeout (seconds)
                </label>
                <input
                  type="number"
                  min={1}
                  max={600}
                  value={timeoutSeconds}
                  onChange={(e) => setTimeoutSeconds(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0f1117] px-3.5 py-2 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
                <span className="text-[11px] text-slate-400">1 — 600</span>
              </div>
            </>
          )}

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!provider}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 shadow-xs transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
