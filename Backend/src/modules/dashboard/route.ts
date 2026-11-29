import { Router } from 'express';
import { authenticate } from '@/middlewares/auth.middleware';
import { dashboardController } from './controller';

const router = Router();
router.use(authenticate);

router.get('/overview', dashboardController.getOverview);
router.get('/user', dashboardController.getOverview);
router.get('/statistics', dashboardController.getOverview);

export default router;
