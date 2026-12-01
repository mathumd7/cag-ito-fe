import React from 'react';
import changiMarkSvg from '../../assessts/changi-mark.svg';

interface ChangiLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  subtext?: string;
  variant?: 'light' | 'dark';
}

export const ChangiEmblem: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => {
  return (
    <img
      src={changiMarkSvg}
      alt="Changi Logo"
      className={`${className} object-contain shrink-0`}
      loading="eager"
    />
  );
};

export const ChangiLogo: React.FC<ChangiLogoProps> = ({
  className = '',
  size = 'md',
  showText = true,
  subtext = 'IT Portfolio',
  variant = 'light',
}) => {
  const emblemSizes = {
    sm: 'w-5 h-5',
    md: 'w-6.5 h-6.5',
    lg: 'w-8 h-8',
    xl: 'w-10 h-10',
  };

  const titleSizes = {
    sm: 'text-[11px] tracking-wider',
    md: 'text-xs tracking-wide',
    lg: 'text-sm tracking-wider',
    xl: 'text-base tracking-widest',
  };

  const isLight = variant === 'light';

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <div className="shrink-0 flex items-center justify-center filter drop-shadow-md">
        <ChangiEmblem className={emblemSizes[size]} />
      </div>

      {showText && (
        <div className="flex flex-col min-w-0 leading-tight">
          <div className="flex items-center gap-1.5">
            <span
              className={`font-black uppercase ${titleSizes[size]} ${
                isLight ? 'text-white' : 'text-slate-900'
              }`}
            >
              IT Portfolio
            </span>
          </div>
          {subtext && (
            <span
              className={`text-[10px] font-medium truncate ${
                isLight ? 'text-purple-300' : 'text-purple-700'
              }`}
            >
              {subtext}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
