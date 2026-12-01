import { useCallback, useEffect, useRef, useState } from 'react';
import {
  adminApi,
  AdminUser,
  CreateUserRequest,
  extractApiErrorMessage,
  UpdateUserRequest,
} from '../services/api/adminApi';
import { Role } from '../mocks/rolesPermissionsData';

export function useUserManagement() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const rolesAttemptedRef = useRef(false);

  const fetchUsers = useCallback(async (page = 0, size = 50) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await adminApi.listUsers(page, size);
      setUsers(res.items);
      setTotalElements(res.totalElements);
    } catch (err: any) {
      setErrorMessage(extractApiErrorMessage(err, 'Failed to load users.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers(0, 50);
  }, [fetchUsers]);

  // Lazy load roles ONLY once when needed (e.g. opening Add/Edit modal)
  const loadRolesIfNeeded = useCallback(async () => {
    if (rolesAttemptedRef.current || isLoadingRoles) return;
    rolesAttemptedRef.current = true;
    setIsLoadingRoles(true);
    try {
      const list = await adminApi.listRoles();
      setRoles(list);
    } catch (err: any) {
      setErrorMessage(extractApiErrorMessage(err, 'Failed to load roles.'));
    } finally {
      setIsLoadingRoles(false);
    }
  }, [isLoadingRoles]);

  const createUser = async (payload: CreateUserRequest): Promise<boolean> => {
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const created = await adminApi.createUser(payload);
      setUsers((prev) => [created, ...prev]);
      setTotalElements((prev) => prev + 1);
      setSuccessMessage(`User "${created.username}" created successfully.`);
      return true;
    } catch (err: any) {
      setErrorMessage(extractApiErrorMessage(err, 'Failed to create user.'));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateUser = async (
    idOrUsername: string,
    payload: UpdateUserRequest
  ): Promise<boolean> => {
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const updated = await adminApi.updateUser(idOrUsername, payload);
      setUsers((prev) =>
        prev.map((u) =>
          u.id === idOrUsername || u.username === idOrUsername
            ? { ...u, ...updated }
            : u
        )
      );
      setSuccessMessage(`User "${updated.username || idOrUsername}" updated successfully.`);
      return true;
    } catch (err: any) {
      setErrorMessage(extractApiErrorMessage(err, 'Failed to update user.'));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const unlockUser = async (user: AdminUser): Promise<boolean> => {
    const identifier = user.id || user.username;
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const updated = await adminApi.unlockUser(identifier);
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== user.id && u.username !== user.username) return u;
          if (updated) return { ...u, ...updated };
          const nextActive = !u.active;
          return {
            ...u,
            active: nextActive,
            status: nextActive ? 'Active' : 'Inactive',
          };
        })
      );
      setSuccessMessage(`User "${user.username}" status updated.`);
      return true;
    } catch (err: any) {
      setErrorMessage(extractApiErrorMessage(err, 'Failed to update user status.'));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteUser = async (user: AdminUser): Promise<boolean> => {
    const identifier = user.id || user.username;
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      await adminApi.deleteUser(identifier);
      setUsers((prev) =>
        prev.filter((u) => u.id !== user.id && u.username !== user.username)
      );
      setTotalElements((prev) => Math.max(0, prev - 1));
      setSuccessMessage(`User "${user.username}" deleted.`);
      return true;
    } catch (err: any) {
      setErrorMessage(extractApiErrorMessage(err, 'Failed to delete user.'));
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
    users,
    totalElements,
    roles,
    isLoading,
    isLoadingRoles,
    isSubmitting,
    errorMessage,
    successMessage,
    fetchUsers,
    loadRolesIfNeeded,
    createUser,
    updateUser,
    unlockUser,
    deleteUser,
    clearMessages,
  };
}
