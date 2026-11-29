import { Router } from 'express';
import { authenticate } from '@/middlewares/auth.middleware';
import { validate } from '@/middlewares/validation.middleware';
import { attemptsController } from './controller';
import {
  ResultParamsSchema,
  SaveProgressSchema,
  StartAttemptSchema,
  SubmitAttemptSchema,
} from './validation';

const router = Router();

router.use(authenticate);

router.post('/', validate(StartAttemptSchema), attemptsController.start);
router.patch('/:attemptId/progress', validate(SaveProgressSchema), attemptsController.saveProgress);
router.post('/:attemptId/submit', validate(SubmitAttemptSchema), attemptsController.submit);
router.get('/:attemptId/results', validate(ResultParamsSchema), attemptsController.getResultDetail);

export default router;
