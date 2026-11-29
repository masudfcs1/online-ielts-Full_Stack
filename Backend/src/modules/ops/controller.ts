import { NextFunction, Request, Response } from 'express';
import { getAuthenticatedUserId } from '@/middlewares/auth.middleware';
import { catchAsync } from '@/utils/async';
import { sendSuccess } from '@/utils/response';
import { opsService } from './service';

export class OpsController {
  getPlans = catchAsync(async (_req: Request, res: Response, _next: NextFunction) => {
    return sendSuccess(res, 'Subscription plans retrieved', await opsService.getPlans());
  });

  getMySubscription = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    return sendSuccess(
      res,
      'Current subscription retrieved',
      await opsService.getCurrentSubscription(getAuthenticatedUserId(req))
    );
  });

  getPayments = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    return sendSuccess(
      res,
      'Payment history retrieved',
      await opsService.getPaymentHistory(getAuthenticatedUserId(req))
    );
  });

  checkout = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await opsService.initiateCheckout(
      getAuthenticatedUserId(req),
      req.body as Parameters<typeof opsService.initiateCheckout>[1]
    );
    return sendSuccess(res, 'Subscription checkout processed', data, undefined, 201);
  });

  getNotifications = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    return sendSuccess(
      res,
      'Notifications retrieved',
      await opsService.getNotifications(getAuthenticatedUserId(req))
    );
  });

  markRead = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    await opsService.markNotificationRead(getAuthenticatedUserId(req), req.params.id);
    return sendSuccess(res, 'Notification marked as read');
  });

  getAnnouncements = catchAsync(async (_req: Request, res: Response, _next: NextFunction) => {
    return sendSuccess(res, 'Announcements retrieved', await opsService.getAnnouncements());
  });
}

export const opsController = new OpsController();
