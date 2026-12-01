import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { authApi, permissionStorage } from '../services/api/authApi';
import { adminApi } from '../services/api/adminApi';

const SETUP_STATUS_CACHE_KEY = 'setupCompleted';

function getInitialSetupCompleted(pathname: string): boolean {
  const cached = sessionStorage.getItem(SETUP_STATUS_CACHE_KEY);
  if (cached === 'true') return true;
  if (cached === 'false') return false;
  return pathname !== '/setup';
}

export function useLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingSetup, setIsCheckingSetup] = useState(false);
  const [setupCompleted, setSetupCompleted] = useState(() =>
    getInitialSetupCompleted(location.pathname)
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const checkSetupStatus = async () => {
      try {
        const status = await authApi.getSetupStatus();
        sessionStorage.setItem(SETUP_STATUS_CACHE_KEY, String(status.setupCompleted));
        if (isMounted) {
          setSetupCompleted(status.setupCompleted);
        }
      } catch {
        // Fallback to standard login if setup status check fails
        if (isMounted) {
          setSetupCompleted(true);
        }
      } finally {
        if (isMounted) {
          setIsCheckingSetup(false);
        }
      }
    };
    checkSetupStatus();
    return () => {
      isMounted = false;
    };
  }, []);

  // Keep browser URL synced with setup vs login state (/setup vs /login)
  useEffect(() => {
    if (isCheckingSetup) return;
    if (!setupCompleted && location.pathname !== '/setup') {
      navigate('/setup', { replace: true });
    } else if (setupCompleted && location.pathname === '/setup') {
      navigate('/login', { replace: true });
    }
  }, [isCheckingSetup, setupCompleted, location.pathname, navigate]);

  const loadPermissionsAfterAuth = async () => {
    try {
      const permissions = await adminApi.getPermissions();
      permissionStorage.setPermissions(permissions);
    } catch {
      // Non-blocking: user may not have admin permissions or endpoint may vary
    }
  };

  const login = async (username: string, password: string) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsLoading(true);
    try {
      await authApi.login({ username: username.trim(), password });
      await loadPermissionsAfterAuth();
      navigate('/dashboard');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Invalid username or password.');
    } finally {
      setIsLoading(false);
    }
  };

  const setupSysadmin = async (
    bootstrapSecret: string,
    username: string,
    password: string
  ): Promise<boolean> => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsLoading(true);
    try {
      await authApi.setup({
        bootstrapSecret,
        username: username.trim(),
        password,
      });
      return true;
    } catch (err: any) {
      setErrorMessage(err?.message || 'Sysadmin setup failed.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const finishSetupToLogin = () => {
    setErrorMessage(null);
    sessionStorage.setItem(SETUP_STATUS_CACHE_KEY, 'true');
    setSetupCompleted(true);
    setSuccessMessage('Setup completed. Sign in with your account.');
    navigate('/login', { replace: true });
  };

  const clearMessages = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  useEffect(() => {
    if (!errorMessage && !successMessage) return;
    const timer = window.setTimeout(() => {
      setErrorMessage(null);
      setSuccessMessage(null);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [errorMessage, successMessage]);

  return {
    login,
    setupSysadmin,
    finishSetupToLogin,
    clearMessages,
    isLoading,
    isCheckingSetup,
    setupCompleted,
    errorMessage,
    successMessage,
  };
}
