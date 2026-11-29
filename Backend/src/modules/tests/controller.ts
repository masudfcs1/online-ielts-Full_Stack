import { NextFunction, Request, Response } from 'express';
import { catchAsync } from '@/utils/async';
import { sendSuccess } from '@/utils/response';
import { testsService } from './service';
import { GetTestsQuery } from './validation';

export class TestsController {
  getAll = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const result = await testsService.findAll(
      req.query as unknown as GetTestsQuery,
      req.user ? { id: req.user.id, role: req.user.role } : undefined
    );
    return sendSuccess(res, 'Tests retrieved successfully', result.data, result.meta);
  });

  getById = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await testsService.findById(
      req.params.id,
      req.user ? { id: req.user.id, role: req.user.role } : undefined
    );
    return sendSuccess(res, 'Test retrieved successfully', data);
  });

  getPreview = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await testsService.findById(
      req.params.id,
      req.user ? { id: req.user.id, role: req.user.role } : undefined,
      true
    );
    return sendSuccess(res, 'Test student preview retrieved', data);
  });

  getCategories = catchAsync(async (_req: Request, res: Response, _next: NextFunction) => {
    return sendSuccess(
      res,
      'Categories retrieved successfully',
      await testsService.getCategories()
    );
  });

  getQuestionTypes = catchAsync(async (_req: Request, res: Response, _next: NextFunction) => {
    return sendSuccess(
      res,
      'Question types retrieved successfully',
      await testsService.getQuestionTypesSummary()
    );
  });
}

export const testsController = new TestsController();
