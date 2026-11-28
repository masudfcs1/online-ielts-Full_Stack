import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ASSET_BASE_URL } from '@/constants/app';
import type { UserRole } from '@/types/auth.types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function resolveAssetUrl(pathOrUrl: string | null | undefined): string | undefined {
  if (!pathOrUrl) return undefined;
  if (/^https?:\/\//i.test(pathOrUrl) || pathOrUrl.startsWith('blob:') || pathOrUrl.startsWith('data:')) {
    return pathOrUrl;
  }
  const cleanBase = ASSET_BASE_URL.replace(/\/+$/, '');
  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${cleanBase}${cleanPath}`;
}

export function getHomeRouteForRole(role?: UserRole | null): string {
  switch (role) {
    case 'SUPER_ADMIN':
      return '/superadmin';
    case 'ADMIN':
    case 'MANAGER':
      return '/admin';
    default:
      return '/app';
  }
}

export function formatDurationClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function roundToIeltsBand(score: number): number {
  const clamped = Math.max(0, Math.min(9, score));
  return Math.round(clamped * 2) / 2;
}

export function convertRawScoreToBand(raw: number, total = 40): number {
  if (total <= 0) return 0;
  const normalized = (raw / total) * 40;
  if (normalized >= 39) return 9.0;
  if (normalized >= 37) return 8.5;
  if (normalized >= 35) return 8.0;
  if (normalized >= 33) return 7.5;
  if (normalized >= 30) return 7.0;
  if (normalized >= 27) return 6.5;
  if (normalized >= 23) return 6.0;
  if (normalized >= 19) return 5.5;
  if (normalized >= 15) return 5.0;
  if (normalized >= 12) return 4.5;
  if (normalized >= 8) return 4.0;
  if (normalized >= 5) return 3.5;
  if (normalized >= 2) return 3.0;
  return normalized > 0 ? 2.5 : 0;
}

export function formatBand(band: number | undefined | null): string {
  if (band === undefined || band === null || Number.isNaN(band)) return '—';
  return band.toFixed(1);
}

export function countWordsFromText(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}
