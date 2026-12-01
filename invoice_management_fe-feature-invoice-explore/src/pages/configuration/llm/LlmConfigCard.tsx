import React, { useState } from 'react';
import {
  Activity,
  Power,
  Ban,
  Pencil,
  Trash2,
  Loader2,
  Server,
} from 'lucide-react';
import { LlmConfiguration, PROVIDER_META } from './providerMetaConfig';

interface LlmConfigCardProps {
  config: LlmConfiguration;
  onTest: (config: LlmConfiguration) => Promise<void>;
  onRequestActivate: (config: LlmConfiguration) => void;
  onRequestDeactivate: (config: LlmConfiguration) => void;
  onEdit: (config: LlmConfiguration) => void;
  onRequestDelete: (config: LlmConfiguration) => void;
}

export const LlmConfigCard: React.FC<LlmConfigCardProps> = ({
  config,
  onTest,
  onRequestActivate,
  onRequestDeactivate,
  onEdit,
  onRequestDelete,
}) => {
  const [isTesting, setIsTesting] = useState(false);
  const meta = PROVIDER_META[config.provider];

  const handleTest = async () => {
    setIsTesting(true);
    try {
      await onTest(config);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <article
      className={`rounded-2xl bg-white dark:bg-[#181b24] p-5 flex flex-col justify-between gap-4 shadow-xs transition-all ${
        config.isActive
          ? 'border-2 border-emerald-400/80 dark:border-emerald-600/70 ring-2 ring-emerald-500/10'
          : 'border border-slate-200/90 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-800/70'
      }`}
    >
      {/* Header */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${meta.accentBg} ${meta.accentBorder} ${meta.accentText}`}
            >
              <Server className="w-4 h-4" />
            </div>
            <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {meta.name}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
              config.isActive
                ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/50'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                config.isActive ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
            />
            {config.isActive ? 'Active' : 'Inactive'}
          </span>
        </div>

        {/* Config Name & Model Badge */}
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
            {config.name}
          </h3>
          <span className="inline-block mt-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#0f1117] border border-slate-200/80 dark:border-slate-800 text-[11px] font-mono font-medium text-slate-700 dark:text-slate-300 break-all">
            {config.modelName}
          </span>
        </div>

        {/* Parameter Summary Table */}
        <div className="rounded-xl bg-slate-50/80 dark:bg-[#0f1117]/80 border border-slate-200/70 dark:border-slate-800 divide-y divide-slate-200/60 dark:divide-slate-800/80 text-xs">
          {config.modelType === 'chat' ? (
            <>
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-slate-500 dark:text-slate-400">Max Tokens</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {config.maxTokens ?? 4096}
                </span>
              </div>
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-slate-500 dark:text-slate-400">Temperature</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {(config.temperature ?? 0.7).toFixed(1)}
                </span>
              </div>
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-slate-500 dark:text-slate-400">Top P</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {(config.topP ?? 1.0).toFixed(2)}
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-slate-500 dark:text-slate-400">Dimensions</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {config.dimensions ?? 1536}
                </span>
              </div>
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-slate-500 dark:text-slate-400">Context Window</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {config.contextWindow ?? 8191}
                </span>
              </div>
            </>
          )}
          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-slate-500 dark:text-slate-400">Timeout</span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">
              {config.timeoutSeconds}s
            </span>
          </div>
          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-slate-500 dark:text-slate-400">Max Retries</span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">
              {config.maxRetries}
            </span>
          </div>
        </div>

        <p className="text-[11px] text-slate-400 dark:text-slate-500">
          Created {config.createdAt} &middot; Updated {config.updatedAt}
        </p>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={handleTest}
          disabled={isTesting}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border border-purple-200/70 dark:border-purple-800/50 hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors cursor-pointer disabled:opacity-60"
        >
          {isTesting ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <Activity className="w-3 h-3" />
          )}
          Test
        </button>

        <button
          type="button"
          onClick={() => onRequestActivate(config)}
          disabled={config.isActive}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <Power className="w-3 h-3" />
          Activate
        </button>

        <button
          type="button"
          onClick={() => onRequestDeactivate(config)}
          disabled={!config.isActive}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/50 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <Ban className="w-3 h-3" />
          Deactivate
        </button>

        <button
          type="button"
          onClick={() => onEdit(config)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/50 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors cursor-pointer"
        >
          <Pencil className="w-3 h-3" />
          Edit
        </button>

        <button
          type="button"
          onClick={() => onRequestDelete(config)}
          disabled={config.isActive}
          title={config.isActive ? 'Deactivate before deleting' : 'Delete configuration'}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200/70 dark:border-rose-800/50 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <Trash2 className="w-3 h-3" />
          Delete
        </button>
      </div>
    </article>
  );
};
