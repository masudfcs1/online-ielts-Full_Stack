import { PrismaClient } from '@prisma/client';
import { env } from '@/config/env';
import { logger } from '@/logger';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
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
