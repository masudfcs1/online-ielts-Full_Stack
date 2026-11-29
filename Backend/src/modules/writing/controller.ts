import { NextFunction, Request, Response } from 'express';
import { getAuthenticatedUserId } from '@/middlewares/auth.middleware';
import { catchAsync } from '@/utils/async';
import { sendSuccess } from '@/utils/response';
import { writingService } from './service';

export class WritingController {
  getPrompts = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await writingService.getPrompts(
      req.query as Parameters<typeof writingService.getPrompts>[0]
    );
    return sendSuccess(res, 'Writing prompts retrieved', data);
  });

  getSubmissions = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await writingService.getSubmissions(getAuthenticatedUserId(req));
    return sendSuccess(res, 'Writing submissions retrieved', data);
  });

  saveDraft = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await writingService.saveDraft(
      getAuthenticatedUserId(req),
      req.body as Parameters<typeof writingService.saveDraft>[1]
    );
    return sendSuccess(res, 'Draft saved successfully', data);
  });

  evaluate = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const result = await writingService.submitAndEvaluate(
      getAuthenticatedUserId(req),
      req.body as Parameters<typeof writingService.submitAndEvaluate>[1]
    );
    return sendSuccess(res, result.message, result.data, undefined, 201);
  });

  rewrite = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await writingService.rewriteEssay(
      req.body as Parameters<typeof writingService.rewriteEssay>[0]
    );
    return sendSuccess(res, 'Essay rewritten successfully', data);
  });
}

export const writingController = new WritingController();
