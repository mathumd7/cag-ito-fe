import React, { useState, useRef, useEffect } from 'react';
import {
  Shield,
  Plus,
  Search,
  MoreVertical,
  X,
  Check,
  ChevronDown,
  Settings2,
  Sliders,
  CheckSquare,
  Square,
  KeyRound,
  Trash2,
  Edit,
  Lock,
  UserCheck,
  Eye,
  FileCheck2,
  Briefcase,
} from 'lucide-react';
import { RoleCreationModal } from './RoleCreationModal';
import { useRolesAndAccess } from '../../hooks/useRolesAndAccess';
import { CreateRoleRequest } from '../../services/api/adminApi';
import { FloatingAlert } from '../../components/common/FloatingAlert';
import {
  PERMISSION_GROUPS,
  ACTION_COLUMNS,
  TOTAL_AVAILABLE_PERMISSIONS,
  Role,
  ActionType,
  isPermissionSelected,
  togglePermission,
  getGroupStats,
} from '../../mocks/rolesPermissionsData';

// Helper to assign a refined role-specific icon
const getRoleIcon = (roleName: string) => {
  const slug = roleName.toLowerCase();
  if (slug.includes('admin')) return <KeyRound className="w-4 h-4 text-purple-600 dark:text-purple-300" />;
  if (slug.includes('director') || slug.includes('finance')) return <Briefcase className="w-4 h-4 text-indigo-600 dark:text-indigo-300" />;
  if (slug.includes('reviewer') || slug.includes('invoice')) return <FileCheck2 className="w-4 h-4 text-emerald-600 dark:text-emerald-300" />;
  if (slug.includes('section') || slug.includes('head')) return <Sliders className="w-4 h-4 text-violet-600 dark:text-violet-300" />;
  if (slug.includes('manager') || slug.includes('project')) return <UserCheck className="w-4 h-4 text-amber-600 dark:text-amber-300" />;
  if (slug.includes('audit')) return <Shield className="w-4 h-4 text-rose-600 dark:text-rose-300" />;
  if (slug.includes('analyst') || slug.includes('finops')) return <Sliders className="w-4 h-4 text-cyan-600 dark:text-cyan-300" />;
  if (slug.includes('payable')) return <KeyRound className="w-4 h-4 text-teal-600 dark:text-teal-300" />;
  if (slug.includes('viewer') || slug.includes('read')) return <Eye className="w-4 h-4 text-sky-600 dark:text-sky-300" />;
  return <Shield className="w-4 h-4 text-purple-600 dark:text-purple-300" />;
};

export const RolesAndAccessPage: React.FC = () => {
  const {
    roles,
    permissionsCatalog,
    isLoading,
    isLoadingPermissions,
    isSubmitting,
    errorMessage,
    successMessage,
    loadPermissionsIfNeeded,
    createRole,
    updateRole,
    deleteRole,
    clearMessages,
  } = useRolesAndAccess();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeMenuRoleId, setActiveMenuRoleId] = useState<string | null>(null);

  // Modals state
  const [isAddRoleOpen, setIsAddRoleOpen] = useState(false);
  const [selectedRoleForPerms, setSelectedRoleForPerms] = useState<Role | null>(null);

  // Permission modal temporary state for editing
  const [editingRoleName, setEditingRoleName] = useState('');
  const [editingPermissions, setEditingPermissions] = useState<string[]>([]);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  // Close three-dot menu when clicking outside
  const menuRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenuRoleId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOpenAddRoleModal = () => {
    clearMessages();
    loadPermissionsIfNeeded();
    setIsAddRoleOpen(true);
  };

  const handleOpenManagePermissions = (role: Role) => {
    clearMessages();
    loadPermissionsIfNeeded();
    setSelectedRoleForPerms(role);
    setEditingRoleName(role.displayName);
    setEditingPermissions([...role.permissions]);
    setCollapsedGroups({});
    setActiveMenuRoleId(null);
  };

  const handleCloseManagePermissions = () => {
    setSelectedRoleForPerms(null);
    setEditingRoleName('');
    setEditingPermissions([]);
  };

  const handleSavePermissions = async () => {
    if (!selectedRoleForPerms) return;
    const ok = await updateRole(selectedRoleForPerms.name, {
      name: editingRoleName.trim() || selectedRoleForPerms.displayName,
      permissions: editingPermissions,
    });
    if (ok) {
      handleCloseManagePermissions();
    }
  };

  const toggleBackendPermission = (code: string) => {
    setEditingPermissions((prev) =>
      prev.includes(code) ? prev.filter((p) => p !== code) : [...prev, code]
    );
  };

  const handleToggleSinglePermission = (moduleKey: string, action: ActionType) => {
    setEditingPermissions((prev) => togglePermission(prev, moduleKey, action));
  };

  const handleToggleGroupAll = (groupModules: { key: string; supportedActions: ActionType[] }[], shouldSelect: boolean) => {
    setEditingPermissions((prev) => {
      let next = [...prev];
      groupModules.forEach((mod) => {
        mod.supportedActions.forEach((act) => {
          const code = `${mod.key}:${act}`;
          if (shouldSelect && !next.includes(code)) {
            next.push(code);
          } else if (!shouldSelect) {
            next = next.filter((p) => p !== code);
          }
        });
      });
      return next;
    });
  };

  const handleSaveNewRole = async (payload: CreateRoleRequest): Promise<boolean> => {
    const ok = await createRole(payload);
    if (ok) {
      setIsAddRoleOpen(false);
    }
    return ok;
  };

  const handleDeleteCustomRole = async (roleCode: string, roleName: string) => {
    if (window.confirm(`Are you sure you want to delete role "${roleName}"?`)) {
      setActiveMenuRoleId(null);
      await deleteRole(roleCode, roleName);
    }
  };

  const filteredRoles = roles.filter(
    (r) =>
      r.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] bg-white dark:bg-[#0f1117] p-3 sm:p-4 lg:p-5">
      {/* Refined Premium Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold text-[#111827] dark:text-white tracking-tight">
              Roles & Access
            </h1>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100/80 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-200/60 dark:border-purple-800/40">
              {roles.length} Roles
            </span>
          </div>
          <p className="text-xs text-[#4B5563] dark:text-purple-300/70 mt-1">
            Manage application roles and configure permissions across platform modules.
          </p>
        </div>

        {/* Action Button: Create New Role */}
        <button
          type="button"
          onClick={handleOpenAddRoleModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer self-start sm:self-auto border border-purple-900/20 dark:border-purple-400/30 group"
        >
          <Plus className="w-4 h-4 transition-transform duration-200 group-hover:rotate-90" />
          <span>New Role</span>
        </button>
      </div>

      {/* Top-Center Floating API Alert (auto-dismisses after 5s, floats above modals) */}
      <FloatingAlert
        errorMessage={errorMessage}
        successMessage={successMessage}
        onDismiss={clearMessages}
      />

      {/* Modern Search & Filters Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-purple-200">
          <span className="text-slate-400 dark:text-purple-400 font-normal">Active Directory:</span>
          <span className="text-purple-700 dark:text-purple-300 font-semibold">
            {filteredRoles.length} of {roles.length} roles shown
          </span>
        </div>

        {/* Search Field with smooth focus animation */}
        <div className="relative w-full sm:w-72 group">
          <Search className="w-4 h-4 text-slate-400 group-focus-within:text-purple-600 dark:group-focus-within:text-purple-400 transition-colors duration-200 absolute left-3.5 top-2.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-3 py-2 text-xs rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#181b24] text-slate-900 dark:text-white placeholder-slate-400 outline-none transition-all duration-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 shadow-2xs"
          />
        </div>
      </div>

      {/* Main Full-Width Roles Table Card */}
      <div className="w-full bg-white dark:bg-[#181b24] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-visible">
        <div className="overflow-x-auto overflow-y-visible">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider bg-slate-50/40 dark:bg-[#202433]">
                <th className="py-3.5 px-6 w-[26%]">Role</th>
                <th className="py-3.5 px-4 w-[42%]">Description</th>
                <th className="py-3.5 px-4 w-[16%]">Permissions</th>
                <th className="py-3.5 px-6 text-right w-[16%]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-purple-900/20 text-xs">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-400 dark:text-purple-300/60">
                    Loading roles...
                  </td>
                </tr>
              ) : filteredRoles.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-400 dark:text-purple-300/60">
                    No roles found.
                  </td>
                </tr>
              ) : (
                filteredRoles.map((role) => {
                const permCount = role.permissions.length;
                const totalPermsCount =
                  permissionsCatalog.length > 0
                    ? permissionsCatalog.length
                    : TOTAL_AVAILABLE_PERMISSIONS;
                const progressPct = Math.min(
                  Math.round((permCount / totalPermsCount) * 100),
                  100
                );
                const isMenuOpen = activeMenuRoleId === role.id;

                return (
                  <tr
                    key={role.id}
                    className="hover:bg-purple-50/40 dark:hover:bg-purple-950/25 transition-colors duration-150 group"
                  >
                    {/* Role Name + Slug + Role-specific Icon */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3.5">
                        <div className="w-9 h-9 rounded-xl bg-purple-50/80 dark:bg-purple-950/60 border border-purple-100 dark:border-purple-900/40 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform duration-200">
                          {getRoleIcon(role.name)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-xs text-slate-900 dark:text-white truncate">
                              {role.displayName}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono text-slate-400 dark:text-purple-300/50">
                            {role.name}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Description */}
                    <td className="py-4 px-4 text-slate-600 dark:text-purple-200/70 text-xs leading-relaxed max-w-md">
                      {role.description}
                    </td>

                    {/* Permissions: Prominent count + violet gradient indicator */}
                    <td className="py-4 px-4">
                      <div className="space-y-1.5 w-36">
                        <div className="flex items-baseline justify-between text-xs">
                          <span className="font-bold text-slate-900 dark:text-white font-mono text-xs">
                            {permCount}
                            <span className="text-[11px] font-sans font-normal text-slate-400 dark:text-purple-300/60 ml-1">
                              permissions
                            </span>
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {progressPct}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-purple-950/70 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-purple-600 via-violet-500 to-indigo-500 transition-all duration-300"
                            style={{ width: `${Math.max(progressPct, 4)}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Actions: Prominently pill-styled "Manage Access" button + Clean 3-dot dropdown */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2 relative">
                        <button
                          type="button"
                          onClick={() => handleOpenManagePermissions(role)}
                          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-purple-800 dark:text-purple-200 bg-[#f5effb] dark:bg-purple-950/70 border border-purple-200/60 dark:border-purple-800/50 hover:bg-purple-100 dark:hover:bg-purple-900/60 hover:text-purple-950 dark:hover:text-white shadow-xs transition-colors duration-150 cursor-pointer"
                        >
                          <Shield className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                          <span>Manage Access</span>
                        </button>

                        <div className="relative">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveMenuRoleId(isMenuOpen ? null : role.id)
                            }
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              isMenuOpen
                                ? 'bg-purple-100 text-purple-900 dark:bg-purple-900/60 dark:text-white'
                                : 'text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
                            }`}
                            title="Additional Role Actions"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {/* Three-Dot Menu Dropdown */}
                          {isMenuOpen && (
                            <div
                              ref={menuRef}
                              className="absolute right-0 top-full mt-1 w-44 bg-white dark:bg-[#200427] rounded-xl border border-slate-200 dark:border-purple-800/60 shadow-xl z-50 py-1.5 animate-in fade-in zoom-in-95 duration-100 text-left"
                            >
                              <button
                                type="button"
                                onClick={() => handleOpenManagePermissions(role)}
                                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-purple-200 hover:bg-purple-50 dark:hover:bg-purple-950/60 cursor-pointer"
                              >
                                <Shield className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                                <span>Configure Permissions</span>
                              </button>

                              {role.isDefault ? (
                                <div className="px-3.5 py-1.5 text-[11px] text-slate-400 dark:text-purple-400/50 border-t border-slate-100 dark:border-purple-900/30 flex items-center gap-1.5">
                                  <Lock className="w-3 h-3" />
                                  <span>Default protected role</span>
                                </div>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenManagePermissions(role)}
                                    className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-purple-200 hover:bg-purple-50 dark:hover:bg-purple-950/60 cursor-pointer border-t border-slate-100 dark:border-purple-900/30"
                                  >
                                    <Edit className="w-3.5 h-3.5 text-slate-500" />
                                    <span>Edit Role Identity</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteCustomRole(role.name, role.displayName)}
                                    className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Delete Role</span>
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              }))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MODAL 1: ROLE CREATION POPUP (Same as User Management)    */}
      {/* ========================================================= */}
      <RoleCreationModal
        isOpen={isAddRoleOpen}
        onClose={() => setIsAddRoleOpen(false)}
        onSaveRole={handleSaveNewRole}
        permissionsCatalog={permissionsCatalog}
        isLoadingPermissions={isLoadingPermissions}
        isSubmitting={isSubmitting}
      />

      {/* ========================================================= */}
      {/* MODAL 2: MANAGE PERMISSIONS POPUP DIALOG                  */}
      {/* ========================================================= */}
      {selectedRoleForPerms && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-5xl max-h-[90vh] bg-white dark:bg-[#181b24] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-purple-900/40 shrink-0 bg-slate-50/50 dark:bg-[#200427]/40">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-300 flex items-center justify-center shrink-0">
                  <Settings2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Manage Permissions: {selectedRoleForPerms.displayName}
                    </h3>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                      {editingPermissions.length} /{' '}
                      {permissionsCatalog.length > 0
                        ? permissionsCatalog.length
                        : TOTAL_AVAILABLE_PERMISSIONS}{' '}
                      active
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-purple-300/70">
                    {selectedRoleForPerms.description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseManagePermissions}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Role Name + Permission Catalog or Matrix */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200">
                    Role Name
                  </label>
                  <input
                    type="text"
                    value={editingRoleName}
                    onChange={(e) => setEditingRoleName(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-purple-900/60 bg-slate-50 dark:bg-[#200427] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/20"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200">
                    Role Code
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={selectedRoleForPerms.name}
                    className="w-full px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-purple-900/40 bg-slate-100 dark:bg-[#1a0422] text-slate-500 dark:text-purple-300/70 outline-none"
                  />
                </div>
              </div>

              {isLoadingPermissions ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  Loading permission catalog...
                </div>
              ) : permissionsCatalog.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-purple-100">
                      Permissions Catalog
                    </span>
                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingPermissions(permissionsCatalog.map((p) => p.code))
                        }
                        className="font-semibold text-purple-700 dark:text-purple-300 hover:underline cursor-pointer"
                      >
                        Select All
                      </button>
                      <span className="text-slate-300">|</span>
                      <button
                        type="button"
                        onClick={() => setEditingPermissions([])}
                        className="font-semibold text-slate-500 hover:underline cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {permissionsCatalog.map((perm) => {
                      const checked = editingPermissions.includes(perm.code);
                      return (
                        <button
                          key={perm.code}
                          type="button"
                          onClick={() => toggleBackendPermission(perm.code)}
                          className={`text-left p-3 rounded-xl border transition-all flex items-start gap-2.5 cursor-pointer ${
                            checked
                              ? 'bg-purple-50/80 dark:bg-purple-950/40 border-purple-400 dark:border-purple-700'
                              : 'bg-white dark:bg-[#1f0528]/30 border-slate-200 dark:border-purple-900/40 hover:border-purple-300'
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-4 h-4 rounded inline-flex items-center justify-center shrink-0 ${
                              checked
                                ? 'bg-purple-700 border border-purple-700 text-white'
                                : 'border border-slate-400 dark:border-slate-500 bg-white dark:bg-[#200427]'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-mono font-bold text-slate-900 dark:text-white truncate">
                              {perm.code}
                            </div>
                            {perm.name && perm.name !== perm.code && (
                              <div className="text-[11px] text-slate-500 dark:text-purple-200/70">
                                {perm.name}
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
              PERMISSION_GROUPS.map((group) => {
                const stats = getGroupStats(group, editingPermissions);
                const isAllSelected = stats.selected === stats.total && stats.total > 0;
                const isCollapsed = collapsedGroups[group.id] ?? false;

                return (
                  <div
                    key={group.id}
                    className="border border-slate-200 dark:border-purple-900/40 rounded-xl overflow-hidden bg-white dark:bg-[#1f0528]/40 shadow-2xs"
                  >
                    {/* Group Header */}
                    <div className="px-4 py-3 bg-slate-50/80 dark:bg-[#250630] border-b border-slate-200/80 dark:border-purple-900/40 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setCollapsedGroups((prev) => ({
                              ...prev,
                              [group.id]: !prev[group.id],
                            }))
                          }
                          className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white hover:text-purple-700 dark:hover:text-purple-300 cursor-pointer"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isCollapsed ? '-rotate-90' : 'rotate-0'
                            }`}
                          />
                          <span>{group.name}</span>
                        </button>

                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-purple-100/70 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 font-semibold">
                          {stats.selected} / {stats.total}
                        </span>
                      </div>

                      {/* Select All in Group Action */}
                      <button
                        type="button"
                        onClick={() => handleToggleGroupAll(group.modules, !isAllSelected)}
                        className="text-xs font-bold text-purple-700 dark:text-purple-300 hover:underline cursor-pointer flex items-center gap-1.5"
                      >
                        {isAllSelected ? (
                          <>
                            <CheckSquare className="w-3.5 h-3.5" />
                            <span>Deselect All</span>
                          </>
                        ) : (
                          <>
                            <Square className="w-3.5 h-3.5" />
                            <span>Select All</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Group Permissions Table */}
                    {!isCollapsed && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-slate-100 dark:border-purple-900/30 text-[10px] font-bold text-slate-400 dark:text-purple-300/50 uppercase tracking-wider bg-slate-50/40 dark:bg-[#1a0422]/60">
                              <th className="py-2.5 px-4 w-1/3">Module / Resource</th>
                              {ACTION_COLUMNS.map((col) => (
                                <th key={col.key} className="py-2.5 px-2 text-center">
                                  {col.label}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-purple-900/20">
                            {group.modules.map((mod) => (
                              <tr
                                key={mod.key}
                                className="hover:bg-slate-50/60 dark:hover:bg-purple-950/20 transition-colors"
                              >
                                <td className="py-3 px-4 font-semibold text-slate-800 dark:text-purple-100">
                                  <div>{mod.label}</div>
                                  <span className="text-[10px] font-mono font-normal text-slate-400 dark:text-purple-400/50">
                                    {mod.key}
                                  </span>
                                </td>

                                {ACTION_COLUMNS.map((col) => {
                                  const isSupported = mod.supportedActions.includes(col.key);
                                  const isChecked = isPermissionSelected(
                                    editingPermissions,
                                    mod.key,
                                    col.key
                                  );

                                  if (!isSupported) {
                                    return (
                                      <td key={col.key} className="py-3 px-2 text-center text-slate-300 dark:text-purple-900">
                                        —
                                      </td>
                                    );
                                  }

                                  return (
                                    <td key={col.key} className="py-3 px-2 text-center">
                                      <button
                                        type="button"
                                        onClick={() => handleToggleSinglePermission(mod.key, col.key)}
                                        className={`w-6 h-6 rounded-md inline-flex items-center justify-center transition-all cursor-pointer ${
                                          isChecked
                                            ? 'bg-purple-600 text-white shadow-2xs'
                                            : 'border border-slate-200 dark:border-purple-900/70 hover:border-purple-400 bg-white dark:bg-[#200427] text-transparent'
                                        }`}
                                      >
                                        <Check className={`w-3.5 h-3.5 ${isChecked ? 'block' : 'opacity-0'}`} />
                                      </button>
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-purple-900/40 shrink-0 bg-slate-50/50 dark:bg-[#200427]/40">
              <span className="text-xs text-slate-500 dark:text-purple-300/60 font-medium">
                Permissions updated here take effect on next operator token refresh.
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleCloseManagePermissions}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-purple-900 text-xs font-semibold text-slate-700 dark:text-purple-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSavePermissions}
                  className="px-5 py-2 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 text-xs font-bold shadow-md transition-all cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? 'Saving...' : 'Save Permissions'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RolesAndAccessPage;
