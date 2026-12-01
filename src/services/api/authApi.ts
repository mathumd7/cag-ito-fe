import { apiClient } from './client';

const AUTH_PREFIX = '/backend/api/auth';

const ACCESS_TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';
const AUTH_USER_KEY = 'authUser';
const AUTH_PERMISSIONS_KEY = 'authPermissions';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface SetupRequest {
  bootstrapSecret: string;
  username: string;
  password: string;
}

export interface SetupStatusResponse {
  setupCompleted: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user?: Record<string, any>;
}

function extractAuthPayload(raw: any): AuthTokens {
  const payload = raw?.data ?? raw ?? {};
  const accessToken =
    payload.accessToken || payload.token || payload.access_token || '';
  const refreshToken =
    payload.refreshToken || payload.refresh_token || '';
  const user =
    payload.user ||
    (payload.username ? { username: payload.username, role: payload.role } : undefined);

  return { accessToken, refreshToken, user };
}

export const tokenStorage = {
  getAccessToken: (): string | null => localStorage.getItem(ACCESS_TOKEN_KEY),
  getRefreshToken: (): string | null => localStorage.getItem(REFRESH_TOKEN_KEY),
  setTokens: (accessToken: string, refreshToken?: string, user?: Record<string, any>) => {
    if (accessToken) localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    if (user) localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  },
  clear: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    localStorage.removeItem(AUTH_PERMISSIONS_KEY);
  },
};

export const permissionStorage = {
  getPermissions: <T = any>(): T[] => {
    try {
      const raw = localStorage.getItem(AUTH_PERMISSIONS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },
  setPermissions: (permissions: unknown[]) => {
    localStorage.setItem(AUTH_PERMISSIONS_KEY, JSON.stringify(permissions));
  },
  clear: () => {
    localStorage.removeItem(AUTH_PERMISSIONS_KEY);
  },
};

let refreshPromise: Promise<string | null> | null = null;
let setupStatusPromise: Promise<SetupStatusResponse> | null = null;

export const authApi = {
  async login(credentials: LoginRequest): Promise<AuthTokens> {
    const data = await apiClient.rawRequest<any>(`${AUTH_PREFIX}/login`, {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    const tokens = extractAuthPayload(data);
    tokenStorage.setTokens(tokens.accessToken, tokens.refreshToken, tokens.user);
    return tokens;
  },

  async getSetupStatus(): Promise<SetupStatusResponse> {
    if (!setupStatusPromise) {
      setupStatusPromise = apiClient
        .rawRequest<any>(`${AUTH_PREFIX}/setup/status`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        })
        .then((res) => {
          const payload = res?.data ?? res ?? {};
          return {
            setupCompleted: Boolean(payload.setupCompleted),
          };
        })
        .catch((err) => {
          setupStatusPromise = null;
          throw err;
        });
    }
    return setupStatusPromise;
  },

  async setup(payload: SetupRequest): Promise<AuthTokens> {
    const data = await apiClient.rawRequest<any>(`${AUTH_PREFIX}/setup`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    setupStatusPromise = Promise.resolve({ setupCompleted: true });

    const tokens = extractAuthPayload(data);
    if (tokens.accessToken) {
      tokenStorage.setTokens(tokens.accessToken, tokens.refreshToken, tokens.user);
    }
    return tokens;
  },

  async refresh(): Promise<string | null> {
    if (refreshPromise) return refreshPromise;

    refreshPromise = (async () => {
      const refreshToken = tokenStorage.getRefreshToken();
      if (!refreshToken) return null;

      try {
        const data = await apiClient.rawRequest<any>(`${AUTH_PREFIX}/refresh`, {
          method: 'POST',
          body: JSON.stringify({ refreshToken }),
        });

        const tokens = extractAuthPayload(data);
        if (tokens.accessToken) {
          tokenStorage.setTokens(tokens.accessToken, tokens.refreshToken || refreshToken);
          return tokens.accessToken;
        }
        return null;
      } catch {
        tokenStorage.clear();
        return null;
      } finally {
        refreshPromise = null;
      }
    })();

    return refreshPromise;
  },

  async logout(): Promise<void> {
    const refreshToken = tokenStorage.getRefreshToken();

    try {
      await apiClient.rawRequest(`${AUTH_PREFIX}/logout`, {
        method: 'POST',
        body: refreshToken ? JSON.stringify({ refreshToken }) : undefined,
      });
    } catch {
      // Clear local session even if backend logout request fails
    } finally {
      tokenStorage.clear();
    }
  },
};
