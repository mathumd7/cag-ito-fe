import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Send, Save, RotateCcw } from 'lucide-react';
import { useToast } from '../../components/common/ToastContext';

const INITIAL_STATE = {
  smtpHost: 'smtp.office365.com',
  portNumber: '587',
  secure: 'TLS' as 'SSL' | 'TLS',
  authRequired: true,
  username: 'finops-mailer@enterprise.com',
  password: '••••••••••••••••••••',
  fromAddress: 'IT Portfolio FinOps',
};

export const SMTPConfigurationPage: React.FC = () => {
  const { showToast } = useToast();

  const [smtpHost, setSmtpHost] = useState(INITIAL_STATE.smtpHost);
  const [portNumber, setPortNumber] = useState(INITIAL_STATE.portNumber);
  const [secure, setSecure] = useState<'SSL' | 'TLS'>(INITIAL_STATE.secure);
  const [authRequired, setAuthRequired] = useState(INITIAL_STATE.authRequired);
  const [username, setUsername] = useState(INITIAL_STATE.username);
  const [password, setPassword] = useState(INITIAL_STATE.password);
  const [fromAddress, setFromAddress] = useState(INITIAL_STATE.fromAddress);

  const [showPassword, setShowPassword] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleTestEmail = () => {
    if (!smtpHost.trim() || !portNumber.trim()) {
      showToast('error', 'Missing Fields', 'Please enter SMTP Host and Port Number before testing.');
      return;
    }
    setIsTesting(true);
    setTimeout(() => {
      setIsTesting(false);
      showToast(
        'success',
        'Test Email Sent',
        `Verification email dispatched via ${smtpHost}:${portNumber} (${secure}).`
      );
    }, 500);
  };

  const handleCancel = () => {
    setSmtpHost(INITIAL_STATE.smtpHost);
    setPortNumber(INITIAL_STATE.portNumber);
    setSecure(INITIAL_STATE.secure);
    setAuthRequired(INITIAL_STATE.authRequired);
    setUsername(INITIAL_STATE.username);
    setPassword(INITIAL_STATE.password);
    setFromAddress(INITIAL_STATE.fromAddress);
    showToast('info', 'Changes Reverted', 'SMTP configuration restored to last saved values.');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      showToast('success', 'SMTP Configuration Saved', 'Outbound mail server settings updated successfully.');
    }, 400);
  };

  return (
    <div className="w-full bg-white dark:bg-[#0f1117] min-h-[calc(100vh-4rem)] p-3 sm:p-4 lg:p-5 transition-colors duration-200">
      <div className="w-full flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/50 flex items-center justify-center text-purple-700 dark:text-purple-300 shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              SMTP Configuration
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Configure outbound mail server for notifications and alerts.
            </p>
          </div>
        </div>

        {/* Main Form Card */}
        <form
          onSubmit={handleSave}
          className="w-full bg-white/95 dark:bg-[#181b24] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col gap-5 transition-colors"
        >
          {/* Row 1: SMTP Host & Port Number */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                SMTP Host <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={smtpHost}
                onChange={(e) => setSmtpHost(e.target.value)}
                placeholder="smtp.office365.com"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0f1117] px-3.5 py-2.5 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white dark:focus:bg-[#0f1117] transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Port Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                value={portNumber}
                onChange={(e) => setPortNumber(e.target.value)}
                placeholder="587"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0f1117] px-3.5 py-2.5 text-xs font-mono font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white dark:focus:bg-[#0f1117] transition-colors"
              />
            </div>
          </div>

          {/* Row 2: Secure (SSL / TLS) & Authentication Required */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Secure
              </span>
              <div className="flex items-center gap-6">
                {(['SSL', 'TLS'] as const).map((option) => (
                  <label
                    key={option}
                    className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer select-none"
                  >
                    <input
                      type="radio"
                      name="smtp-secure"
                      value={option}
                      checked={secure === option}
                      onChange={() => setSecure(option)}
                      className="w-4 h-4 accent-purple-700 cursor-pointer"
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex items-center md:pt-5">
              <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={authRequired}
                  onChange={(e) => setAuthRequired(e.target.checked)}
                  className="w-4 h-4 rounded accent-purple-700 cursor-pointer"
                />
                <span>Authentication Required</span>
              </label>
            </div>
          </div>

          {/* Row 3: Username & Password */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Username {authRequired && <span className="text-rose-500">*</span>}
              </label>
              <input
                type="text"
                required={authRequired}
                disabled={!authRequired}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="no-reply@enterprise.com"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0f1117] px-3.5 py-2.5 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white dark:focus:bg-[#0f1117] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Password {authRequired && <span className="text-rose-500">*</span>}
              </label>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required={authRequired}
                  disabled={!authRequired}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0f1117] pl-3.5 pr-10 py-2.5 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white dark:focus:bg-[#0f1117] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                />
                <button
                  type="button"
                  disabled={!authRequired}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide Password' : 'Show Password'}
                  className="absolute right-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer disabled:opacity-50"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Row 4: From Address */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                From Address <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={fromAddress}
                onChange={(e) => setFromAddress(e.target.value)}
                placeholder="IT Portfolio FinOps"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0f1117] px-3.5 py-2.5 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white dark:focus:bg-[#0f1117] transition-colors"
              />
            </div>
          </div>

          {/* Footer Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={handleTestEmail}
              disabled={isTesting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              {isTesting ? 'Sending...' : 'Test Email'}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 shadow-xs transition-colors cursor-pointer disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              {isSaving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
