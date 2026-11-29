import { NextFunction, Request, Response } from 'express';
import { getAuthenticatedUserId } from '@/middlewares/auth.middleware';
import { catchAsync } from '@/utils/async';
import { sendSuccess } from '@/utils/response';
import { dashboardService } from './service';

export class DashboardController {
  getOverview = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const range = typeof req.query.range === 'string' ? req.query.range : undefined;
    const data = await dashboardService.getUserOverview(getAuthenticatedUserId(req), range);
    return sendSuccess(res, 'User dashboard overview retrieved', data);
  });

  getLeaderboard = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const scope = req.query.scope === 'global' ? 'global' : 'weekly';
    const data = await dashboardService.getLeaderboard(getAuthenticatedUserId(req), scope);
    return sendSuccess(res, 'Leaderboard retrieved', data);
  });

  getAchievements = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await dashboardService.getAchievements(getAuthenticatedUserId(req));
    return sendSuccess(res, 'Achievements retrieved', data);
  });
}

export const dashboardController = new DashboardController();
