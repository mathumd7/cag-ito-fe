// ============================================================
// ENTERPRISE API CLIENT
// ============================================================

export interface ApiResponse<T> {
  data: T;
  meta?: {
    page?: number;
    size?: number;
    totalElements?: number;
    totalPages?: number;
    traceId?: string;
    timestamp?: string;
  };
  error?: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string; rejectedValue?: any }>;
    traceId?: string;
  };
  status?: number;
  message?: string;
  timestamp?: string;
}

export const SIMULATED_LATENCY_MS = 300;

export async function simulateDelay<T>(data: T, delayMs: number = SIMULATED_LATENCY_MS): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(JSON.parse(JSON.stringify(data)));
    }, delayMs);
  });
}

export function wrapResponse<T>(data: T, message: string = 'Success', status: number = 200): ApiResponse<T> {
  return {
    data,
    status,
    message,
    timestamp: new Date().toISOString(),
  };
}

import { authApi, tokenStorage } from './authApi';

export function getRuntimeBaseUrl(): string {
  const trimmed = (window.BE_URL || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `http://${trimmed}`;
}

export function buildBackendUrl(path: string): string {
  const base = getRuntimeBaseUrl();
  if (!base) return path;

  if (base.endsWith('/backend')) {
    return path.startsWith('/backend')
      ? `${base}${path.slice('/backend'.length)}`
      : `${base}${path}`;
  }

  return `${base}${path.startsWith('/backend') ? path : `/backend${path}`}`;
}

export function buildApiV1Url(endpoint: string): string {
  return buildBackendUrl(`/api/v1${endpoint}`);
}

export const API_BASE_URL = buildBackendUrl('/api/v1');

class HttpClient {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    hasRetried: boolean = false
  ): Promise<ApiResponse<T>> {
    const url = endpoint.startsWith('http')
      ? endpoint
      : buildApiV1Url(endpoint);

    const accessToken = tokenStorage.getAccessToken();
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...((options.headers as Record<string, string>) || {}),
    };

    // If payload exists and is not FormData, default to application/json
    if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (response.status === 401 && !hasRetried) {
        const newAccessToken = await authApi.refresh();
        if (newAccessToken) {
          return this.request<T>(endpoint, options, true);
        }
      }

      const rawText = response.status === 204 ? '' : await response.text().catch(() => '');
      let responseData: any = {};
      if (rawText) {
        try {
          responseData = JSON.parse(rawText);
        } catch {
          responseData = { message: rawText };
        }
      }

      if (!response.ok) {
        const statusFallback =
          response.status === 400
            ? 'Invalid request payload.'
            : response.status === 401
              ? 'Authentication required. Please sign in again.'
              : response.status === 403
                ? 'You do not have permission to perform this action.'
                : response.status === 404
                  ? 'Requested resource was not found.'
                  : response.status === 409
                    ? 'A conflicting record already exists.'
                    : response.status === 422
                      ? 'Validation failed for the submitted fields.'
                      : response.status >= 500
                        ? `Server error (${response.status}). Please try again later.`
                        : `Request failed (${response.status}).`;

        const error = responseData?.error
          ? {
              ...responseData.error,
              status: response.status,
              message: responseData.error.message || responseData.message || statusFallback,
            }
          : {
              status: response.status,
              code: `HTTP_${response.status}`,
              message:
                responseData?.message ||
                responseData?.detail ||
                response.statusText ||
                statusFallback,
              details: responseData?.details,
              traceId: responseData?.traceId,
            };
        throw error;
      }

      return responseData;
    } catch (err: any) {
      console.error(`API Error [${options.method || 'GET'} ${url}]:`, err);
      throw err;
    }
  }

  public get<T>(url: string, params?: Record<string, any>): Promise<ApiResponse<T>> {
    let query = '';
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '' && val !== 'ALL') {
          searchParams.append(key, String(val));
        }
      });
      const queryString = searchParams.toString();
      if (queryString) {
        query = `?${queryString}`;
      }
    }
    return this.request<T>(`${url}${query}`, { method: 'GET' });
  }

  public post<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    const isFormData = data instanceof FormData;
    return this.request<T>(url, {
      method: 'POST',
      body: isFormData ? data : JSON.stringify(data),
    });
  }

  public put<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  public patch<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  public delete<T>(url: string): Promise<ApiResponse<T>> {
    return this.request<T>(url, { method: 'DELETE' });
  }

  /**
   * Executes a request against a root-relative path (e.g. /api/auth/login)
   * using window.BE_URL without the /api/v1 prefix, while still sharing
   * centralized headers and error handling.
   */
  public async rawRequest<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = path.startsWith('http') ? path : buildBackendUrl(path);
    const accessToken = tokenStorage.getAccessToken();
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...((options.headers as Record<string, string>) || {}),
    };

    if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(url, { ...options, headers });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data?.message || data?.error?.message || `Request failed (${response.status})`
      );
    }

    return data as T;
  }
}

export const apiClient = new HttpClient();
