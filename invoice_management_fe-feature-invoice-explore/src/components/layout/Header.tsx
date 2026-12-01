import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  LogOut,
  ChevronDown,
  Sun,
  Moon,
} from 'lucide-react';
import { Breadcrumb, BreadcrumbItem } from '../common/Breadcrumb';
import { Dropdown } from '../common/Dropdown';
import { useTheme } from '../../context/ThemeContext';
import { authApi } from '../../services/api/authApi';

interface HeaderProps {
  onMobileMenuClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMobileMenuClick }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  // Dynamic breadcrumb resolution
  const getBreadcrumbs = (): BreadcrumbItem[] => {
    const path = location.pathname;

    if (path === '/dashboard') {
      return [{ label: 'Executive Overview' }, { label: 'Financial Overview' }];
    }

    if (path === '/budget-analytics') {
      return [{ label: 'Intelligence' }, { label: 'Budget Analytics' }];
    }

    if (path === '/invoices') {
      return [{ label: 'Invoice Operations' }, { label: 'All Invoices' }];
    }

    if (path === '/invoices/upload') {
      return [
        { label: 'Invoice Operations', path: '/invoices' },
        { label: 'Upload Invoice' },
      ];
    }

    if (path.startsWith('/invoices/') && path.endsWith('/review')) {
      const id = path.split('/')[2];
      return [
        { label: 'Invoice Operations', path: '/invoices' },
        { label: `Review Invoice (${id})` },
      ];
    }

    if (path.startsWith('/invoices/')) {
      const id = path.split('/')[2];
      return [
        { label: 'Invoice Operations', path: '/invoices' },
        { label: `Invoice Details (${id})` },
      ];
    }

    if (path === '/administration/user-management') {
      return [{ label: 'Configuration' }, { label: 'Administration' }, { label: 'User Management' }];
    }

    if (path === '/administration/roles-access') {
      return [{ label: 'Configuration' }, { label: 'Administration' }, { label: 'Roles & Access' }];
    }

    if (path === '/settings/llm') {
      return [{ label: 'Configuration' }, { label: 'Settings' }, { label: 'LLM Configuration' }];
    }

    if (path === '/settings/smtp') {
      return [{ label: 'Configuration' }, { label: 'Settings' }, { label: 'SMTP Configuration' }];
    }

    if (path === '/settings/budget-source') {
      return [{ label: 'Configuration' }, { label: 'Settings' }, { label: 'Budget Source' }];
    }

    if (path === '/transactions') {
      return [{ label: 'Governance' }, { label: 'Transactions' }];
    }

    if (path === '/email') {
      return [{ label: 'Email Operations' }, { label: 'Email Inbox' }];
    }

    if (path === '/email/attachments') {
      return [{ label: 'Email Operations', path: '/email' }, { label: 'Processed Attachments' }];
    }

    if (path === '/bank-statements') {
      return [{ label: 'Governance & Audit' }, { label: 'Bank Statements' }];
    }

    if (path === '/reconciliation') {
      return [{ label: 'Governance & Audit' }, { label: 'Reconciliation' }];
    }

    if (path === '/exceptions') {
      return [{ label: 'Governance & Audit' }, { label: 'Spend Exceptions' }];
    }

    if (path === '/audit-logs') {
      return [{ label: 'Administration' }, { label: 'Audit Logs' }];
    }

    if (path === '/users') {
      return [{ label: 'Administration' }, { label: 'Users & Roles' }];
    }

    if (path === '/settings') {
      return [{ label: 'Administration' }, { label: 'Settings' }];
    }

    return [{ label: 'Executive Workspace' }];
  };

  const breadcrumbs = getBreadcrumbs();

  const userDropdownItems = [
    {
      label: 'Logout',
      icon: <LogOut className="w-3.5 h-3.5" />,
      danger: true,
      onClick: async () => {
        await authApi.logout();
        navigate('/login');
      },
    },
  ];

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#12151e]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4 shadow-xs">
      {/* Left: Mobile hamburger & Clean Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMobileMenuClick}
          className="lg:hidden p-2 rounded-lg text-[#1f0426]/70 dark:text-[#f3e8f8]/70 hover:text-[#1f0426] dark:hover:text-[#f3e8f8] hover:bg-[#1d0426]/5 dark:hover:bg-white/5 transition-colors"
          title="Open Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:block">
          <Breadcrumb items={breadcrumbs} />
        </div>
      </div>

      {/* Right: Theme Toggle & User Menu */}
      <div className="flex items-center gap-3">
        {/* Icon-only Light / Dark Mode Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          className="p-2 rounded-full bg-purple-100/70 dark:bg-[#2a0737] border border-purple-200 dark:border-[#380b4b] text-[#1f0426] dark:text-[#f3e8f8] transition-all hover:scale-105 cursor-pointer shadow-xs"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400 fill-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-purple-700 fill-purple-700" />
          )}
        </button>

        <div className="h-6 w-px bg-[#320a3e]/15 dark:bg-[#320a3e]/40 mx-0.5" />

        {/* User Profile */}
        <Dropdown
          trigger={
            <button
              type="button"
              className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-purple-100/40 dark:hover:bg-[#2a0737]/60 transition-colors cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-800 to-pink-700 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                AU
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-xs font-bold text-[#1f0426] dark:text-[#f3e8f8] group-hover:text-purple-900 dark:group-hover:text-purple-300 transition-colors leading-tight">
                  Admin User
                </span>
                <span className="text-[10px] text-[#1f0426]/60 dark:text-purple-300/60 font-medium leading-tight">
                  VP Finance · Controller
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#1f0426]/50 dark:text-purple-300/50 group-hover:text-[#1f0426] dark:group-hover:text-white hidden md:block" />
            </button>
          }
          items={userDropdownItems}
          align="right"
        />
      </div>
    </header>
  );
};
