import React, { useState } from 'react';
import {
  UserPlus,
  Search,
  Trash2,
  Edit,
  X,
  Check,
  ChevronDown,
  Unlock,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useUserManagement } from '../../hooks/useUserManagement';
import { AdminUser } from '../../services/api/adminApi';
import { FloatingAlert } from '../../components/common/FloatingAlert';

export type ManagedUser = AdminUser;

export const UserManagementPage: React.FC = () => {
  const {
    users,
    roles,
    isLoading,
    isLoadingRoles,
    isSubmitting,
    errorMessage,
    successMessage,
    loadRolesIfNeeded,
    createUser,
    updateUser,
    unlockUser,
    deleteUser,
    clearMessages,
  } = useUserManagement();

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Pagination
  const [pageSize, setPageSize] = useState(10);

  // Modals state
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<ManagedUser | null>(null);

  // Add / Edit User Form State
  const [formUsername, setFormUsername] = useState('');
  const [formDisplayName, setFormDisplayName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formConfirmPassword, setFormConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formRoles, setFormRoles] = useState<string[]>([]);
  const [formStatus, setFormStatus] = useState<'Active' | 'Inactive'>('Active');
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [roleSearchText, setRoleSearchText] = useState('');

  const openAddUserModal = () => {
    clearMessages();
    loadRolesIfNeeded();
    setEditingUser(null);
    setFormUsername('');
    setFormDisplayName('');
    setFormEmail('');
    setFormPassword('');
    setFormConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFormError(null);
    setFormRoles([]);
    setFormStatus('Active');
    setRoleDropdownOpen(false);
    setIsAddUserOpen(true);
  };

  const openEditUserModal = (user: ManagedUser) => {
    clearMessages();
    loadRolesIfNeeded();
    setEditingUser(user);
    setFormUsername(user.username);
    setFormDisplayName(user.displayName);
    setFormEmail(user.email);
    setFormPassword('');
    setFormConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFormError(null);
    setFormRoles([...user.roles]);
    setFormStatus(user.status);
    setRoleDropdownOpen(false);
    setIsAddUserOpen(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!formUsername.trim() || !formDisplayName.trim() || !formEmail.trim()) {
      setFormError('Username, Display Name, and Email Address are required.');
      return;
    }

    if (!editingUser && !formPassword.trim()) {
      setFormError('Password is required.');
      return;
    }

    if ((formPassword || formConfirmPassword) && formPassword !== formConfirmPassword) {
      setFormError('Password and Confirm Password do not match.');
      return;
    }

    const ok = editingUser
      ? await updateUser(editingUser.id || editingUser.username, {
          displayName: formDisplayName.trim(),
          email: formEmail.trim(),
          ...(formPassword
            ? {
                password: formPassword,
                passwordConfirmation: formConfirmPassword,
              }
            : {}),
          active: formStatus === 'Active',
          roles: formRoles,
        })
      : await createUser({
          username: formUsername.trim(),
          displayName: formDisplayName.trim(),
          email: formEmail.trim(),
          password: formPassword,
          passwordConfirmation: formConfirmPassword,
          active: formStatus === 'Active',
          roles: formRoles,
        });

    if (ok) {
      setIsAddUserOpen(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingUser) return;
    const ok = await deleteUser(deletingUser);
    if (ok) {
      setDeletingUser(null);
    }
  };

  const toggleFormRole = (roleCode: string) => {
    if (formRoles.includes(roleCode)) {
      setFormRoles(formRoles.filter((r) => r !== roleCode));
    } else {
      setFormRoles([...formRoles, roleCode]);
    }
  };

  // Filtered users
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRole = !roleFilter || u.roles.includes(roleFilter);
    const matchesStatus = !statusFilter || u.status === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  const paginatedUsers = filteredUsers.slice(0, pageSize);

  const availableRoleOptions = roles.length
    ? roles.map((r) => ({ code: r.name, label: r.displayName || r.name }))
    : Array.from(
        new Set(users.flatMap((u) => u.roles))
      ).map((code) => ({ code, label: code }));

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] bg-white dark:bg-[#0f1117] p-3 sm:p-4 lg:p-5">
      {/* Header */}
      <div className="mb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#111827] dark:text-white tracking-tight">
              User Management
            </h1>
            <p className="text-xs text-[#4B5563] dark:text-purple-300/70 mt-0.5">
              Manage users, assign roles, and control access to application features.
            </p>
          </div>

          {/* Action Buttons: Add User */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openAddUserModal}
              className="px-4 py-2 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white text-xs font-bold shadow-md transition-all cursor-pointer inline-flex items-center gap-2 border border-purple-900/20 dark:border-purple-400/30"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add User</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top-Center Floating API Alert (auto-dismisses after 5s, floats above modals) */}
      <FloatingAlert
        errorMessage={errorMessage}
        successMessage={successMessage}
        onDismiss={clearMessages}
      />

      {/* Filter & Search Bar Section */}
      <div className="w-full bg-white dark:bg-[#181b24] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 mb-5 shadow-xs flex flex-wrap items-center gap-3">
        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#202433] text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-purple-500/20"
          />
        </div>

        {/* Role Filter */}
        <select
          value={roleFilter}
          onFocus={loadRolesIfNeeded}
          onChange={(e) => setRoleFilter(e.target.value)}
          aria-label="Filter by assigned role"
          className="px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#202433] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/20 min-w-[160px] cursor-pointer"
        >
          <option value="">All Roles</option>
          {availableRoleOptions.map((r) => (
            <option key={r.code} value={r.code}>
              {r.label}
            </option>
          ))}
        </select>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by user status"
          className="px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#202433] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/20 min-w-[130px] cursor-pointer"
        >
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        {/* Clear Filters */}
        {(searchQuery || roleFilter || statusFilter) && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setRoleFilter('');
              setStatusFilter('');
            }}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#202433] text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200 transition-colors cursor-pointer"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* User Management Full-Width Data Table */}
      <div className="w-full bg-white dark:bg-[#181b24] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-[#202433] border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-6">Username</th>
                <th className="py-3.5 px-4">Display Name</th>
                <th className="py-3.5 px-4">Email ID</th>
                <th className="py-3.5 px-4">Assigned Roles</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-purple-900/20 text-xs">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 dark:text-purple-300/60">
                    Loading users...
                  </td>
                </tr>
              ) : paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 dark:text-purple-300/60">
                    No users match the selected criteria.
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((user) => (
                  <tr
                    key={user.id || user.username}
                    className="hover:bg-slate-50/70 dark:hover:bg-purple-950/20 transition-colors"
                  >
                    {/* Username */}
                    <td className="py-4 px-6 font-mono font-semibold text-slate-800 dark:text-purple-200">
                      {user.username}
                    </td>

                    {/* Display Name */}
                    <td className="py-4 px-4 font-bold text-slate-900 dark:text-white">
                      {user.displayName}
                    </td>

                    {/* Email */}
                    <td className="py-4 px-4 text-slate-500 dark:text-purple-300/70 font-mono">
                      {user.email || '—'}
                    </td>

                    {/* Assigned Roles Chips */}
                    <td className="py-4 px-4">
                      <div className="flex flex-wrap gap-1.5 max-w-sm">
                        {user.roles.map((r, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-purple-50 dark:bg-purple-950/80 border border-purple-200/60 dark:border-purple-800/40 text-purple-700 dark:text-purple-300"
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Status Pill */}
                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${user.status === 'Active'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${user.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-400'
                            }`}
                        />
                        {user.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => unlockUser(user)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer disabled:opacity-50"
                          title="Unlock / Toggle User Status"
                        >
                          <Unlock className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditUserModal(user)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                          title="Edit User"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingUser(user)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
                          title="Delete User"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer with pagination count */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-purple-900/30 bg-slate-50/50 dark:bg-[#200427]/40 flex flex-wrap items-center justify-between gap-4">
          <span className="text-xs text-slate-500 dark:text-purple-300/60 font-medium tabular-nums">
            Showing 1–{filteredUsers.length} of {filteredUsers.length} users
          </span>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-purple-300/60">
              <span>Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="px-2 py-1 rounded-lg border border-slate-200 dark:border-purple-900/50 bg-white dark:bg-[#1a0422] text-xs font-semibold cursor-pointer outline-none"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MODAL 1: ADD / EDIT USER MODAL                            */}
      {/* ========================================================= */}
      {isAddUserOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-xl max-h-[90vh] bg-white dark:bg-[#1a0422] rounded-2xl border border-slate-200 dark:border-[#380b4b] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-purple-900/40 shrink-0 bg-slate-50/50 dark:bg-[#200427]/40">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {editingUser ? 'Edit User' : 'Add New User'}
                </h2>
                <p className="text-xs text-slate-400 dark:text-purple-300/60 mt-0.5">
                  Create a user account and assign one or more application roles.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddUserOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveUser} className="p-6 overflow-y-auto space-y-4">
              {formError && (
                <div className="rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                    <span>{formError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormError(null)}
                    aria-label="Dismiss error"
                    className="p-0.5 rounded hover:bg-rose-200/50 dark:hover:bg-rose-900/40 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200">
                    Username <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. pm02"
                    value={formUsername}
                    onChange={(e) => setFormUsername(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-purple-900/60 bg-slate-50 dark:bg-[#200427] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/20"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200">
                    Display Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Project Manager 02"
                    value={formDisplayName}
                    onChange={(e) => setFormDisplayName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-purple-900/60 bg-slate-50 dark:bg-[#200427] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/20"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="jdoe@company.com"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-purple-900/60 bg-slate-50 dark:bg-[#200427] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/20"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200">
                    Password {!editingUser && <span className="text-rose-500">*</span>}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required={!editingUser}
                      autoComplete="new-password"
                      placeholder={editingUser ? 'Leave blank to keep current' : 'Enter password'}
                      value={formPassword}
                      onCopy={(e) => e.preventDefault()}
                      onCut={(e) => e.preventDefault()}
                      onChange={(e) => {
                        setFormPassword(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      className="w-full pl-3.5 pr-9 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-purple-900/60 bg-slate-50 dark:bg-[#200427] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200">
                    Confirm Password{' '}
                    {(!editingUser || formPassword.length > 0) && (
                      <span className="text-rose-500">*</span>
                    )}
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required={!editingUser || formPassword.length > 0}
                      autoComplete="new-password"
                      placeholder="Re-enter password"
                      value={formConfirmPassword}
                      onCopy={(e) => e.preventDefault()}
                      onCut={(e) => e.preventDefault()}
                      onPaste={(e) => e.preventDefault()}
                      onChange={(e) => {
                        setFormConfirmPassword(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      className={`w-full pl-3.5 pr-9 py-2.5 text-xs rounded-xl border bg-slate-50 dark:bg-[#200427] text-slate-900 dark:text-white outline-none focus:ring-2 transition-colors ${
                        formConfirmPassword.length > 0 && formPassword !== formConfirmPassword
                          ? 'border-rose-500 dark:border-rose-500 focus:ring-rose-500/25'
                          : formPassword.length > 0 &&
                              formConfirmPassword.length > 0 &&
                              formPassword === formConfirmPassword
                            ? 'border-emerald-500 dark:border-emerald-500 focus:ring-emerald-500/20'
                            : 'border-slate-200 dark:border-purple-900/60 focus:ring-purple-500/20'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {formConfirmPassword.length > 0 && formPassword !== formConfirmPassword && (
                    <p className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                      <XCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Passwords do not match.</span>
                    </p>
                  )}
                  {formPassword.length > 0 &&
                    formConfirmPassword.length > 0 &&
                    formPassword === formConfirmPassword && (
                      <p className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Passwords match.</span>
                      </p>
                    )}
                </div>
              </div>

              {/* Multi-Select Roles */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 dark:text-purple-200">
                      Assign Roles
                    </h3>
                    <p className="text-[11px] text-slate-400 dark:text-purple-300/60">
                      Select one or more roles to define this user's application access.
                    </p>
                  </div>
                  {formRoles.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setFormRoles([])}
                      className="text-xs font-semibold text-purple-600 dark:text-purple-300 hover:underline cursor-pointer"
                    >
                      Clear selection
                    </button>
                  )}
                </div>

                {/* Selected Roles Chips Box */}
                <div
                  onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                  className="min-h-[44px] w-full p-2 rounded-xl border border-slate-200 dark:border-purple-900/60 bg-slate-50 dark:bg-[#200427] flex flex-wrap items-center justify-between gap-1.5 cursor-pointer"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    {formRoles.length === 0 ? (
                      <span className="text-xs text-slate-400 dark:text-purple-400/50 px-1">
                        Select roles to assign...
                      </span>
                    ) : (
                      formRoles.map((r) => (
                        <span
                          key={r}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300"
                        >
                          {r}
                          <X
                            className="w-3 h-3 hover:text-rose-500 cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFormRole(r);
                            }}
                          />
                        </span>
                      ))
                    )}
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${roleDropdownOpen ? 'rotate-180' : ''
                      }`}
                  />
                </div>

                {/* Dropdown Options List */}
                {roleDropdownOpen && (
                  <div className="border border-slate-200 dark:border-purple-900/60 rounded-xl bg-white dark:bg-[#1a0422] shadow-xl overflow-hidden mt-1 max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-purple-900/20">
                    <div className="p-2 bg-slate-50/50 dark:bg-[#200427]/50 sticky top-0">
                      <input
                        type="text"
                        placeholder="Search roles..."
                        value={roleSearchText}
                        onChange={(e) => setRoleSearchText(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-purple-900/50 bg-white dark:bg-[#16021d] text-slate-900 dark:text-white outline-none"
                      />
                    </div>
                    {isLoadingRoles ? (
                      <div className="px-4 py-3 text-xs text-slate-400">Loading roles...</div>
                    ) : (
                      availableRoleOptions
                        .filter(
                          (r) =>
                            r.label.toLowerCase().includes(roleSearchText.toLowerCase()) ||
                            r.code.toLowerCase().includes(roleSearchText.toLowerCase())
                        )
                        .map((r) => {
                          const isChecked = formRoles.includes(r.code);
                          return (
                            <div
                              key={r.code}
                              onClick={() => toggleFormRole(r.code)}
                              className="px-4 py-2 text-xs flex items-center justify-between hover:bg-slate-50 dark:hover:bg-purple-950/30 cursor-pointer text-slate-800 dark:text-purple-200"
                            >
                              <span>
                                {r.label}{' '}
                                {r.label !== r.code && (
                                  <span className="text-[10px] font-mono text-slate-400 ml-1">
                                    ({r.code})
                                  </span>
                                )}
                              </span>
                              {isChecked && <Check className="w-4 h-4 text-purple-600" />}
                            </div>
                          );
                        })
                    )}
                  </div>
                )}
              </div>

              {/* Status Toggle */}
              <div className="space-y-1.5 pt-2">
                <span className="block text-xs font-semibold text-slate-700 dark:text-purple-200">
                  User Status
                </span>
                <div className="inline-flex rounded-xl border border-slate-200 dark:border-purple-900/50 p-1 bg-slate-50 dark:bg-[#200427]">
                  <button
                    type="button"
                    onClick={() => setFormStatus('Active')}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${formStatus === 'Active'
                        ? 'bg-[#4C1D95] text-white dark:bg-[#7E22CE] shadow-xs'
                        : 'text-slate-500 dark:text-purple-400/60'
                      }`}
                  >
                    Active
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormStatus('Inactive')}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${formStatus === 'Inactive'
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'text-slate-500 dark:text-purple-400/60'
                      }`}
                  >
                    Inactive
                  </button>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-slate-100 dark:border-purple-900/40 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddUserOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-purple-900 text-xs font-semibold text-slate-700 dark:text-purple-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 text-xs font-bold shadow-md transition-all cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting
                    ? 'Saving...'
                    : editingUser
                      ? 'Save Changes'
                      : 'Add User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: DELETE CONFIRMATION DIALOG                        */}
      {/* ========================================================= */}
      {deletingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white dark:bg-[#1a0422] rounded-2xl border border-slate-200 dark:border-[#380b4b] shadow-2xl p-6 flex flex-col gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-300 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Delete User Account
                </h3>
                <p className="text-xs text-slate-500 dark:text-purple-300/70 mt-1">
                  Are you sure you want to remove <strong>{deletingUser.displayName}</strong> ({deletingUser.username})? This action cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeletingUser(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-purple-900 text-xs font-semibold text-slate-700 dark:text-purple-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagementPage;
