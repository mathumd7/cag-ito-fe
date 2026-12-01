import { useCallback, useEffect, useRef, useState } from 'react';
import {
  adminApi,
  CreateRoleRequest,
  extractApiErrorMessage,
  PermissionItem,
  UpdateRoleRequest,
} from '../services/api/adminApi';
import { permissionStorage } from '../services/api/authApi';
import { Role } from '../mocks/rolesPermissionsData';

export function useRolesAndAccess() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissionsCatalog, setPermissionsCatalog] = useState<PermissionItem[]>(() =>
    permissionStorage.getPermissions<PermissionItem>()
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const permsFetchedRef = useRef(false);

  const fetchRoles = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const list = await adminApi.listRoles();
      setRoles(list);
    } catch (err: any) {
      setErrorMessage(extractApiErrorMessage(err, 'Failed to load roles.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  // Lazy load permission catalog ONLY once when opening Create Role / Manage Permissions
  const loadPermissionsIfNeeded = useCallback(async () => {
    if (permissionsCatalog.length > 0 || permsFetchedRef.current || isLoadingPermissions) {
      return;
    }
    permsFetchedRef.current = true;
    setIsLoadingPermissions(true);
    try {
      const list = await adminApi.getPermissions();
      setPermissionsCatalog(list);
      permissionStorage.setPermissions(list);
    } catch (err: any) {
      setErrorMessage(extractApiErrorMessage(err, 'Failed to load permission catalog.'));
    } finally {
      setIsLoadingPermissions(false);
    }
  }, [permissionsCatalog.length, isLoadingPermissions]);

  const createRole = async (payload: CreateRoleRequest): Promise<boolean> => {
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const created = await adminApi.createRole(payload);
      setRoles((prev) => [created, ...prev]);
      setSuccessMessage(`Role "${created.displayName}" created.`);
      return true;
    } catch (err: any) {
      setErrorMessage(extractApiErrorMessage(err, 'Failed to create role.'));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateRole = async (
    code: string,
    payload: UpdateRoleRequest
  ): Promise<boolean> => {
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const updated = await adminApi.updateRole(code, payload);
      setRoles((prev) =>
        prev.map((r) => (r.name === code || r.id === code ? { ...r, ...updated } : r))
      );
      setSuccessMessage(`Role "${updated.displayName || code}" updated.`);
      return true;
    } catch (err: any) {
      setErrorMessage(extractApiErrorMessage(err, 'Failed to update role.'));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteRole = async (code: string, displayName: string): Promise<boolean> => {
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      await adminApi.deleteRole(code);
      setRoles((prev) => prev.filter((r) => r.name !== code && r.id !== code));
      setSuccessMessage(`Role "${displayName}" deleted.`);
      return true;
    } catch (err: any) {
      setErrorMessage(extractApiErrorMessage(err, 'Failed to delete role.'));
      return false;
    } finally {
      setIsSubmitting(false);
    }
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
    roles,
    permissionsCatalog,
    isLoading,
    isLoadingPermissions,
    isSubmitting,
    errorMessage,
    successMessage,
    fetchRoles,
    loadPermissionsIfNeeded,
    createRole,
    updateRole,
    deleteRole,
    clearMessages,
  };
}
