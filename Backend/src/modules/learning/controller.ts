import { NextFunction, Request, Response } from 'express';
import { getAuthenticatedUserId } from '@/middlewares/auth.middleware';
import { catchAsync } from '@/utils/async';
import { sendSuccess } from '@/utils/response';
import { learningService } from './service';
import { aiProviderService } from '@/shared/ai-provider.service';

export class LearningController {
  getStudyPlan = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    return sendSuccess(
      res,
      'Study plan retrieved',
      await learningService.getStudyPlan(getAuthenticatedUserId(req))
    );
  });

  generateStudyPlan = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await learningService.generateStudyPlan(
      getAuthenticatedUserId(req),
      req.body as Parameters<typeof learningService.generateStudyPlan>[1]
    );
    return sendSuccess(res, 'Study plan generated', data, undefined, 201);
  });

  toggleStudyTask = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const body = req.body as { completed: boolean };
    const data = await learningService.toggleStudyTask(
      getAuthenticatedUserId(req),
      req.params.taskId,
      body.completed
    );
    return sendSuccess(res, 'Study task updated', data);
  });

  getLibrary = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await learningService.getLibraryLessons(req.user?.id, {
      module: typeof req.query.module === 'string' ? req.query.module : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
    });
    return sendSuccess(res, 'Learning library retrieved', data);
  });

  completeLesson = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    await learningService.completeLibraryLesson(getAuthenticatedUserId(req), req.params.lessonId);
    return sendSuccess(res, 'Lesson marked as completed');
  });

  getGrammar = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await learningService.getGrammarLessons(req.user?.id, {
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
    });
    return sendSuccess(res, 'Grammar lessons retrieved', data);
  });

  getVocabulary = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await learningService.getVocabulary(req.user?.id, {
      topic: typeof req.query.topic === 'string' ? req.query.topic : undefined,
      difficulty: typeof req.query.difficulty === 'string' ? req.query.difficulty : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      savedOnly: req.query.savedOnly === 'true',
    });
    return sendSuccess(res, 'Vocabulary retrieved', data);
  });

  bookmarkVocabulary = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await learningService.toggleBookmarkVocabulary(
      getAuthenticatedUserId(req),
      req.params.id,
      req.body as { isSaved?: boolean; isFavorite?: boolean }
    );
    return sendSuccess(res, 'Vocabulary preference updated', data);
  });

  getAiTutorHistory = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    return sendSuccess(
      res,
      'AI tutor messages retrieved',
      await learningService.getAiTutorMessages(getAuthenticatedUserId(req))
    );
  });

  chatAiTutor = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await learningService.chatAiTutor(
      getAuthenticatedUserId(req),
      req.body as Parameters<typeof learningService.chatAiTutor>[1]
    );
    return sendSuccess(res, 'AI tutor reply generated', data);
  });

  generateQuestionSet = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await aiProviderService.generateIeltsQuestionSet(
      req.body as Parameters<typeof aiProviderService.generateIeltsQuestionSet>[0]
    );
    return sendSuccess(res, 'AI IELTS question set generated', data, undefined, 201);
  });

  getTypingSessions = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    return sendSuccess(
      res,
      'Typing sessions retrieved',
      await learningService.getTypingSessions(getAuthenticatedUserId(req))
    );
  });

  saveTypingSession = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await learningService.saveTypingSession(
      getAuthenticatedUserId(req),
      req.body as Parameters<typeof learningService.saveTypingSession>[1]
    );
    return sendSuccess(res, 'Typing session saved', data, undefined, 201);
  });
}

export const learningController = new LearningController();
