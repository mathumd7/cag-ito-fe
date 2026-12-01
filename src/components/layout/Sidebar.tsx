import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  Users,
  Briefcase,
  Wallet,
  Receipt,
  FileText,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  Shield,
  Settings,
  Bot,
  Mail,
  FolderSync,
} from 'lucide-react';
import { cn } from '../../utils/cn';

interface NavItem {
  label: string;
  icon: React.ReactNode;
  path: string;
  badge?: number;
  badgeColor?: string;
}

interface NavSubSection {
  id: string;
  label: string;
  icon?: React.ReactNode;
  items: NavItem[];
}

interface NavGroup {
  id: string;
  category: string;
  items?: NavItem[];
  subSections?: NavSubSection[];
}

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  setIsCollapsed,
  isMobileOpen,
  setIsMobileOpen,
}) => {
  const location = useLocation();

  // Categories closed by default. Only open if user clicks, or if current page belongs to that category.
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (groupId: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  // Prevent background page from scrolling when mobile sidebar is open
  useEffect(() => {
    if (isMobileOpen) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [isMobileOpen]);

  // Clean Navigation Structure
  const navGroups: NavGroup[] = [
    {
      id: 'intelligence',
      category: 'Intelligence',
      items: [
        {
          label: 'Dashboard',
          icon: <LayoutDashboard className="w-4 h-4 shrink-0 text-purple-300/80 group-hover:text-white" />,
          path: '/dashboard',
        },
        {
          label: 'Budget Analytics',
          icon: <TrendingUp className="w-4 h-4 shrink-0 text-purple-300/80 group-hover:text-white" />,
          path: '/budget-analytics',
        },
      ],
    },
    {
      id: 'portfolio',
      category: 'Portfolio',
      items: [
        {
          label: 'Teams & Ownership',
          icon: <Users className="w-4 h-4 shrink-0 text-purple-300/80 group-hover:text-white" />,
          path: '/teams',
        },
        {
          label: 'Project Spend',
          icon: <Briefcase className="w-4 h-4 shrink-0 text-purple-300/80 group-hover:text-white" />,
          path: '/projects',
        },
      ],
    },
    {
      id: 'governance',
      category: 'Governance',
      items: [
        {
          label: 'Payment Tracking',
          icon: <Wallet className="w-4 h-4 shrink-0 text-purple-300/80 group-hover:text-white" />,
          path: '/invoices',
          badge: 7,
          badgeColor: 'bg-[#E11D48] text-white',
        },
        {
          label: 'Invoice Upload',
          icon: <FileText className="w-4 h-4 shrink-0 text-purple-300/80 group-hover:text-white" />,
          path: '/invoices/upload',
        },
        {
          label: 'Transactions',
          icon: <Receipt className="w-4 h-4 shrink-0 text-purple-300/80 group-hover:text-white" />,
          path: '/transactions',
        },
      ],
    },
    {
      id: 'configuration',
      category: 'Configuration',
      subSections: [
        {
          id: 'admin_sub',
          label: 'Administration',
          icon: <Settings className="w-4 h-4 shrink-0 text-purple-300/80 group-hover:text-white" />,
          items: [
            {
              label: 'User Management',
              icon: <Users className="w-4 h-4 shrink-0 text-purple-300/80 group-hover:text-white" />,
              path: '/administration/user-management',
            },
            {
              label: 'Roles & Access',
              icon: <Shield className="w-4 h-4 shrink-0 text-purple-300/80 group-hover:text-white" />,
              path: '/administration/roles-access',
            },
          ],
        },
        {
          id: 'settings_sub',
          label: 'Settings',
          icon: <Settings className="w-4 h-4 shrink-0 text-purple-300/80 group-hover:text-white" />,
          items: [
            {
              label: 'LLM Configuration',
              icon: <Bot className="w-4 h-4 shrink-0 text-purple-300/80 group-hover:text-white" />,
              path: '/settings/llm',
            },
            {
              label: 'SMTP Configuration',
              icon: <Mail className="w-4 h-4 shrink-0 text-purple-300/80 group-hover:text-white" />,
              path: '/settings/smtp',
            },
            {
              label: 'Budget Source',
              icon: <FolderSync className="w-4 h-4 shrink-0 text-purple-300/80 group-hover:text-white" />,
              path: '/settings/budget-source',
            },
          ],
        },
      ],
    },
  ];

  const isLinkActive = (itemPath: string) => {
    if (itemPath.includes('?')) {
      return location.pathname + location.search === itemPath;
    }
    if (itemPath === '/dashboard') {
      return location.pathname === '/dashboard' && !location.search;
    }
    return location.pathname === itemPath;
  };

  // Check if a group contains the currently active page
  const isGroupActive = (group: NavGroup) => {
    if (group.items) {
      return group.items.some((item) => isLinkActive(item.path));
    }
    if (group.subSections) {
      return group.subSections.some((sub) =>
        sub.items.some((item) => isLinkActive(item.path))
      );
    }
    return false;
  };

  // State for nested subsections like "Administration" and "Settings" (closed by default)
  const [openSubSections, setOpenSubSections] = useState<Record<string, boolean>>({});

  // Floating tooltip state for collapsed sidebar (avoids overflow-y-auto clipping)
  const [collapsedTooltip, setCollapsedTooltip] = useState<{ label: string; top: number } | null>(null);

  const getCollapsedGroupIcon = (groupId: string) => {
    switch (groupId) {
      case 'intelligence':
        return <LayoutDashboard className="w-5 h-5 shrink-0" />;
      case 'portfolio':
        return <Briefcase className="w-5 h-5 shrink-0" />;
      case 'governance':
        return <Wallet className="w-5 h-5 shrink-0" />;
      case 'configuration':
      default:
        return <Settings className="w-5 h-5 shrink-0" />;
    }
  };

  const toggleSubSection = (subId: string) => {
    setOpenSubSections((prev) => ({
      ...prev,
      [subId]: !prev[subId],
    }));
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar: Deep Plum/Aubergine in light mode (#1d0426), Pure Dark/Black in dark mode (#0d0f15 / #12151e) */}
      <aside
        className={cn(
          'fixed top-0 bottom-0 left-0 z-40 bg-[#1d0426] dark:bg-[#0b0c10] border-r border-[#320a3e] dark:border-slate-800 text-[#d6badf] dark:text-slate-300 flex flex-col justify-between transition-all duration-200 ease-in-out select-none shadow-2xl',
          isCollapsed ? 'w-[72px]' : 'w-[264px]',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex flex-col flex-1 min-h-0">
          {/* Brand Header */}
          <div className={cn(
            'h-16 flex items-center justify-between border-b border-[#320a3e] dark:border-slate-800 shrink-0 bg-[#16021d]/40 dark:bg-[#07080a]/60',
            isCollapsed ? 'justify-center px-2' : 'px-4 gap-2.5'
          )}>
            <div className="flex items-center gap-3 min-w-0">
              <div className={cn('flex items-center justify-center shrink-0', isCollapsed ? 'w-8 h-8' : 'w-9 h-9')}>
                <img
                  src="/logo.svg"
                  alt="IT Portfolio Logo"
                  className={cn('object-contain', isCollapsed ? 'w-7 h-7' : 'w-8 h-8')}
                />
              </div>
              {!isCollapsed && (
                <div className="flex flex-col min-w-0">
                  <span className="font-extrabold text-[15px] tracking-tight text-white leading-tight whitespace-nowrap">
                    IT Portfolio
                  </span>
                  <span className="text-[11px] font-medium text-purple-300/70 dark:text-slate-400 leading-tight">
                    Enterprise FinOps
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Navigation Items (with visible scrollbar when content overflows) */}
          <nav className="flex-1 overflow-y-auto p-3 space-y-2.5 [scrollbar-width:thin] [scrollbar-color:rgba(192,132,252,0.35)_transparent]">
            {navGroups.map((group) => {
              const groupActive = isGroupActive(group);
              const isOpen = openGroups[group.id] ?? false;

              if (isCollapsed) {
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => {
                      setCollapsedTooltip(null);
                      setIsCollapsed(false);
                      setOpenGroups((prev) => ({ ...prev, [group.id]: true }));
                    }}
                    onMouseEnter={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setCollapsedTooltip({
                        label: group.category,
                        top: rect.top + rect.height / 2,
                      });
                    }}
                    onMouseLeave={() => setCollapsedTooltip(null)}
                    aria-label={group.category}
                    className={cn(
                      'flex items-center justify-center w-11 h-11 rounded-xl transition-all relative mx-auto cursor-pointer',
                      groupActive
                        ? 'bg-white/18 text-white shadow-sm ring-1 ring-white/20'
                        : 'text-purple-100/85 hover:text-white hover:bg-white/10'
                    )}
                  >
                    {groupActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 bg-gradient-to-b from-orange-500 to-rose-500 rounded-r-full" />
                    )}
                    {getCollapsedGroupIcon(group.id)}
                  </button>
                );
              }

              return (
                <div key={group.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className={cn(
                      'w-full flex items-center justify-between px-3 py-2 text-xs font-bold tracking-wide font-sans rounded-xl transition-all duration-150 cursor-pointer group',
                      groupActive
                        ? 'bg-white/10 text-white font-extrabold shadow-xs'
                        : 'text-purple-200/75 hover:text-white hover:bg-white/5'
                    )}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className={cn(groupActive ? 'text-white' : 'text-purple-200/75 group-hover:text-white')}>
                        {group.category}
                      </span>
                    </div>
                    <ChevronDown
                      className={cn(
                        'w-3.5 h-3.5 transition-transform duration-200',
                        groupActive ? 'text-white' : 'text-purple-300/50 group-hover:text-white',
                        isOpen ? 'rotate-180' : 'rotate-0'
                      )}
                    />
                  </button>

                  {/* Child Items / Subsections */}
                  {isOpen && (
                    <div className="space-y-0.5 pl-1 pt-0.5 animate-in fade-in slide-in-from-top-1 duration-150">
                      {/* Direct Items */}
                      {group.items && group.items.map((item, idx) => {
                        const active = isLinkActive(item.path);

                        return (
                          <NavLink
                            key={idx}
                            to={item.path}
                            onClick={() => setIsMobileOpen(false)}
                            className={cn(
                              'flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all relative',
                              active
                                ? 'bg-white/12 text-white shadow-sm'
                                : 'text-[#d6badf] dark:text-slate-400 hover:text-white hover:bg-slate-800/40'
                            )}
                          >
                            {active && (
                              <span className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-gradient-to-b from-orange-500 to-rose-500 rounded-r-full" />
                            )}
                            <div className="flex items-center gap-3 min-w-0 pl-1">
                              {item.icon}
                              <span className="truncate">{item.label}</span>
                            </div>
                            {item.badge !== undefined && (
                              <span
                                className={cn(
                                  'inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold tabular-nums',
                                  item.badgeColor || 'bg-[#7C3AED] text-white'
                                )}
                              >
                                {item.badge}
                              </span>
                            )}
                          </NavLink>
                        );
                      })}

                      {/* Nested Subsections (e.g. Administration under Configuration) */}
                      {group.subSections && group.subSections.map((sub) => {
                        const isSubOpen = openSubSections[sub.id] ?? false;

                        return (
                          <div key={sub.id} className="space-y-1 my-1">
                            <button
                              type="button"
                              onClick={() => toggleSubSection(sub.id)}
                              className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-semibold text-purple-200/80 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer group"
                            >
                              <div className="flex items-center gap-2.5">
                                {sub.icon}
                                <span className="text-purple-200/90 group-hover:text-white transition-colors">
                                  {sub.label}
                                </span>
                              </div>
                              <ChevronDown
                                className={cn(
                                  'w-3 h-3 transition-transform duration-200 text-purple-300/50 group-hover:text-white',
                                  isSubOpen ? 'rotate-180' : 'rotate-0'
                                )}
                              />
                            </button>

                            {isSubOpen && (
                              <div className="space-y-0.5 pl-2">
                                {sub.items.map((subItem, sIdx) => {
                                  const active = isLinkActive(subItem.path);

                                  return (
                                    <NavLink
                                      key={sIdx}
                                      to={subItem.path}
                                      onClick={() => setIsMobileOpen(false)}
                                      className={cn(
                                        'flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all relative',
                                        active
                                          ? 'bg-white/12 text-white shadow-sm'
                                          : 'text-[#d6badf] dark:text-slate-400 hover:text-white hover:bg-slate-800/40'
                                      )}
                                    >
                                      {active && (
                                        <span className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-gradient-to-b from-orange-500 to-rose-500 rounded-r-full" />
                                      )}
                                      <div className="flex items-center gap-3 min-w-0 pl-1">
                                        {subItem.icon}
                                        <span className="truncate">{subItem.label}</span>
                                      </div>
                                    </NavLink>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Floating Tooltip for Collapsed Sidebar (rendered outside overflow-y-auto) */}
          {isCollapsed && collapsedTooltip && (
            <div
              style={{ top: `${collapsedTooltip.top}px` }}
              className="fixed left-[80px] -translate-y-1/2 z-[100] px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold shadow-xl border border-white/10 whitespace-nowrap pointer-events-none"
            >
              {collapsedTooltip.label}
            </div>
          )}
        </div>

        {/* Bottom Desktop Collapse / Expand Toggle */}
        <div
          className={cn(
            'hidden lg:flex border-t border-[#320a3e] dark:border-slate-800 p-3',
            isCollapsed ? 'justify-center' : 'justify-end'
          )}
        >
          <button
            type="button"
            onClick={() => {
              setCollapsedTooltip(null);
              setIsCollapsed(!isCollapsed);
            }}
            className={cn(
              'group flex items-center justify-center gap-2 rounded-xl border border-purple-300/15 bg-white/[0.06] text-purple-100/90 shadow-sm shadow-black/25 backdrop-blur-sm transition-all duration-150 hover:border-fuchsia-400/35 hover:bg-white/[0.12] hover:text-white cursor-pointer',
              isCollapsed ? 'h-9 w-9' : 'h-9 px-3.5 text-xs font-semibold tracking-wide'
            )}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="w-4 h-4 text-purple-200 transition-transform duration-150 group-hover:scale-105 group-hover:text-white" />
            ) : (
              <>
                <PanelLeftClose className="w-4 h-4 text-purple-200 transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:text-white" />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};
