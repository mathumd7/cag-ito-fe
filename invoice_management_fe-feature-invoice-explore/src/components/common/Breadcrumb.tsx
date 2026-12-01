import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  showHome?: boolean;
  className?: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  items,
  showHome = true,
  className,
}) => {
  return (
    <nav className={cn('flex items-center text-xs text-slate-500 font-medium', className)} aria-label="Breadcrumb">
      <ol className="flex items-center gap-1.5 flex-wrap">
        {showHome && (
          <li className="flex items-center">
            <Link
              to="/dashboard"
              className="text-slate-400 hover:text-slate-700 transition-colors flex items-center gap-1"
              title="Dashboard"
            >
              <Home className="w-3.5 h-3.5" />
            </Link>
            {items.length > 0 && (
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 mx-1 shrink-0" />
            )}
          </li>
        )}

        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={index} className="flex items-center">
              {item.path && !isLast ? (
                <Link
                  to={item.path}
                  className="text-slate-500 hover:text-slate-800 transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                <span className={cn(isLast ? 'text-slate-800 font-semibold' : 'text-slate-500')}>
                  {item.label}
                </span>
              )}
              {!isLast && (
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 mx-1 shrink-0" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
