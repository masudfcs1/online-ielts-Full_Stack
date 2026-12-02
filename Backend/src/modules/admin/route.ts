import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, authorize } from '@/middlewares/auth.middleware';
import { handleMulterError, uploadAnyMedia } from '@/middlewares/upload.middleware';
import { validate } from '@/middlewares/validation.middleware';
import { adminController } from './controller';
import {
  PublishStatusSchema,
  SaveCategorySchema,
  SaveQuestionGroupParamsSchema,
  SaveTestSchema,
} from './validation';

const router = Router();

router.use(authenticate, authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER));

router.get('/analytics/overview', adminController.getAnalyticsOverview);
router.get('/reports', adminController.getAnalyticsOverview);
router.get('/ai-evaluations', adminController.getAiEvaluations);

router.post(
  '/tests',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  validate(SaveTestSchema),
  adminController.createTest
);
router.patch('/tests/:id', authorize(Role.SUPER_ADMIN, Role.ADMIN), adminController.updateTest);
router.patch(
  '/tests/:id/status',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  validate(PublishStatusSchema),
  adminController.publishTest
);
router.delete('/tests/:id', authorize(Role.SUPER_ADMIN, Role.ADMIN), adminController.deleteTest);
router.post(
  '/tests/:testId/sections/:sectionId/question-groups',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  validate(SaveQuestionGroupParamsSchema),
  adminController.addQuestionGroup
);

router.post(
  '/media/upload',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  uploadAnyMedia.single('file'),
  handleMulterError,
  adminController.uploadMedia
);

router.post(
  '/categories',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  validate(SaveCategorySchema),
  adminController.createCategory
);
router.patch(
  '/categories/:id',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  adminController.updateCategory
);
router.delete(
  '/categories/:id',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  adminController.deleteCategory
);

router.post(
  '/writing/prompts',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  adminController.createWritingPrompt
);
router.post(
  '/writing/prompts/:promptId/model-answers',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  adminController.saveModelAnswer
);
router.post(
  '/speaking/topics',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  adminController.createSpeakingTopic
);

router.post(
  '/library/lessons',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  adminController.saveLibraryLesson
);
router.patch(
  '/library/lessons/:id',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  adminController.saveLibraryLesson
);
router.post(
  '/grammar/lessons',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  adminController.saveGrammarLesson
);
router.patch(
  '/grammar/lessons/:id',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  adminController.saveGrammarLesson
);
router.post(
  '/vocabulary',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  adminController.saveVocabularyWord
);
router.patch(
  '/vocabulary/:id',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  adminController.saveVocabularyWord
);

router.post(
  '/announcements',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  adminController.createAnnouncement
);
router.get('/support/tickets', adminController.getSupportTickets);
router.patch('/support/tickets/:id', adminController.updateSupportTicket);

export default router;
