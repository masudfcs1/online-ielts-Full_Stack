import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, authorize } from '@/middlewares/auth.middleware';
import { validate } from '@/middlewares/validation.middleware';
import { superadminController } from './controller';
import { SavePlanSchema, SettingsUpdateSchema, UpdateRolePermissionsSchema } from './validation';

const router = Router();

router.use(authenticate, authorize(Role.SUPER_ADMIN));

router.get('/analytics', superadminController.getAnalytics);
router.get('/permissions', superadminController.getPermissions);
router.put(
  '/permissions/:role',
  validate(UpdateRolePermissionsSchema),
  superadminController.updatePermissions
);
router.post('/plans', validate(SavePlanSchema), superadminController.savePlan);
router.patch('/plans/:id', validate(SavePlanSchema), superadminController.savePlan);
router.get('/audit-logs', superadminController.getAuditLogs);
router.get('/activity-history', superadminController.getAuditLogs);
router.get('/payments', superadminController.getPayments);

router.get('/settings/platform', superadminController.getSetting('platform'));
router.patch(
  '/settings/platform',
  validate(SettingsUpdateSchema),
  superadminController.updateSetting('platform')
);
router.get('/settings/ai', superadminController.getSetting('ai'));
router.patch(
  '/settings/ai',
  validate(SettingsUpdateSchema),
  superadminController.updateSetting('ai')
);
router.get('/settings/security', superadminController.getSetting('security'));
router.patch(
  '/settings/security',
  validate(SettingsUpdateSchema),
  superadminController.updateSetting('security')
);

export default router;
