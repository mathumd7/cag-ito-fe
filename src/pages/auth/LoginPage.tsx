import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useLogin } from '../../hooks/useLogin';
import { SetupWizard } from './SetupWizard';

export function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const {
    login,
    setupSysadmin,
    finishSetupToLogin,
    clearMessages,
    isLoading,
    isCheckingSetup,
    setupCompleted,
    errorMessage,
    successMessage,
  } = useLogin();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(username, password);
  };

  if (!isCheckingSetup && !setupCompleted) {
    return (
      <SetupWizard
        onSubmitSetup={setupSysadmin}
        onContinueToLogin={finishSetupToLogin}
        isSubmitting={isLoading}
        errorMessage={errorMessage}
        onClearError={clearMessages}
      />
    );
  }

  const activeMessage = errorMessage || successMessage;
  const isError = Boolean(errorMessage);

  return (
    <div className="rich-plum-canvas relative min-h-screen w-full overflow-x-hidden text-white antialiased selection:bg-fuchsia-500/30 selection:text-white flex flex-col justify-between">
      {/* Architectural Grid, Dot Field & Financial Horizon Splines */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="architectural-grid absolute inset-0" />
        <div className="dot-field absolute inset-0" />

        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="splinePrimary" x1="0" y1="680" x2="1440" y2="260" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0" />
              <stop offset="30%" stopColor="#A855F7" stopOpacity="0.28" />
              <stop offset="68%" stopColor="#EC4899" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0.32" />
            </linearGradient>
            <linearGradient id="splineSecondary" x1="120" y1="780" x2="1440" y2="340" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6366F1" stopOpacity="0" />
              <stop offset="45%" stopColor="#C084FC" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#F472B6" stopOpacity="0.06" />
            </linearGradient>
            <radialGradient id="orbitalGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#D946EF" stopOpacity="0.18" />
              <stop offset="55%" stopColor="#7C3AED" stopOpacity="0.07" />
              <stop offset="100%" stopColor="#0D0617" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx="1050" cy="450" r="390" fill="url(#orbitalGlow)" />
          <circle
            cx="1050"
            cy="450"
            r="320"
            stroke="rgba(216, 180, 254, 0.14)"
            strokeWidth="1"
          />
          <circle
            cx="1050"
            cy="450"
            r="235"
            stroke="rgba(249, 115, 22, 0.14)"
            strokeWidth="1"
            strokeDasharray="4 8"
          />

          <path
            d="M-40 690 C 260 640, 420 530, 720 495 C 990 462, 1160 355, 1490 250"
            stroke="url(#splinePrimary)"
            strokeWidth="1.6"
          />
          <path
            d="M-40 760 C 310 715, 490 610, 780 570 C 1060 532, 1210 435, 1490 340"
            stroke="url(#splineSecondary)"
            strokeWidth="1.2"
            strokeDasharray="5 7"
          />

          <circle cx="720" cy="495" r="4" fill="#EC4899" fillOpacity="0.85" />
          <circle cx="720" cy="495" r="11" stroke="#EC4899" strokeOpacity="0.28" strokeWidth="1" />
        </svg>
      </div>

      {/* Floating API Status Toast */}
      {activeMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 top-5 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 transition-all duration-200"
        >
          <div
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 backdrop-blur-xl shadow-2xl ${isError
              ? 'border-rose-400/35 bg-rose-950/90 text-rose-100 shadow-rose-950/60'
              : 'border-emerald-400/35 bg-emerald-950/90 text-emerald-100 shadow-emerald-950/60'
              }`}
          >
            {isError ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            )}
            <p className="flex-1 text-xs font-medium leading-relaxed">{activeMessage}</p>
            <button
              type="button"
              onClick={clearMessages}
              aria-label="Dismiss notification"
              className="rounded-md p-0.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Top Brand Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1480px] items-center justify-between px-6 pt-7 sm:px-8 lg:px-10 sm:pt-8">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] p-1.5 backdrop-blur-md shadow-lg shadow-black/25">
            <img
              src="/logo.svg"
              alt="IT Portfolio"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <p className="text-[15px] font-bold tracking-tight text-white">IT Portfolio</p>
            <p className="text-[11px] font-medium tracking-wide text-purple-200/65">
              Enterprise FinOps &amp; Spend Intelligence
            </p>
          </div>
        </div>
      </header>

      {/* Main Split Content */}
      <main className="relative z-10 mx-auto w-full max-w-[1480px] flex-1 px-6 py-10 sm:px-8 lg:px-10 flex items-center">
        <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Hero Narrative & 3-Card Capability Strip */}
          <section className="lg:col-span-7 flex flex-col justify-center">
            <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-purple-300/20 bg-white/[0.06] px-3.5 py-1.5 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#F97316]" />
              <span className="text-[12px] font-medium tracking-wide text-purple-100/90">
                Financial Intelligence Platform
              </span>
            </div>

            <h1 className="max-w-2xl text-3xl sm:text-4xl lg:text-[40px] font-bold leading-[1.15] tracking-tight text-white">
              Budget Monitoring &amp;
              <br />
              Financial Spend Intelligence
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-purple-100/75">
              Gain clear visibility into budget allocation, planned spending, actual expenses, and project-level
              financial performance. Monitor budget variances, identify spending risks, and streamline invoice review
              through a unified financial dashboard.
            </p>
          </section>

          {/* Right Column: Elevated Glassmorphic Auth Card */}
          <section className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-[430px] lg:-translate-y-4 lg:-translate-x-5 rounded-2xl bg-gradient-to-b from-white/25 via-fuchsia-400/25 to-white/10 p-px shadow-2xl">
              <div className="glass-panel rounded-[15px] px-6 py-7 backdrop-blur-2xl sm:px-8 sm:py-8">
                {/* Card Header */}
                <div className="mb-7">
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-fuchsia-300/25 bg-fuchsia-500/15 text-fuchsia-200">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight text-white">
                    {isCheckingSetup ? 'Checking Setup' : 'Welcome'}
                  </h2>
                  <p className="mt-1 text-[14px] text-purple-200/70">
                    {isCheckingSetup
                      ? 'Verifying workspace initialization status...'
                      : 'Sign in to access your financial workspace.'}
                  </p>
                </div>

                {isCheckingSetup ? (
                  <div className="flex flex-col items-center justify-center gap-3 py-10">
                    <span className="h-7 w-7 animate-spin rounded-full border-2 border-purple-200/25 border-t-fuchsia-300" />
                    <span className="text-xs font-medium text-purple-200/70">
                      Connecting to authentication service...
                    </span>
                  </div>
                ) : (
                /* Auth Form */
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-username"
                      className="mb-1.5 block text-[12px] font-medium tracking-wide text-purple-100/85"
                    >
                      Username
                    </label>
                    <div className="relative flex items-center">
                      <User className="pointer-events-none absolute left-3.5 h-4 w-4 text-purple-200/50" />
                      <input
                        id="login-username"
                        type="text"
                        required
                        autoComplete="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Enter username"
                        className="login-autofill-dark h-11 w-full rounded-xl border border-white/15 bg-white/[0.06] pl-10 pr-4 text-[14px] text-white placeholder-purple-200/35 outline-none transition-all duration-150 focus:border-fuchsia-400/70 focus:bg-white/[0.09] focus:ring-4 focus:ring-fuchsia-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="mb-1.5 block text-[12px] font-medium tracking-wide text-purple-100/85"
                    >
                      Password
                    </label>
                    <div className="relative flex items-center">
                      <Lock className="pointer-events-none absolute left-3.5 h-4 w-4 text-purple-200/50" />
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        className="login-autofill-dark h-11 w-full rounded-xl border border-white/15 bg-white/[0.06] pl-10 pr-11 text-[14px] text-white placeholder-purple-200/35 outline-none transition-all duration-150 focus:border-fuchsia-400/70 focus:bg-white/[0.09] focus:ring-4 focus:ring-fuchsia-500/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 rounded-lg p-1 text-purple-200/60 transition-colors hover:text-white"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="btn-amber-magenta group relative flex h-11 w-full items-center justify-center gap-2 rounded-full text-[13px] font-semibold tracking-wide text-white transition-all duration-150 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65"
                    >
                      {isLoading ? (
                        <span className="inline-flex items-center gap-2">
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          <span>Signing in...</span>
                        </span>
                      ) : (
                        <>
                          <span>Sign In</span>
                          <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;
