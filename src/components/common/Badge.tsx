import React from 'react';
import { cn } from '../../utils/cn';
import { getStatusBadgeClass } from '../../utils/formatters';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'status' | 'default' | 'outline' | 'dot';
  status?: string;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'status',
  status,
  className,
}) => {
  if (variant === 'status' && status) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium',
          getStatusBadgeClass(status),
          className
        )}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75" />
        {children || status}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200',
        className
      )}
    >
      {children}
    </span>
  );
};
