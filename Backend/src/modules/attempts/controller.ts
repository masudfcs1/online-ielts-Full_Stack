import { NextFunction, Request, Response } from 'express';
import { getAuthenticatedUserId } from '@/middlewares/auth.middleware';
import { catchAsync } from '@/utils/async';
import { sendSuccess } from '@/utils/response';
import { attemptsService } from './service';

export class AttemptsController {
  start = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const body = req.body as {
      testId?: string;
      mode?: 'PRACTICE' | 'EXAM' | 'DRILL' | 'DEMO';
      track?: 'ACADEMIC' | 'GENERAL_TRAINING' | 'BOTH';
    };
    const testId = body.testId || req.params.id;
    const data = await attemptsService.startAttempt(getAuthenticatedUserId(req), {
      testId,
      mode: body.mode || 'PRACTICE',
      track: body.track,
    });
    return sendSuccess(res, 'Test attempt started', data, undefined, 201);
  });

  saveProgress = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await attemptsService.saveProgress(
      getAuthenticatedUserId(req),
      req.params.attemptId,
      req.body as Parameters<typeof attemptsService.saveProgress>[2]
    );
    return sendSuccess(res, 'Progress autosaved', data);
  });

  submit = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await attemptsService.submitAttempt(
      getAuthenticatedUserId(req),
      req.params.attemptId,
      req.body as Parameters<typeof attemptsService.submitAttempt>[2]
    );
    return sendSuccess(res, 'Test submitted and evaluated', data);
  });

  getMyResults = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const skill = typeof req.query.skill === 'string' ? req.query.skill : undefined;
    const data = await attemptsService.getMyResults(getAuthenticatedUserId(req), skill);
    return sendSuccess(res, 'Results retrieved successfully', data);
  });

  getResultDetail = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await attemptsService.getResultByAttemptId(
      getAuthenticatedUserId(req),
      req.params.attemptId
    );
    return sendSuccess(res, 'Result retrieved successfully', data);
  });
}

export const attemptsController = new AttemptsController();
