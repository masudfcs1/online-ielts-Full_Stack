import { Router } from 'express';
import { optionalAuth } from '@/middlewares/auth.middleware';
import { validate } from '@/middlewares/validation.middleware';
import { testsController } from './controller';
import { GetTestsQuerySchema, TestIdParamsSchema } from './validation';

const router = Router();

router.use(optionalAuth);

router.get('/', validate(GetTestsQuerySchema), testsController.getAll);
router.get('/:id/preview', validate(TestIdParamsSchema), testsController.getPreview);
router.get('/:id', validate(TestIdParamsSchema), testsController.getById);

export default router;
