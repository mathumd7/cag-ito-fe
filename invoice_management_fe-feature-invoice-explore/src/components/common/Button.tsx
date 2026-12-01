import React from 'react';
import { cn } from '../../utils/cn';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'success' | 'gradient' | 'changi';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className,
  disabled,
  ...props
}) => {
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs font-semibold rounded-lg gap-1.5',
    md: 'px-4 py-2 text-sm font-semibold rounded-xl gap-2',
    lg: 'px-5 py-2.5 text-base font-semibold rounded-xl gap-2.5',
  };

  const variantClasses = {
    primary: 'bg-[#4C1D95] hover:bg-[#3B0764] active:bg-[#2E1065] dark:bg-[#7E22CE] dark:hover:bg-[#9333EA] text-white shadow-sm border border-purple-900/20 dark:border-purple-400/30 focus:ring-2 focus:ring-purple-600 focus:ring-offset-2',
    gradient: 'bg-gradient-to-r from-[#4C1D95] via-[#7E22CE] to-[#9333EA] hover:opacity-95 text-white shadow-md border-0 focus:ring-2 focus:ring-purple-600 focus:ring-offset-2',
    changi: 'bg-gradient-to-r from-[#ea580c] via-[#e11d48] to-[#701a75] hover:opacity-95 text-white shadow-md border-0 focus:ring-2 focus:ring-orange-500 focus:ring-offset-2',
    secondary: 'bg-[#581C87] hover:bg-[#4C1D95] dark:bg-[#6B21A8] dark:hover:bg-[#7E22CE] text-white shadow-sm border border-purple-900/30 dark:border-purple-400/30 focus:ring-2 focus:ring-purple-700 focus:ring-offset-2',
    outline: 'bg-white hover:bg-warm-100 text-[#24062f] border border-[#eee7db] shadow-xs focus:ring-2 focus:ring-purple-700 focus:ring-offset-2',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm border border-transparent focus:ring-2 focus:ring-rose-500 focus:ring-offset-2',
    ghost: 'bg-transparent hover:bg-warm-100 text-slate-700 hover:text-[#24062f] border-transparent',
    success: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm border border-transparent focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2',
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap select-none shrink-0 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer',
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {isLoading ? (
        <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-1.5" />
      ) : (
        leftIcon && <span className="flex items-center">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && <span className="flex items-center">{rightIcon}</span>}
    </button>
  );
};
