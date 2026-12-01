import React from 'react';
import { cn } from '../../utils/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  header,
  footer,
  noPadding = false,
  ...props
}) => {
  return (
    <div
      className={cn(
        'bg-white border border-[#eee7db] rounded-xl shadow-card overflow-hidden',
        className
      )}
      {...props}
    >
      {header && (
        <div className="px-5 py-4 border-b border-[#eee7db] flex items-center justify-between bg-white">
          {header}
        </div>
      )}
      <div className={cn(noPadding ? 'p-0' : 'p-5')}>{children}</div>
      {footer && (
        <div className="px-5 py-3 border-t border-[#eee7db] bg-warm-50/70">
          {footer}
        </div>
      )}
    </div>
  );
};
