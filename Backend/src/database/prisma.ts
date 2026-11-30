import { PrismaClient } from '@prisma/client';
import { env } from '@/config/env';
import { logger } from '@/logger';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const buildDatasourceUrl = (rawUrl: string): string => {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname.includes('-pooler')) {
      if (!parsed.searchParams.has('pgbouncer')) {
        parsed.searchParams.set('pgbouncer', 'true');
      }
      if (!parsed.searchParams.has('connection_limit')) {
        parsed.searchParams.set('connection_limit', '5');
      }
      if (!parsed.searchParams.has('pool_timeout')) {
        parsed.searchParams.set('pool_timeout', '20');
      }
      if (!parsed.searchParams.has('connect_timeout')) {
        parsed.searchParams.set('connect_timeout', '15');
      }
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
};

const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: { url: buildDatasourceUrl(env.DATABASE_URL) },
    },
    log:
      env.NODE_ENV === 'development'
        ? [
            { emit: 'event', level: 'query' },
            { emit: 'stdout', level: 'warn' },
            { emit: 'stdout', level: 'error' },
          ]
        : [{ emit: 'stdout', level: 'error' }],
  });

// Log slow queries in development (>150ms threshold)
if (env.NODE_ENV === 'development') {
  (
    prisma as PrismaClient & {
      $on: (
        event: string,
        callback: (e: { duration: number; query: string; params: string }) => void
      ) => void;
    }
  ).$on('query' as string, (e: { duration: number; query: string; params: string }) => {
    if (e.duration > 150) {
      logger.warn({ durationMs: e.duration, query: e.query }, 'Slow database query');
    }
  });
}

// Prevent multiple instances in development (hot-reload protection)
if (env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
export { prisma };
