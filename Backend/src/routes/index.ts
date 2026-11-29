import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, authorize } from '@/middlewares/auth.middleware';
import authRoutes from '@/modules/auth/route';
import userRoutes from '@/modules/user/route';
import roleRoutes from '@/modules/role/route';
import testsRoutes from '@/modules/tests/route';
import { testsController } from '@/modules/tests/controller';
import attemptsRoutes from '@/modules/attempts/route';
import { attemptsController } from '@/modules/attempts/controller';
import writingRoutes from '@/modules/writing/route';
import speakingRoutes from '@/modules/speaking/route';
import learningRoutes from '@/modules/learning/route';
import dashboardRoutes from '@/modules/dashboard/route';
import { dashboardController } from '@/modules/dashboard/controller';
import opsRoutes from '@/modules/ops/route';
import adminRoutes from '@/modules/admin/route';
import { adminController } from '@/modules/admin/controller';
import superadminRoutes from '@/modules/superadmin/route';
import { superadminController } from '@/modules/superadmin/controller';

const router = Router();

// Core Auth, User & Role routes (preserved)
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/roles', roleRoutes);

// Dashboard, Analytics & Gamification
router.use('/dashboard', dashboardRoutes);
router.get(
  '/dashboard/admin',
  authenticate,
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER),
  adminController.getAnalyticsOverview
);
router.get(
  '/dashboard/superadmin',
  authenticate,
  authorize(Role.SUPER_ADMIN),
  superadminController.getAnalytics
);
router.get('/analytics/me', authenticate, dashboardController.getOverview);
router.get('/leaderboard', authenticate, dashboardController.getLeaderboard);
router.get('/achievements', authenticate, dashboardController.getAchievements);

// IELTS Tests, Categories, Reading, Listening, Drills & Mock Attempts
router.use('/tests', testsRoutes);
router.get('/categories', testsController.getCategories);
router.get('/question-types', testsController.getQuestionTypes);
router.get('/previous-tests', (req, res, next) => {
  req.query.collectionType = 'PREVIOUS_TEST';
  testsController.getAll(req, res, next);
});
router.get('/question-drills', (req, res, next) => {
  req.query.collectionType = 'QUESTION_DRILL';
  testsController.getAll(req, res, next);
});
router.get('/reading/tests', (req, res, next) => {
  req.query.skill = 'READING';
  testsController.getAll(req, res, next);
});
router.get('/listening/tests', (req, res, next) => {
  req.query.skill = 'LISTENING';
  testsController.getAll(req, res, next);
});

router.use('/attempts', attemptsRoutes);
router.post('/mock-tests/:id/start', authenticate, attemptsController.start);
router.patch(
  '/mock-tests/attempts/:attemptId/answers',
  authenticate,
  attemptsController.saveProgress
);
router.post('/mock-tests/attempts/:attemptId/submit', authenticate, attemptsController.submit);
router.get(
  '/mock-tests/attempts/:attemptId/results',
  authenticate,
  attemptsController.getResultDetail
);

router.get('/results', authenticate, attemptsController.getMyResults);
router.get('/results/:attemptId', authenticate, attemptsController.getResultDetail);

// Writing, Speaking, Learning Tools, Subscriptions, Notifications, Admin & Superadmin
router.use('/writing', writingRoutes);
router.use('/speaking', speakingRoutes);
router.use('/', learningRoutes);
router.use('/', opsRoutes);
router.use('/admin', adminRoutes);
router.use('/superadmin', superadminRoutes);

export default router;
