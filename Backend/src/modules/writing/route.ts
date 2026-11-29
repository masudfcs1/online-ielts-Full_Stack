import { Router } from 'express';
import { authenticate } from '@/middlewares/auth.middleware';
import { validate } from '@/middlewares/validation.middleware';
import { writingController } from './controller';
import {
  EvaluateWritingSchema,
  GetWritingPromptsQuerySchema,
  RewriteEssaySchema,
  SaveWritingDraftSchema,
} from './validation';

const router = Router();

router.get('/prompts', validate(GetWritingPromptsQuerySchema), writingController.getPrompts);
router.get('/tasks', validate(GetWritingPromptsQuerySchema), writingController.getPrompts);

router.use(authenticate);
router.get('/submissions', writingController.getSubmissions);
router.post('/drafts', validate(SaveWritingDraftSchema), writingController.saveDraft);
router.post('/evaluate', validate(EvaluateWritingSchema), writingController.evaluate);
router.post('/submissions', validate(EvaluateWritingSchema), writingController.evaluate);
router.post('/rewrite', validate(RewriteEssaySchema), writingController.rewrite);

export default router;
