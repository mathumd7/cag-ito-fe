import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Shield,
  User,
} from 'lucide-react';

interface SetupWizardProps {
  onSubmitSetup: (
    bootstrapSecret: string,
    username: string,
    password: string
  ) => Promise<boolean>;
  onContinueToLogin: () => void;
  isSubmitting: boolean;
  errorMessage: string | null;
  onClearError: () => void;
}

type WizardStep = 1 | 2 | 3;

export function SetupWizard({
  onSubmitSetup,
  onContinueToLogin,
  isSubmitting,
  errorMessage,
  onClearError,
}: SetupWizardProps) {
  const [step, setStep] = useState<WizardStep>(1);

  // Step 1: License Activation
  const [licenseKey, setLicenseKey] = useState('');
  const [showLicenseKey, setShowLicenseKey] = useState(false);
  const [isLicenseSkipped, setIsLicenseSkipped] = useState(false);

  // Step 2: Account Setup
  const [secretToken, setSecretToken] = useState('');
  const [showSecretToken, setShowSecretToken] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Step 3: Review & Complete
  const [isSetupFinalized, setIsSetupFinalized] = useState(false);

  const trimmedLicense = licenseKey.trim();
  const isLicenseValid =
    trimmedLicense.length >= 10 && !trimmedLicense.toUpperCase().includes('INVALID');

  const handleSysadminNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!secretToken.trim() || !username.trim() || !password) return;
    onClearError();
    setStep(3);
  };

  const handleCompleteSetup = async () => {
    if (isSubmitting || isSetupFinalized) return;
    const ok = await onSubmitSetup(secretToken, username, password);
    if (ok) {
      setIsSetupFinalized(true);
    }
  };

  const steps = [
    { num: 1 as WizardStep, title: 'License', subtitle: 'Activation' },
    { num: 2 as WizardStep, title: 'Account', subtitle: 'Setup' },
    { num: 3 as WizardStep, title: 'Review', subtitle: 'Complete' },
  ];

  return (
    <div
      className="min-h-screen flex flex-col text-[#111827] antialiased"
      style={{
        backgroundColor: '#F4F6FC',
        backgroundImage:
          'radial-gradient(ellipse 55% 40% at 15% 15%, rgba(124, 58, 237, 0.08) 0%, transparent 65%), radial-gradient(ellipse 50% 45% at 85% 85%, rgba(219, 39, 119, 0.07) 0%, transparent 65%)',
      }}
    >
      {/* Dedicated Top Onboarding Header */}
      <header
        className="text-white border-b border-white/10"
        style={{
          background: 'linear-gradient(100deg, #12102E 0%, #231F4B 55%, #3B185F 100%)',
        }}
      >
        <div className="w-full px-6 py-4 flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.08] p-1.5 backdrop-blur-md shadow-md shrink-0">
              <img
                src="/logo.svg"
                alt="IT Portfolio"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-[15px] font-semibold text-white leading-none tracking-tight">
                IT Portfolio
              </span>
              <span className="text-[11px] font-semibold text-fuchsia-200/80 mt-1">
                Enterprise FinOps &amp; Spend Intelligence
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Wizard Stage */}
      <main className="flex-1 w-full max-w-[920px] mx-auto px-4 sm:px-6 py-8 flex flex-col justify-center gap-6">
        {/* 3-Step Progress Indicator */}
        <nav
          aria-label="Setup Progress"
          className="rounded-xl bg-white border border-[#E6E9F4] px-6 py-4 shadow-sm"
        >
          <ol className="flex items-center justify-between gap-2 sm:gap-4">
            {steps.map((item, idx) => {
              const isSkipped = item.num === 1 && step > 1 && isLicenseSkipped;
              const isCompleted =
                !isSkipped &&
                (item.num < step || (item.num === 3 && isSetupFinalized));
              const isCurrent = item.num === step && !isSetupFinalized;
              const isClickable = item.num < step && !isSetupFinalized;

              return (
                <React.Fragment key={item.num}>
                  <li className="flex items-center shrink-0">
                    <button
                      type="button"
                      disabled={!isClickable}
                      onClick={() => {
                        if (isClickable) setStep(item.num);
                      }}
                      className={`flex items-center gap-2.5 text-left rounded-lg px-2 py-1 -mx-2 -my-1 transition-colors ${isClickable
                        ? 'cursor-pointer hover:bg-[#F5F6FB]'
                        : 'cursor-default'
                        }`}
                    >
                      {isSkipped ? (
                        <span className="w-7 h-7 rounded-full bg-[#FEF3C7] text-[#B45309] font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                          —
                        </span>
                      ) : isCompleted ? (
                        <span className="w-7 h-7 rounded-full bg-[#047857] text-white flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" strokeWidth={2.6} />
                        </span>
                      ) : isCurrent ? (
                        <span className="w-7 h-7 rounded-full bg-[#7C3AED] text-white font-mono text-[11px] font-semibold flex items-center justify-center shrink-0 ring-4 ring-[#EDE9FE]">
                          {item.num}
                        </span>
                      ) : (
                        <span className="w-7 h-7 rounded-full bg-[#ECEFF9] text-[#4B5563] font-mono text-[11px] font-semibold flex items-center justify-center shrink-0">
                          {item.num}
                        </span>
                      )}

                      <div className="min-w-0">
                        <span
                          className={`text-[12px] font-medium block ${isCompleted || isCurrent || isSkipped ? 'text-[#111827]' : 'text-[#4B5563]'
                            }`}
                        >
                          {item.title}
                        </span>
                        <span
                          className={`text-[11px] font-semibold block ${isSkipped
                            ? 'text-[#B45309]'
                            : isCompleted
                              ? 'text-[#047857]'
                              : isCurrent
                                ? 'text-[#5B21B6]'
                                : 'text-[#6B7280]'
                            }`}
                        >
                          {isSkipped
                            ? 'Skipped'
                            : isCompleted
                              ? 'Completed'
                              : isCurrent
                                ? 'Current Step'
                                : item.subtitle}
                        </span>
                      </div>
                    </button>
                  </li>

                  {idx < steps.length - 1 && (
                    <div
                      aria-hidden="true"
                      className={`flex-1 h-0.5 rounded-full transition-colors ${item.num < step
                        ? isSkipped
                          ? 'bg-[#F59E0B]/50'
                          : 'bg-[#047857]/60'
                        : 'bg-[#E6E9F4]'
                        }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </ol>
        </nav>

        {/* Step 1: License Activation (with Welcome text) */}
        {step === 1 && (
          <section className="rounded-xl bg-white border border-[#E6E9F4] shadow-md overflow-hidden flex flex-col">
            <div className="p-8 sm:p-10 flex flex-col gap-7 w-full">
              <div className="flex flex-col gap-4 max-w-2xl">
                <span className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-[#EDE9FE] text-[#2E1065]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED]" />
                  <span className="text-[11px] font-semibold">
                    Step 1 of 3
                  </span>
                </span>
                <p className="text-[15px] leading-[24px] text-[#4B5563]">
                  Welcome to your Enterprise FinOps &amp; Spend Intelligence workspace. Enter the
                  application license key to validate and activate your installation.
                </p>
              </div>

              {/* License Key Field */}
              <div className="flex flex-col gap-2.5 max-w-xl">
                <label
                  htmlFor="license-key"
                  className="text-[12px] font-medium text-[#111827]"
                >
                  License Key
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="license-key"
                    type={showLicenseKey ? 'text' : 'password'}
                    value={licenseKey}
                    onChange={(e) => setLicenseKey(e.target.value)}
                    placeholder="Enter the application license key"
                    className="w-full pl-10 pr-11 py-2.5 rounded-lg border border-[#E6E9F4] bg-[#F5F6FB] text-[14px] text-[#111827] placeholder:text-[#6B7280] focus:bg-white focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLicenseKey((prev) => !prev)}
                    aria-label={showLicenseKey ? 'Hide license key' : 'Show license key'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-md flex items-center justify-center text-[#4B5563] hover:text-[#111827] hover:bg-[#ECEFF9] transition-colors"
                  >
                    {showLicenseKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[12px] leading-[18px] text-[#4B5563]">
                  Enter a valid license key to enable Continue, or skip this step for now.
                </p>
              </div>
            </div>

            <footer className="px-8 sm:px-10 py-4 bg-[#F5F6FB] border-t border-[#E6E9F4] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsLicenseSkipped(true);
                  setStep(2);
                }}
                className="px-5 py-2.5 rounded-lg border border-[#E6E9F4] bg-white hover:bg-[#ECEFF9] text-[#4B5563] hover:text-[#111827] text-[13px] font-semibold transition-colors cursor-pointer"
              >
                Skip for now
              </button>

              <button
                type="button"
                disabled={!isLicenseValid}
                onClick={() => {
                  setIsLicenseSkipped(false);
                  setStep(2);
                }}
                className="px-6 py-2.5 rounded-lg text-white text-[13px] font-semibold inline-flex items-center gap-2 transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                style={{
                  background: 'linear-gradient(100deg, #3B185F 0%, #6D28D9 58%, #BE185D 100%)',
                  boxShadow: isLicenseValid
                    ? '0 10px 24px -6px rgba(109, 40, 217, 0.42)'
                    : 'none',
                }}
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </footer>
          </section>
        )}

        {/* Step 2: Sysadmin Setup */}
        {step === 2 && (
          <section className="rounded-xl bg-white border border-[#E6E9F4] shadow-md overflow-hidden flex flex-col">
            <div className="p-8 sm:p-10 flex flex-col gap-6 max-w-2xl">
              <div className="flex flex-col gap-2">
                <span className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-[#EDE9FE] text-[#2E1065]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED]" />
                  <span className="text-[11px] font-semibold">
                    Step 2 of 3
                  </span>
                </span>
                <h1 className="text-[24px] leading-[32px] font-bold text-[#111827] tracking-tight mt-1">
                  Create Administrator Account
                </h1>
                <p className="text-[14px] leading-[20px] text-[#4B5563]">
                  Enter your setup token and create your primary workspace credentials.
                </p>
              </div>

              <form id="sysadmin-form" onSubmit={handleSysadminNext} className="flex flex-col gap-5">
                {/* 1. Sysadmin Secret Token */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="secret-token"
                    className="text-[12px] font-medium text-[#111827]"
                  >
                    Secret Token <span className="text-[#BA1A1A]">*</span>
                  </label>
                  <div className="relative">
                    <Shield className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="secret-token"
                      type={showSecretToken ? 'text' : 'password'}
                      required
                      autoComplete="off"
                      value={secretToken}
                      onChange={(e) => setSecretToken(e.target.value)}
                      placeholder="Enter your secret token"
                      className="w-full pl-10 pr-11 py-2.5 rounded-lg border border-[#E6E9F4] bg-[#F5F6FB] text-[14px] text-[#111827] placeholder:text-[#6B7280] focus:bg-white focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecretToken((prev) => !prev)}
                      aria-label="Toggle secret token visibility"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-md flex items-center justify-center text-[#4B5563] hover:text-[#111827] hover:bg-[#ECEFF9] transition-colors"
                    >
                      {showSecretToken ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {/* <p className="text-[12px] text-[#4B5563]">
                    This token is provided exclusively to the authorized system administrator and is
                    required to authorize protected sysadmin account setup.
                  </p> */}
                </div>

                {/* 2. Username */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="sysadmin-user"
                    className="text-[12px] font-medium text-[#111827]"
                  >
                    Username <span className="text-[#BA1A1A]">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="sysadmin-user"
                      type="text"
                      required
                      autoComplete="off"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter Username"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E6E9F4] bg-[#F5F6FB] text-[14px] text-[#111827] placeholder:text-[#6B7280] focus:bg-white focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 outline-none"
                    />
                  </div>
                </div>

                {/* 3. Password + Strength Indicator */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="sysadmin-pass"
                    className="text-[12px] font-medium text-[#111827]"
                  >
                    Password <span className="text-[#BA1A1A]">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="sysadmin-pass"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter Password"
                      className="w-full pl-10 pr-11 py-2.5 rounded-lg border border-[#E6E9F4] bg-[#F5F6FB] text-[14px] text-[#111827] placeholder:text-[#6B7280] focus:bg-white focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/20 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label="Toggle password visibility"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-md flex items-center justify-center text-[#4B5563] hover:text-[#111827] hover:bg-[#ECEFF9] transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>


                </div>
              </form>
            </div>

            <footer className="px-8 sm:px-10 py-4 bg-[#F5F6FB] border-t border-[#E6E9F4] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-5 py-2.5 rounded-lg border border-[#E6E9F4] bg-white hover:bg-[#ECEFF9] text-[#111827] text-[13px] font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                type="submit"
                form="sysadmin-form"
                className="px-6 py-2.5 rounded-lg text-white text-[13px] font-semibold inline-flex items-center gap-2 transition-all hover:brightness-110"
                style={{
                  background: 'linear-gradient(100deg, #3B185F 0%, #6D28D9 58%, #BE185D 100%)',
                  boxShadow: '0 10px 24px -6px rgba(109, 40, 217, 0.42)',
                }}
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </footer>
          </section>
        )}

        {/* Step 3: Review & Complete */}
        {step === 3 && (
          <section className="rounded-xl bg-white border border-[#E6E9F4] shadow-md overflow-hidden flex flex-col">
            <div className="p-8 sm:p-10 flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <span className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-[#EDE9FE] text-[#2E1065]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED]" />
                  <span className="text-[11px] font-semibold">
                    Step 3 of 3
                  </span>
                </span>
                <h1 className="text-[24px] leading-[32px] font-bold text-[#111827] tracking-tight mt-1">
                  Review Your Configuration
                </h1>
                <p className="text-[14px] leading-[20px] text-[#4B5563]">
                  Review your license and account details before completing setup.
                </p>
              </div>

              {errorMessage && (
                <div className="rounded-lg bg-[#FFDAD6] border border-[#BA1A1A]/30 px-4 py-3 flex items-start gap-3">
                  <AlertCircle className="w-[18px] h-[18px] text-[#BA1A1A] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[12px] font-semibold text-[#93000A] block">
                      Setup failed
                    </span>
                    <span className="text-[12px] text-[#93000A]/90 block mt-0.5">
                      {errorMessage}
                    </span>
                  </div>
                </div>
              )}

              {isSetupFinalized && (
                <div className="rounded-xl bg-[#D1FAE5]/55 border border-[#047857]/35 px-5 py-4 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0" />
                  <div>
                    <span className="text-[14px] font-semibold text-[#065F46] block">
                      Setup Completed Successfully
                    </span>
                    <span className="text-[12px] text-[#065F46]/90 block">
                      Your workspace and initial account are initialized. Click
                      &ldquo;Continue to Login&rdquo; below to sign in.
                    </span>
                  </div>
                </div>
              )}

              {/* Two Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Application License Summary */}
                <div className="rounded-xl bg-[#F5F6FB] border border-[#E6E9F4] p-5 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-[#EDE9FE] text-[#5B21B6] flex items-center justify-center shrink-0">
                        <KeyRound className="w-4 h-4" />
                      </div>
                      <h2 className="text-[15px] font-semibold text-[#111827]">
                        Application License
                      </h2>
                    </div>
                    {!isSetupFinalized && (
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="px-3 py-1 rounded-md border border-[#E6E9F4] bg-white hover:bg-[#ECEFF9] text-[#5B21B6] text-[12px] font-medium transition-colors"
                      >
                        Edit
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 pt-3 border-t border-[#E6E9F4]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] text-[#4B5563]">License Status</span>
                      {isLicenseSkipped ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#78350F]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#B45309]" />
                          <span className="text-[11px] font-semibold">Skipped</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#047857]" />
                          <span className="text-[11px] font-semibold">Applied</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] text-[#4B5563]">License Activation Status</span>
                      <span className="text-[12px] font-medium text-[#111827]">
                        {isLicenseSkipped
                          ? 'Pending Activation'
                          : isSetupFinalized
                            ? 'Activated'
                            : 'Ready to Activate'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] text-[#4B5563]">Edition</span>
                      <span className="font-mono text-[11px] font-medium text-[#111827]">
                        {isLicenseSkipped ? 'Unlicensed / Trial' : 'Enterprise FinOps'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* System Administrator Summary */}
                <div className="rounded-xl bg-[#F5F6FB] border border-[#E6E9F4] p-5 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-[#EDE9FE] text-[#5B21B6] flex items-center justify-center shrink-0">
                        <Shield className="w-4 h-4" />
                      </div>
                      <h2 className="text-[15px] font-semibold text-[#111827]">
                        Administrator Account
                      </h2>
                    </div>
                    {!isSetupFinalized && (
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="px-3 py-1 rounded-md border border-[#E6E9F4] bg-white hover:bg-[#ECEFF9] text-[#5B21B6] text-[12px] font-medium transition-colors"
                      >
                        Edit
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 pt-3 border-t border-[#E6E9F4]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] text-[#4B5563]">Configured Username</span>
                      <span className="font-mono text-[13px] font-medium text-[#111827]">
                        {username}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] text-[#4B5563]">Account Setup Status</span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#047857]" />
                        <span className="text-[11px] font-semibold">
                          {isSetupFinalized ? 'Initialized' : 'Authorized & Ready'}
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] text-[#4B5563]">Credentials</span>
                      <span className="text-[11px] font-semibold text-[#4B5563]">
                        Encrypted &amp; Hidden
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <footer className="px-8 sm:px-10 py-4 bg-[#F5F6FB] border-t border-[#E6E9F4] flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                disabled={isSubmitting || isSetupFinalized}
                onClick={() => setStep(2)}
                className="px-5 py-2.5 rounded-lg border border-[#E6E9F4] bg-white hover:bg-[#ECEFF9] disabled:opacity-45 disabled:cursor-not-allowed text-[#111827] text-[13px] font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <div className="flex items-center gap-3">
                {!isSetupFinalized && (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleCompleteSetup}
                    className="px-6 py-2.5 rounded-lg text-white text-[13px] font-semibold inline-flex items-center gap-2 transition-all hover:brightness-110 disabled:opacity-60"
                    style={{
                      background: 'linear-gradient(100deg, #3B185F 0%, #6D28D9 58%, #BE185D 100%)',
                      boxShadow: '0 10px 24px -6px rgba(109, 40, 217, 0.42)',
                    }}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="w-4 h-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        <span>Activating Workspace...</span>
                      </>
                    ) : (
                      <>
                        <span>Complete Setup</span>
                        <Check className="w-4 h-4" />
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  disabled={!isSetupFinalized}
                  onClick={onContinueToLogin}
                  className={`px-6 py-2.5 rounded-lg text-[13px] font-semibold inline-flex items-center gap-2 transition-all ${isSetupFinalized
                    ? 'text-white hover:brightness-110'
                    : 'border border-[#E6E9F4] bg-white text-[#6B7280] opacity-50 cursor-not-allowed'
                    }`}
                  style={
                    isSetupFinalized
                      ? {
                        background:
                          'linear-gradient(100deg, #3B185F 0%, #6D28D9 58%, #BE185D 100%)',
                        boxShadow: '0 10px 24px -6px rgba(109, 40, 217, 0.42)',
                      }
                      : undefined
                  }
                >
                  <span>Continue to Login</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </footer>
          </section>
        )}
      </main>
    </div>
  );
}

export default SetupWizard;
