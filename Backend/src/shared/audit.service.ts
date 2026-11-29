import { prisma } from '@/database';
import { logger } from '@/logger';

export const recordAuditLog = async (entry: {
  actorId?: number;
  actorEmail: string;
  actorRole: string;
  action: string;
  resource: string;
  resourceId?: string;
  status?: 'SUCCESS' | 'FAILED';
  ipAddress?: string;
  details?: string;
}): Promise<void> => {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: entry.actorId,
        actorEmail: entry.actorEmail,
        actorRole: entry.actorRole,
        action: entry.action,
        resource: entry.resource,
        resourceId: entry.resourceId,
        status: entry.status ?? 'SUCCESS',
        ipAddress: entry.ipAddress,
        details: entry.details,
      },
    });
  } catch (error) {
    logger.warn({ error, action: entry.action }, 'Failed to write audit log');
  }
};
