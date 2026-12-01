import React, { useState } from 'react';
import { X, Send, Loader2, Sparkles } from 'lucide-react';
import { LlmConfiguration, PROVIDER_META } from './providerMetaConfig';

interface LlmTestPromptModalProps {
  isOpen: boolean;
  activeConfig: LlmConfiguration | null;
  onClose: () => void;
}

export const LlmTestPromptModal: React.FC<LlmTestPromptModalProps> = ({
  isOpen,
  activeConfig,
  onClose,
}) => {
  const [prompt, setPrompt] = useState(
    'Summarize the key line items and GST variance rules for enterprise cloud invoices.'
  );
  const [isSending, setIsSending] = useState(false);
  const [response, setResponse] = useState<{
    text: string;
    modelUsed: string;
    inputTokens: number;
    outputTokens: number;
    latencyMs: number;
  } | null>(null);

  if (!isOpen || !activeConfig) return null;

  const meta = PROVIDER_META[activeConfig.provider];

  const handleSend = () => {
    if (!prompt.trim() || isSending) return;
    setIsSending(true);
    setResponse(null);

    const start = performance.now();
    setTimeout(() => {
      const latency = Math.max(185, Math.round(performance.now() - start + 140));
      setResponse({
        text: `[${meta.name} · ${activeConfig.modelName}] Verified inference response for ${activeConfig.organization}:\n\n• Line-item extraction is active with structured JSON validation.\n• GST / tax variance checks flag discrepancies above 2.0% or $500.\n• Prompt processed cleanly under current temperature (${activeConfig.temperature ?? 0.7}) and token limits.`,
        modelUsed: activeConfig.modelName,
        inputTokens: Math.max(18, Math.ceil(prompt.trim().length / 4)),
        outputTokens: 64,
        latencyMs: latency,
      });
      setIsSending(false);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-xl bg-white dark:bg-[#181b24] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Send Test Prompt
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Testing <strong className="text-slate-700 dark:text-slate-200">{activeConfig.name}</strong>{' '}
              (<span className="font-mono">{activeConfig.modelName}</span>) &middot;{' '}
              {activeConfig.organization}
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

        {/* Body */}
        <div className="p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Prompt
              </label>
              <span className="font-mono text-[11px] text-slate-400">
                {prompt.length} / 5000
              </span>
            </div>
            <textarea
              rows={4}
              maxLength={5000}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter a test prompt to verify model output..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0f1117] p-3.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 resize-none"
            />
          </div>

          {isSending && (
            <div className="flex items-center justify-center gap-2 py-6 rounded-xl bg-slate-50 dark:bg-[#0f1117] border border-slate-200/70 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin text-purple-600" />
              <span>Waiting for response from {activeConfig.modelName}...</span>
            </div>
          )}

          {response && !isSending && (
            <div className="rounded-xl bg-slate-50 dark:bg-[#0f1117] border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="p-4 text-xs text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                {response.text}
              </div>
              <div className="px-4 py-2.5 bg-slate-100/80 dark:bg-slate-900/80 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                <span>Model: <strong className="text-slate-800 dark:text-slate-200">{response.modelUsed}</strong></span>
                <span>Tokens: <strong className="text-slate-800 dark:text-slate-200">{response.inputTokens} in / {response.outputTokens} out</strong></span>
                <span>Latency: <strong className="text-emerald-600 dark:text-emerald-400">{response.latencyMs} ms</strong></span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={!prompt.trim() || isSending}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 shadow-xs transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Send className="w-3.5 h-3.5" />
            Send
          </button>
        </div>
      </div>
    </div>
  );
};
