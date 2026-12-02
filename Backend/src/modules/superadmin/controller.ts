import { Role } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { getAuthenticatedUser } from '@/middlewares/auth.middleware';
import { catchAsync } from '@/utils/async';
import { sendSuccess } from '@/utils/response';
import { superadminService } from './service';

export class SuperadminController {
  getAnalytics = catchAsync(async (_req: Request, res: Response, _next: NextFunction) => {
    return sendSuccess(
      res,
      'Superadmin analytics retrieved',
      await superadminService.getAnalytics()
    );
  });

  getPermissions = catchAsync(async (_req: Request, res: Response, _next: NextFunction) => {
    return sendSuccess(res, 'Role permissions retrieved', await superadminService.getPermissions());
  });

  updatePermissions = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const actor = getAuthenticatedUser(req);
    const body = req.body as { permissions: string[] };
    const data = await superadminService.updatePermissions(
      req.params.role as Role,
      body.permissions,
      { id: actor.id, email: actor.email, role: actor.role }
    );
    return sendSuccess(res, 'Role permissions updated', data);
  });

  savePlan = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const actor = getAuthenticatedUser(req);
    const body = req.body as Parameters<typeof superadminService.savePlan>[0];
    const data = await superadminService.savePlan(
      { ...body, id: req.params.id ?? body.id },
      { id: actor.id, email: actor.email, role: actor.role }
    );
    return sendSuccess(res, 'Subscription plan saved', data);
  });

  getAuditLogs = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : 50;
    return sendSuccess(res, 'Audit logs retrieved', await superadminService.getAuditLogs(limit));
  });

  getPayments = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : 100;
    return sendSuccess(
      res,
      'Payment transactions retrieved',
      await superadminService.getPayments(limit)
    );
  });

  getSetting = (key: string) =>
    catchAsync(async (_req: Request, res: Response, _next: NextFunction) => {
      return sendSuccess(res, `${key} settings retrieved`, await superadminService.getSetting(key));
    });

  updateSetting = (key: string) =>
    catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
      const actor = getAuthenticatedUser(req);
      const data = await superadminService.updateSetting(key, req.body as Record<string, unknown>, {
        id: actor.id,
        email: actor.email,
        role: actor.role,
      });
      return sendSuccess(res, `${key} settings updated`, data);
    });
}

export const superadminController = new SuperadminController();
