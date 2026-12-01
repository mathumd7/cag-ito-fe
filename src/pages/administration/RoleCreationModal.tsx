import React, { useState } from 'react';
import {
  Shield,
  X,
  Check,
  ChevronDown,
  CheckSquare,
  Square,
  AlertCircle,
} from 'lucide-react';
import {
  PERMISSION_GROUPS,
  ACTION_COLUMNS,
  TOTAL_AVAILABLE_PERMISSIONS,
  ActionType,
  isPermissionSelected,
  togglePermission,
  getGroupStats,
} from '../../mocks/rolesPermissionsData';
import { CreateRoleRequest, PermissionItem } from '../../services/api/adminApi';

interface RoleCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveRole: (payload: CreateRoleRequest) => Promise<boolean>;
  permissionsCatalog: PermissionItem[];
  isLoadingPermissions?: boolean;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  onClearError?: () => void;
}

export const RoleCreationModal: React.FC<RoleCreationModalProps> = ({
  isOpen,
  onClose,
  onSaveRole,
  permissionsCatalog,
  isLoadingPermissions = false,
  isSubmitting = false,
  errorMessage = null,
  onClearError,
}) => {
  const [roleName, setRoleName] = useState('');
  const [roleCode, setRoleCode] = useState('');
  const [roleDescription, setRoleDescription] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    PERMISSION_GROUPS.forEach((g, idx) => {
      if (idx > 0) initial[g.id] = true;
    });
    return initial;
  });

  if (!isOpen) return null;

  const hasBackendCatalog = permissionsCatalog.length > 0;
  const totalAvailableCount = hasBackendCatalog
    ? permissionsCatalog.length
    : TOTAL_AVAILABLE_PERMISSIONS;

  const handleRoleNameChange = (val: string) => {
    setRoleName(val);
    setRoleCode(
      val
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
    );
  };

  const toggleBackendPermission = (code: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(code) ? prev.filter((p) => p !== code) : [...prev, code]
    );
  };

  const handleToggleSinglePermission = (moduleKey: string, action: ActionType) => {
    setSelectedPermissions((prev) => togglePermission(prev, moduleKey, action));
  };

  const handleToggleGroupAll = (groupModules: { key: string; supportedActions: ActionType[] }[], shouldSelect: boolean) => {
    setSelectedPermissions((prev) => {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName.trim()) return;

    const computedCode =
      roleCode.trim() ||
      roleName
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');

    const ok = await onSaveRole({
      code: computedCode,
      name: roleName.trim(),
      permissions: selectedPermissions,
    });

    if (ok) {
      setRoleName('');
      setRoleCode('');
      setRoleDescription('');
      setSelectedPermissions([]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pt-20 pb-6 px-4 lg:pl-[280px] lg:pr-8 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-4xl max-h-full bg-white dark:bg-[#181b24] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Fixed Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-[#202433] flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-300 flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Create New Role
              </h2>
              <p className="text-xs text-slate-400 dark:text-purple-300/60 mt-0.5">
                Define a role and configure the permissions available to users assigned to it.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form id="role-creation-form" onSubmit={handleSubmit} className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
          {errorMessage && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{errorMessage}</span>
              </div>
              {onClearError && (
                <button
                  type="button"
                  onClick={onClearError}
                  aria-label="Dismiss error"
                  className="p-0.5 rounded hover:bg-rose-200/50 dark:hover:bg-rose-900/40 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Role Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Invoice Reviewer"
                value={roleName}
                onChange={(e) => handleRoleNameChange(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#202433] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/20"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Role Code <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. FIN_AUDITOR"
                value={roleCode}
                onChange={(e) => setRoleCode(e.target.value.toUpperCase())}
                className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#202433] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/20"
              />
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Description
              </label>
              <textarea
                rows={1}
                placeholder="Responsible for reviewing and verifying uploaded invoices."
                value={roleDescription}
                onChange={(e) => setRoleDescription(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#202433] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/20"
              />
            </div>
          </div>

          {/* Configure Permissions Section */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Configure Permissions
                </h3>
                <p className="text-xs text-slate-500 dark:text-purple-300/70">
                  Select the modules and actions this role is allowed to access.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 font-mono text-xs font-bold tabular-nums">
                {selectedPermissions.length} of {totalAvailableCount} permissions selected
              </span>
            </div>

            {isLoadingPermissions ? (
              <div className="py-8 text-center text-xs text-slate-400">
                Loading permission catalog...
              </div>
            ) : hasBackendCatalog ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPermissions(permissionsCatalog.map((p) => p.code))}
                    className="text-xs font-semibold text-purple-700 dark:text-purple-300 hover:underline cursor-pointer"
                  >
                    Select All
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={() => setSelectedPermissions([])}
                    className="text-xs font-semibold text-slate-500 hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {permissionsCatalog.map((perm) => {
                    const checked = selectedPermissions.includes(perm.code);
                    return (
                      <button
                        key={perm.code}
                        type="button"
                        onClick={() => toggleBackendPermission(perm.code)}
                        className={`text-left p-3 rounded-xl border transition-all flex items-start gap-2.5 cursor-pointer ${checked
                            ? 'bg-purple-50/80 dark:bg-purple-950/40 border-purple-400 dark:border-purple-700'
                            : 'bg-white dark:bg-[#1f0528]/30 border-slate-200 dark:border-purple-900/40 hover:border-purple-300'
                          }`}
                      >
                        <span
                          className={`mt-0.5 w-4 h-4 rounded inline-flex items-center justify-center shrink-0 ${checked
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
              <div className="space-y-2.5">
                {PERMISSION_GROUPS.map((group) => {
                  const stats = getGroupStats(group, selectedPermissions);
                  const isAllSelected = stats.selected === stats.total && stats.total > 0;
                  const isCollapsed = collapsedGroups[group.id] ?? false;

                  return (
                    <div
                      key={group.id}
                      className="border border-slate-200 dark:border-purple-900/40 rounded-xl overflow-hidden bg-white dark:bg-[#1f0528]/40 shadow-2xs"
                    >
                      {/* Header */}
                      <div className="px-3.5 py-2 bg-slate-50/80 dark:bg-[#250630] border-b border-slate-200/80 dark:border-purple-900/40 flex items-center justify-between">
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
                              className={`w-4 h-4 transition-transform duration-200 ${isCollapsed ? '-rotate-90' : 'rotate-0'
                                }`}
                            />
                            <span>{group.name}</span>
                          </button>
                          <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-purple-100/70 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 font-semibold">
                            {stats.selected} / {stats.total}
                          </span>
                        </div>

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

                      {/* Table */}
                      {!isCollapsed && (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="border-b border-slate-100 dark:border-purple-900/30 text-[10px] font-bold text-slate-400 dark:text-purple-300/50 uppercase tracking-wider bg-slate-50/40 dark:bg-[#1a0422]/60">
                                <th className="py-1.5 px-3.5 w-1/3">Module / Resource</th>
                                {ACTION_COLUMNS.map((col) => (
                                  <th key={col.key} className="py-1.5 px-2 text-center">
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
                                  <td className="py-2 px-3.5 font-semibold text-slate-800 dark:text-purple-100">
                                    <div>{mod.label}</div>
                                    <span className="text-[10px] font-mono font-normal text-slate-400 dark:text-purple-400/50">
                                      {mod.key}
                                    </span>
                                  </td>

                                  {ACTION_COLUMNS.map((col) => {
                                    const isSupported = mod.supportedActions.includes(col.key);
                                    const isChecked = isPermissionSelected(
                                      selectedPermissions,
                                      mod.key,
                                      col.key
                                    );

                                    if (!isSupported) {
                                      return (
                                        <td key={col.key} className="py-2 px-2 text-center text-slate-300 dark:text-purple-900">
                                          —
                                        </td>
                                      );
                                    }

                                    return (
                                      <td key={col.key} className="py-2 px-2 text-center">
                                        <button
                                          type="button"
                                          onClick={() => handleToggleSinglePermission(mod.key, col.key)}
                                          className={`w-4 h-4 rounded inline-flex items-center justify-center transition-all cursor-pointer ${isChecked
                                              ? 'bg-purple-700 border border-purple-700 text-white shadow-2xs'
                                              : 'border-[1.5px] border-slate-400 dark:border-slate-500 hover:border-purple-600 bg-white dark:bg-[#200427] text-transparent'
                                            }`}
                                        >
                                          <Check className={`w-3 h-3 stroke-[2.5] ${isChecked ? 'block' : 'opacity-0'}`} />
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
                })}
              </div>
            )}
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-purple-900/40 bg-slate-50/60 dark:bg-[#200427]/40 flex items-center justify-between gap-4 shrink-0">
          <span className="text-xs text-slate-500 dark:text-purple-300/60 font-mono font-semibold tabular-nums">
            {selectedPermissions.length} permissions selected
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-purple-900 text-xs font-semibold text-slate-700 dark:text-purple-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="role-creation-form"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white border border-purple-900/20 dark:border-purple-400/30 text-xs font-bold shadow-md transition-all cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? 'Saving...' : 'Save Role'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleCreationModal;
