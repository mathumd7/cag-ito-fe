import { apiClient } from './client';
import { Role } from '../../mocks/rolesPermissionsData';

export interface PermissionItem {
  code: string;
  name?: string;
  description?: string;
  module?: string;
}

export interface CreateRoleRequest {
  code: string;
  name: string;
  permissions: string[];
}

export interface UpdateRoleRequest {
  name?: string;
  permissions?: string[];
  description?: string;
}

export interface AdminUser {
  id: string;
  username: string;
  displayName: string;
  email: string;
  roles: string[];
  status: 'Active' | 'Inactive';
  active: boolean;
}

export interface CreateUserRequest {
  username: string;
  displayName: string;
  email: string;
  password?: string;
  passwordConfirmation?: string;
  active: boolean;
  roles: string[];
}

export interface UpdateUserRequest {
  displayName?: string;
  email?: string;
  password?: string;
  passwordConfirmation?: string;
  active?: boolean;
  roles?: string[];
}

export interface PaginatedUsersResponse {
  items: AdminUser[];
  totalElements: number;
  page: number;
  size: number;
}

function unwrapPayload<T = any>(raw: any): T {
  if (raw && typeof raw === 'object' && 'data' in raw && raw.data !== undefined) {
    return raw.data as T;
  }
  return raw as T;
}

function normalizePermissionList(raw: any): PermissionItem[] {
  const payload = unwrapPayload<any>(raw);
  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.permissions)
      ? payload.permissions
      : Array.isArray(payload?.content)
        ? payload.content
        : Array.isArray(payload?.items)
          ? payload.items
          : [];

  return list
    .map((item: any) => {
      if (typeof item === 'string') {
        return { code: item, name: item };
      }
      const code = item?.code || item?.permission || item?.key || item?.name || '';
      if (!code) return null;
      return {
        code: String(code),
        name: item?.name || item?.label || String(code),
        description: item?.description,
        module: item?.module || item?.group || item?.category,
      };
    })
    .filter((item: PermissionItem | null): item is PermissionItem => item !== null);
}

function normalizeRole(raw: any): Role {
  const code = raw?.code || raw?.name || raw?.id || '';
  const displayName = raw?.name || raw?.displayName || code;
  const permissions = Array.isArray(raw?.permissions)
    ? raw.permissions.map((p: any) => (typeof p === 'string' ? p : p?.code || p?.name || '')).filter(Boolean)
    : [];

  return {
    id: String(raw?.id || code),
    name: String(code),
    displayName: String(displayName),
    description: raw?.description || `Role ${displayName}`,
    isDefault: Boolean(raw?.isDefault || raw?.system || raw?.builtIn),
    permissions,
  };
}

function normalizeUser(raw: any): AdminUser {
  const isActive =
    typeof raw?.active === 'boolean'
      ? raw.active
      : String(raw?.status || '').toLowerCase() !== 'inactive' &&
        String(raw?.status || '').toLowerCase() !== 'locked';

  const roles = Array.isArray(raw?.roles)
    ? raw.roles
        .map((r: any) => (typeof r === 'string' ? r : r?.code || r?.name || ''))
        .filter(Boolean)
    : [];

  return {
    id: String(raw?.id || raw?.userId || raw?.username || ''),
    username: String(raw?.username || ''),
    displayName: String(raw?.displayName || raw?.name || raw?.username || ''),
    email: String(raw?.email || ''),
    roles,
    active: isActive,
    status: isActive ? 'Active' : 'Inactive',
  };
}

export function extractApiErrorMessage(err: any, fallback: string): string {
  if (!err) return fallback;
  const statusPrefix = err?.status ? `[${err.status}] ` : '';
  const msg = err?.message || err?.error?.message || err?.detail;
  if (typeof msg === 'string' && msg.trim()) {
    return `${statusPrefix}${msg}`;
  }
  return fallback;
}

// Deduplicate concurrent identical GET requests (e.g. React StrictMode double-mounts)
const inFlightGets = new Map<string, Promise<any>>();

function dedupedGet<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const existing = inFlightGets.get(key);
  if (existing) return existing as Promise<T>;

  const promise = fetcher().finally(() => {
    inFlightGets.delete(key);
  });
  inFlightGets.set(key, promise);
  return promise;
}

export const adminApi = {
  async getPermissions(): Promise<PermissionItem[]> {
    return dedupedGet('permissions', async () => {
      const raw = await apiClient.get<any>('/admin/permissions');
      return normalizePermissionList(raw);
    });
  },

  async listRoles(): Promise<Role[]> {
    return dedupedGet('roles', async () => {
      const raw = await apiClient.get<any>('/admin/roles');
      const payload = unwrapPayload<any>(raw);
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.content)
          ? payload.content
          : Array.isArray(payload?.roles)
            ? payload.roles
            : [];
      return list.map(normalizeRole);
    });
  },

  async getRole(code: string): Promise<Role> {
    const raw = await apiClient.get<any>(`/admin/roles/${encodeURIComponent(code)}`);
    return normalizeRole(unwrapPayload(raw));
  },

  async createRole(payload: CreateRoleRequest): Promise<Role> {
    const raw = await apiClient.post<any>('/admin/roles', payload);
    const data = unwrapPayload<any>(raw);
    if (!data || (typeof data === 'object' && !data.code && !data.name)) {
      return normalizeRole(payload);
    }
    return normalizeRole(data);
  },

  async updateRole(code: string, payload: UpdateRoleRequest): Promise<Role> {
    const raw = await apiClient.put<any>(`/admin/roles/${encodeURIComponent(code)}`, payload);
    const data = unwrapPayload<any>(raw);
    if (!data || (typeof data === 'object' && !data.code && !data.name)) {
      return normalizeRole({ code, ...payload });
    }
    return normalizeRole(data);
  },

  async deleteRole(code: string): Promise<void> {
    await apiClient.delete<void>(`/admin/roles/${encodeURIComponent(code)}`);
  },

  async listUsers(page: number = 0, size: number = 50): Promise<PaginatedUsersResponse> {
    return dedupedGet(`users:${page}:${size}`, async () => {
      const raw = await apiClient.get<any>('/admin/users', { page, size });
      const payload = unwrapPayload<any>(raw);
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.content)
          ? payload.content
          : Array.isArray(payload?.users)
            ? payload.users
            : Array.isArray(payload?.items)
              ? payload.items
              : [];

      const items = list.map(normalizeUser);
      return {
        items,
        totalElements:
          raw?.meta?.totalElements ?? payload?.totalElements ?? items.length,
        page: raw?.meta?.page ?? payload?.number ?? page,
        size: raw?.meta?.size ?? payload?.size ?? size,
      };
    });
  },

  async getUser(idOrUsername: string): Promise<AdminUser> {
    const raw = await apiClient.get<any>(`/admin/users/${encodeURIComponent(idOrUsername)}`);
    return normalizeUser(unwrapPayload(raw));
  },

  async createUser(payload: CreateUserRequest): Promise<AdminUser> {
    const raw = await apiClient.post<any>('/admin/users', payload);
    const data = unwrapPayload<any>(raw);
    if (!data || (typeof data === 'object' && !data.username && !data.id)) {
      return normalizeUser(payload);
    }
    return normalizeUser(data);
  },

  async updateUser(idOrUsername: string, payload: UpdateUserRequest): Promise<AdminUser> {
    const raw = await apiClient.put<any>(`/admin/users/${encodeURIComponent(idOrUsername)}`, payload);
    const data = unwrapPayload<any>(raw);
    if (!data || (typeof data === 'object' && !data.username && !data.id)) {
      return normalizeUser({ username: idOrUsername, ...payload });
    }
    return normalizeUser(data);
  },

  async unlockUser(idOrUsername: string): Promise<AdminUser | null> {
    const raw = await apiClient.post<any>(`/admin/users/${encodeURIComponent(idOrUsername)}/unlock`);
    const data = unwrapPayload<any>(raw);
    if (data && typeof data === 'object' && (data.username || data.id || typeof data.active === 'boolean')) {
      return normalizeUser(data);
    }
    return null;
  },

  async deleteUser(idOrUsername: string): Promise<void> {
    await apiClient.delete<void>(`/admin/users/${encodeURIComponent(idOrUsername)}`);
  },
};
