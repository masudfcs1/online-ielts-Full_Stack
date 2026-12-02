import { PublishStatus } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { getAuthenticatedUser } from '@/middlewares/auth.middleware';
import { catchAsync } from '@/utils/async';
import { sendSuccess } from '@/utils/response';
import { adminService } from './service';

export class AdminController {
  private actor(req: Request) {
    const user = getAuthenticatedUser(req);
    return { id: user.id, email: user.email, role: user.role };
  }

  getAnalyticsOverview = catchAsync(async (_req: Request, res: Response, _next: NextFunction) => {
    return sendSuccess(
      res,
      'Admin analytics overview retrieved',
      await adminService.getAnalyticsOverview()
    );
  });

  createTest = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await adminService.createTest(
      req.body as Parameters<typeof adminService.createTest>[0],
      this.actor(req)
    );
    return sendSuccess(res, 'Test created successfully', data, undefined, 201);
  });

  updateTest = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await adminService.updateTest(
      req.params.id,
      req.body as Parameters<typeof adminService.updateTest>[1],
      this.actor(req)
    );
    return sendSuccess(res, 'Test updated successfully', data);
  });

  publishTest = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const body = req.body as { status: PublishStatus };
    const data = await adminService.publishTest(req.params.id, body.status, this.actor(req));
    return sendSuccess(res, 'Test status updated', data);
  });

  deleteTest = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    await adminService.deleteTest(req.params.id, this.actor(req));
    return sendSuccess(res, 'Test deleted successfully');
  });

  addQuestionGroup = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await adminService.addQuestionGroup(
      req.params.testId,
      req.params.sectionId,
      req.body as Parameters<typeof adminService.addQuestionGroup>[2],
      this.actor(req)
    );
    return sendSuccess(res, 'Question group added', data, undefined, 201);
  });

  uploadMedia = (req: Request, res: Response, _next: NextFunction): Response => {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    const folder = (req as Request & { uploadedFolder?: string }).uploadedFolder || 'document';
    return sendSuccess(res, 'Media asset uploaded successfully', {
      url: `/uploads/${folder}/${req.file.filename}`,
      filename: req.file.filename,
      mimeType: req.file.mimetype,
    });
  };

  createCategory = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await adminService.createCategory(
      req.body as Parameters<typeof adminService.createCategory>[0]
    );
    return sendSuccess(res, 'Category created', data, undefined, 201);
  });

  updateCategory = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await adminService.updateCategory(
      req.params.id,
      req.body as Record<string, unknown>
    );
    return sendSuccess(res, 'Category updated', data);
  });

  deleteCategory = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    await adminService.deleteCategory(req.params.id);
    return sendSuccess(res, 'Category deleted');
  });

  createWritingPrompt = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await adminService.createWritingPrompt(
      req.body as Parameters<typeof adminService.createWritingPrompt>[0]
    );
    return sendSuccess(res, 'Writing prompt created', data, undefined, 201);
  });

  saveModelAnswer = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await adminService.saveModelAnswer(
      req.params.promptId,
      req.body as Parameters<typeof adminService.saveModelAnswer>[1]
    );
    return sendSuccess(res, 'Model answer saved', data, undefined, 201);
  });

  createSpeakingTopic = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await adminService.createSpeakingTopic(
      req.body as Parameters<typeof adminService.createSpeakingTopic>[0]
    );
    return sendSuccess(res, 'Speaking topic created', data, undefined, 201);
  });

  saveLibraryLesson = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const body = req.body as Parameters<typeof adminService.saveLibraryLesson>[0];
    const data = await adminService.saveLibraryLesson({ ...body, id: req.params.id ?? body.id });
    return sendSuccess(res, 'Library lesson saved', data);
  });

  saveGrammarLesson = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const body = req.body as Parameters<typeof adminService.saveGrammarLesson>[0];
    const data = await adminService.saveGrammarLesson({ ...body, id: req.params.id ?? body.id });
    return sendSuccess(res, 'Grammar lesson saved', data);
  });

  saveVocabularyWord = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const body = req.body as Parameters<typeof adminService.saveVocabularyWord>[0];
    const data = await adminService.saveVocabularyWord({ ...body, id: req.params.id ?? body.id });
    return sendSuccess(res, 'Vocabulary entry saved', data);
  });

  createAnnouncement = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const data = await adminService.createAnnouncement(
      req.body as Parameters<typeof adminService.createAnnouncement>[0]
    );
    return sendSuccess(res, 'Announcement published', data, undefined, 201);
  });

  getSupportTickets = catchAsync(async (_req: Request, res: Response, _next: NextFunction) => {
    return sendSuccess(res, 'Support tickets retrieved', await adminService.getSupportTickets());
  });

  updateSupportTicket = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const body = req.body as { status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED' };
    const data = await adminService.updateSupportTicket(req.params.id, body.status);
    return sendSuccess(res, 'Ticket updated', data);
  });

  getAiEvaluations = catchAsync(async (_req: Request, res: Response, _next: NextFunction) => {
    return sendSuccess(res, 'AI evaluations retrieved', await adminService.getAiEvaluations());
  });
}

export const adminController = new AdminController();
