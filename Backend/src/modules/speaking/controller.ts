import { NextFunction, Request, Response } from 'express';
import { getAuthenticatedUserId } from '@/middlewares/auth.middleware';
import { catchAsync } from '@/utils/async';
import { sendSuccess } from '@/utils/response';
import { speakingService } from './service';

export class SpeakingController {
  getTopics = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    return sendSuccess(
      res,
      'Speaking topics retrieved',
      await speakingService.getTopics({ search })
    );
  });

  getAttempts = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    return sendSuccess(
      res,
      'Speaking attempts retrieved',
      await speakingService.getAttempts(getAuthenticatedUserId(req))
    );
  });

  evaluate = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const body = req.body as {
      topicId?: string;
      part?: string;
      durationSeconds?: string | number;
      transcript?: string;
    };
    const audioUrl = req.file ? `/uploads/audio/${req.file.filename}` : undefined;
    const result = await speakingService.submitRecording(getAuthenticatedUserId(req), {
      topicId: String(body.topicId || ''),
      part: String(body.part || '1'),
      durationSeconds: Number(body.durationSeconds || 0),
      audioUrl,
      transcript: body.transcript,
    });
    return sendSuccess(res, result.message, result.data, undefined, 201);
  });

  examinerTurn = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await speakingService.examinerTurn(
      req.body as Parameters<typeof speakingService.examinerTurn>[0]
    );
    return sendSuccess(res, 'AI Examiner response generated', data);
  });
}

export const speakingController = new SpeakingController();
