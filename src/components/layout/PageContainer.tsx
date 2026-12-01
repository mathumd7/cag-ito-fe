import React from 'react';
import { cn } from '../../utils/cn';

interface PageContainerProps {
  children: React.ReactNode;
  maxWidth?: 'default' | 'full' | 'wide' | 'narrow';
  className?: string;
  noPadding?: boolean;
}

export const PageContainer: React.FC<PageContainerProps> = ({
  children,
  maxWidth = 'default',
  className,
  noPadding = false,
}) => {
  const maxWidthClasses = {
    narrow: 'max-w-4xl',
    default: 'max-w-7xl',
    wide: 'max-w-[1600px]',
    full: 'max-w-full',
  };

  return (
    <div
      className={cn(
        'w-full mx-auto',
        maxWidthClasses[maxWidth],
        !noPadding && 'p-3 sm:p-4 lg:p-5',
        className
      )}
    >
      {children}
    </div>
  );
};
