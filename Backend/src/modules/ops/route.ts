import { Router } from 'express';
import { authenticate } from '@/middlewares/auth.middleware';
import { validate } from '@/middlewares/validation.middleware';
import { opsController } from './controller';
import { CheckoutSubscriptionSchema } from './validation';

const router = Router();

router.get('/subscriptions/plans', opsController.getPlans);
router.get('/announcements', opsController.getAnnouncements);

router.use(authenticate);
router.get('/subscriptions/me', opsController.getMySubscription);
router.get('/subscriptions/payments', opsController.getPayments);
router.post(
  '/subscriptions/checkout',
  validate(CheckoutSubscriptionSchema),
  opsController.checkout
);
router.get('/notifications', opsController.getNotifications);
router.patch('/notifications/:id/read', opsController.markRead);

export default router;
