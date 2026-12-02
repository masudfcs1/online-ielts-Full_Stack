import { useId, type SVGProps } from 'react';
import { cn } from '@/utils/format';

interface BrandLogoProps {
  className?: string;
  showSubtext?: boolean;
  dark?: boolean;
}

/**
 * Four ascending IELTS skill pillars (Listening, Reading, Writing, Speaking -> Band 9)
 * balanced over an open Academic book spine curve.
 */
export function BrandMark({ className, ...props }: SVGProps<SVGSVGElement>) {
  const uid = useId().replace(/:/g, '');
  const bgGrad = `sb-bg-${uid}`;
  const accentGrad = `sb-accent-${uid}`;

  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} {...props}>
      <defs>
        <linearGradient id={bgGrad} x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F296D" />
          <stop offset="55%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id={accentGrad} x1="25" y1="28" x2="30" y2="8" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14B8A6" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
      </defs>

      <rect width="40" height="40" rx="11" fill={`url(#${bgGrad})`} />
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="10"
        stroke="white"
        strokeOpacity="0.16"
        strokeWidth="1"
      />

      {/* 4 IELTS Skill Bars Ascending Toward Band 9 */}
      <rect x="9.5" y="21" width="3.5" height="7" rx="1.75" fill="white" fillOpacity="0.82" />
      <rect x="15" y="17" width="3.5" height="11" rx="1.75" fill="white" fillOpacity="0.9" />
      <rect x="20.5" y="13" width="3.5" height="15" rx="1.75" fill="white" />
      <rect x="26" y="9" width="3.5" height="19" rx="1.75" fill={`url(#${accentGrad})`} />

      {/* Open Academic Book Horizon Curve */}
      <path
        d="M8.5 30.25C12.5 28.9 16.5 29.1 20 30.75C23.5 29.1 27.5 28.9 31.5 30.25"
        stroke="white"
        strokeOpacity="0.92"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Band 9 Precision Node */}
      <circle cx="27.75" cy="6.25" r="1.75" fill="#5EEAD4" />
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
          Scholar<span className="text-brand-600 dark:text-brand-400">Band</span>
        </span>
        {showSubtext && (
          <span
            className={cn(
              'block text-[10.5px] font-semibold tracking-wider uppercase',
              dark ? 'text-slate-400' : 'text-slate-500'
            )}
          >
            4-Skill IELTS Studio
          </span>
        )}
      </div>
    </div>
  );
}
