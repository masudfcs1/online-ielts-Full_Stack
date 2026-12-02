import { useId, type SVGProps } from 'react';
import { cn } from '@/utils/format';

interface BrandLogoProps {
  className?: string;
  showSubtext?: boolean;
  dark?: boolean;
}

/**
 * ScholarBand IELTS Crest:
 * Combines an open exam book base (Reading & Writing),
 * a precision academic fountain nib emerging cleanly from the spine (Writing & Grammar),
 * acoustic wave arcs (Listening & Speaking), and a Band 9 summit spark.
 */
export function BrandMark({ className, ...props }: SVGProps<SVGSVGElement>) {
  const uid = useId().replace(/:/g, '');
  const bgGrad = `sb-crest-bg-${uid}`;
  const accentGrad = `sb-crest-accent-${uid}`;
  const sheenGrad = `sb-crest-sheen-${uid}`;

  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className} {...props}>
      <defs>
        <linearGradient id={bgGrad} x1="4" y1="2" x2="44" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#091B49" />
          <stop offset="52%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id={accentGrad} x1="20" y1="26" x2="39" y2="9" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14B8A6" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
        <linearGradient id={sheenGrad} x1="6" y1="4" x2="42" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="white" stopOpacity="0.28" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Deep Royal Institutional Crest */}
      <rect width="48" height="48" rx="13" fill={`url(#${bgGrad})`} />
      <rect
        x="1"
        y="1"
        width="46"
        height="46"
        rx="12"
        stroke={`url(#${sheenGrad})`}
        strokeWidth="1.25"
      />

      {/* Acoustic Wave Arcs (Listening & Speaking Mastery) */}
      <path
        d="M31.5 14.5C33.8 16.7 35.1 19.6 35.1 22.8"
        stroke={`url(#${accentGrad})`}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M35.2 11.2C38.4 14.3 40.2 18.4 40.2 22.9"
        stroke="#5EEAD4"
        strokeOpacity="0.6"
        strokeWidth="1.9"
        strokeLinecap="round"
      />

      {/* Academic Fountain Pen Nib (Writing & Lexical Precision) */}
      <path
        d="M23.5 9.5L30.2 21.2L26.9 27.2H20.1L16.8 21.2L23.5 9.5Z"
        fill="white"
      />
      <path
        d="M23.5 9.5V19.6"
        stroke="#1E3A8A"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="23.5" cy="21" r="1.95" fill={`url(#${accentGrad})`} />

      {/* Open Academic Passage Book Pages (Reading Foundation) */}
      <path
        d="M10 31.8C14.2 29.9 19.2 30.2 23.5 33.4C27.8 30.2 32.8 29.9 37 31.8V35.2C32.8 33.4 28 33.8 23.5 36.8C19 33.8 14.2 33.4 10 35.2V31.8Z"
        fill="white"
        fillOpacity="0.94"
      />
      <path
        d="M11.8 28.4C15.5 27.1 19.5 27.6 23.5 30.3C27.5 27.6 31.5 27.1 35.2 28.4"
        stroke="#93C5FD"
        strokeOpacity="0.7"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Band 9 Precision Spark */}
      <path
        d="M37.5 7L38.3 9.2L40.5 10L38.3 10.8L37.5 13L36.7 10.8L34.5 10L36.7 9.2L37.5 7Z"
        fill="#5EEAD4"
      />
    </svg>
  );
}

export function BrandLogo({ className, showSubtext = false, dark = false }: BrandLogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <BrandMark className="h-9 w-9 shrink-0 shadow-sm" />
      <div className="leading-tight min-w-0">
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              'font-extrabold tracking-tight whitespace-nowrap',
              showSubtext ? 'text-[17px]' : 'text-[15.5px]',
              dark ? 'text-white' : 'text-slate-900'
            )}
          >
            Scholar
            <span
              className={cn(
                'bg-clip-text text-transparent',
                dark
                  ? 'bg-gradient-to-r from-sky-400 to-teal-300'
                  : 'bg-gradient-to-r from-brand-700 to-teal-600'
              )}
            >
              Band
            </span>
          </span>
          <span
            className={cn(
              'rounded px-1.5 py-0.5 text-[9px] font-bold tracking-widest uppercase border',
              dark
                ? 'border-teal-400/30 bg-teal-400/10 text-teal-300'
                : 'border-brand-200 bg-brand-50 text-brand-700'
            )}
          >
            IELTS
          </span>
        </div>
        {showSubtext && (
          <span
            className={cn(
              'block text-[10px] font-semibold tracking-wider uppercase mt-0.5',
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
