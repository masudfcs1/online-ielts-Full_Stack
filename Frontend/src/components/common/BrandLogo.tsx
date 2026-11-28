import type { SVGProps } from 'react';
import { cn } from '@/utils/format';

interface BrandLogoProps {
  className?: string;
  showSubtext?: boolean;
  dark?: boolean;
}

export function BrandMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <rect width="36" height="36" rx="9" fill="#1E3A8A" />
      <path
        d="M10 10.5H15.5V23.5H25.5V27.5H10V10.5Z"
        fill="#FFFFFF"
      />
      <circle cx="23.5" cy="13.5" r="4" fill="#14B8A6" />
    </svg>
  );
}

export function BrandLogo({ className, showSubtext = false, dark = false }: BrandLogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      <BrandMark className="h-9 w-9 shrink-0 shadow-sm" />
      <div className="leading-tight">
        <span
          className={cn(
            'block text-lg font-extrabold tracking-tight',
            dark ? 'text-white' : 'text-slate-900'
          )}
        >
          Lexis<span className="text-brand-600 dark:text-brand-400">Band</span>
        </span>
        {showSubtext && (
          <span
            className={cn(
              'block text-[11px] font-medium tracking-wide uppercase',
              dark ? 'text-slate-400' : 'text-slate-500'
            )}
          >
            IELTS Enterprise Suite
          </span>
        )}
      </div>
    </div>
  );
}
