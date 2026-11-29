import { Router } from 'express';
import { authenticate } from '@/middlewares/auth.middleware';
import { handleMulterError, uploadAudio } from '@/middlewares/upload.middleware';
import { validate } from '@/middlewares/validation.middleware';
import { speakingController } from './controller';
import { ExaminerTurnSchema, GetSpeakingTopicsQuerySchema } from './validation';

const router = Router();

router.get('/topics', validate(GetSpeakingTopicsQuerySchema), speakingController.getTopics);

router.use(authenticate);
router.get('/attempts', speakingController.getAttempts);
router.post(
  '/evaluate',
  uploadAudio.single('audio'),
  handleMulterError,
  speakingController.evaluate
);
router.post('/ai-examiner/turn', validate(ExaminerTurnSchema), speakingController.examinerTurn);

export default router;
