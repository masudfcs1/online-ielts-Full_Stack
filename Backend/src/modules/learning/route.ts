import { Router } from 'express';
import { authenticate, optionalAuth } from '@/middlewares/auth.middleware';
import { validate } from '@/middlewares/validation.middleware';
import { learningController } from './controller';
import {
  AiTutorChatSchema,
  BookmarkVocabularySchema,
  GenerateQuestionSetSchema,
  GenerateStudyPlanSchema,
  ToggleStudyTaskSchema,
  TypingSessionSchema,
} from './validation';

const router = Router();

// Public/optional-auth curriculum endpoints
router.get('/library/lessons', optionalAuth, learningController.getLibrary);
router.get('/grammar/lessons', optionalAuth, learningController.getGrammar);
router.get('/vocabulary', optionalAuth, learningController.getVocabulary);

// Authenticated personal learning endpoints
router.use(authenticate);
router.get('/study-plan', learningController.getStudyPlan);
router.post(
  '/study-plan/generate',
  validate(GenerateStudyPlanSchema),
  learningController.generateStudyPlan
);
router.patch(
  '/study-plan/tasks/:taskId',
  validate(ToggleStudyTaskSchema),
  learningController.toggleStudyTask
);
router.post('/library/lessons/:lessonId/complete', learningController.completeLesson);
router.patch(
  '/vocabulary/:id/bookmark',
  validate(BookmarkVocabularySchema),
  learningController.bookmarkVocabulary
);
router.get('/ai-tutor/messages', learningController.getAiTutorHistory);
router.post('/ai-tutor/chat', validate(AiTutorChatSchema), learningController.chatAiTutor);
router.post(
  '/ai/question-sets/generate',
  validate(GenerateQuestionSetSchema),
  learningController.generateQuestionSet
);
router.get('/typing/sessions', learningController.getTypingSessions);
router.post(
  '/typing/sessions',
  validate(TypingSessionSchema),
  learningController.saveTypingSession
);

export default router;
