/**
 * Shared dynamic module loaders for React.lazy and idle/hover prefetching.
 * Calling a loader caches the in-flight promise inside the browser module graph
 * so subsequent navigations resolve instantaneously.
 */
export const routeModules = {
  landing: () => import('@/pages/public/LandingPage'),
  demo: () => import('@/pages/public/DemoPages'),
  pricingAndLegal: () => import('@/pages/public/PricingAndLegalPages'),
  auth: () => import('@/pages/auth/AuthPages'),
  account: () => import('@/pages/shared/AccountPages'),
  userDashboard: () => import('@/pages/user/UserDashboardPages'),
  testLibrary: () => import('@/pages/user/TestLibraryAndExamPages'),
  writingSpeaking: () => import('@/pages/user/WritingAndSpeakingPages'),
  learningTools: () => import('@/pages/user/LearningToolsPages'),
  aiQuestionBuilder: () => import('@/pages/user/AiQuestionSetBuilderPage'),
  communityAccount: () => import('@/pages/user/CommunityAndAccountPages'),
  adminDashboardContent: () => import('@/pages/admin/AdminDashboardAndContentPages'),
  adminUsers: () => import('@/pages/admin/AdminUsersPage'),
  adminCurriculumOps: () => import('@/pages/admin/AdminCurriculumAndOpsPages'),
  superadminDashboardControl: () =>
    import('@/pages/superadmin/SuperadminDashboardAndControlPages'),
  superadminGovernance: () => import('@/pages/superadmin/SuperadminGovernancePages'),
};

const ROUTE_PREFETCH_MATCHERS: Array<{ prefix: string; load: () => Promise<unknown> }> = [
  // User portal
  { prefix: '/app/practice-tests', load: routeModules.testLibrary },
  { prefix: '/app/mock-tests', load: routeModules.testLibrary },
  { prefix: '/app/previous-tests', load: routeModules.testLibrary },
  { prefix: '/app/reading', load: routeModules.testLibrary },
  { prefix: '/app/listening', load: routeModules.testLibrary },
  { prefix: '/app/drills', load: routeModules.testLibrary },
  { prefix: '/app/writing', load: routeModules.writingSpeaking },
  { prefix: '/app/speaking', load: routeModules.writingSpeaking },
  { prefix: '/app/ai-rewriter', load: routeModules.writingSpeaking },
  { prefix: '/app/study-plan', load: routeModules.learningTools },
  { prefix: '/app/library', load: routeModules.learningTools },
  { prefix: '/app/grammar', load: routeModules.learningTools },
  { prefix: '/app/vocabulary', load: routeModules.learningTools },
  { prefix: '/app/ai-tutor', load: routeModules.learningTools },
  { prefix: '/app/ai-question-builder', load: routeModules.aiQuestionBuilder },
  { prefix: '/app/typing', load: routeModules.learningTools },
  { prefix: '/app/results', load: routeModules.userDashboard },
  { prefix: '/app/analytics', load: routeModules.userDashboard },
  { prefix: '/app/leaderboard', load: routeModules.communityAccount },
  { prefix: '/app/achievements', load: routeModules.communityAccount },
  { prefix: '/app/subscription', load: routeModules.communityAccount },
  { prefix: '/app/notifications', load: routeModules.communityAccount },
  { prefix: '/app/profile', load: routeModules.account },
  { prefix: '/app/settings', load: routeModules.account },
  { prefix: '/app', load: routeModules.userDashboard },

  // Admin portal
  { prefix: '/admin/users', load: routeModules.adminUsers },
  { prefix: '/admin/grammar', load: routeModules.adminCurriculumOps },
  { prefix: '/admin/vocabulary', load: routeModules.adminCurriculumOps },
  { prefix: '/admin/library', load: routeModules.adminCurriculumOps },
  { prefix: '/admin/videos', load: routeModules.adminCurriculumOps },
  { prefix: '/admin/ai-evaluations', load: routeModules.adminCurriculumOps },
  { prefix: '/admin/ai-question-builder', load: routeModules.aiQuestionBuilder },
  { prefix: '/admin/subscriptions', load: routeModules.adminCurriculumOps },
  { prefix: '/admin/reports', load: routeModules.adminCurriculumOps },
  { prefix: '/admin/announcements', load: routeModules.adminCurriculumOps },
  { prefix: '/admin/notifications', load: routeModules.adminCurriculumOps },
  { prefix: '/admin/support', load: routeModules.adminCurriculumOps },
  { prefix: '/admin/profile', load: routeModules.account },
  { prefix: '/admin/settings', load: routeModules.account },
  { prefix: '/admin', load: routeModules.adminDashboardContent },

  // Superadmin portal
  { prefix: '/superadmin/admins', load: routeModules.adminUsers },
  { prefix: '/superadmin/users', load: routeModules.adminUsers },
  { prefix: '/superadmin/content', load: routeModules.adminDashboardContent },
  { prefix: '/superadmin/modules', load: routeModules.adminDashboardContent },
  { prefix: '/superadmin/tests', load: routeModules.adminDashboardContent },
  { prefix: '/superadmin/roles', load: routeModules.superadminDashboardControl },
  { prefix: '/superadmin/pricing', load: routeModules.superadminGovernance },
  { prefix: '/superadmin/payments', load: routeModules.superadminGovernance },
  { prefix: '/superadmin/integrations', load: routeModules.superadminGovernance },
  { prefix: '/superadmin/ai-config', load: routeModules.superadminGovernance },
  { prefix: '/superadmin/analytics', load: routeModules.superadminGovernance },
  { prefix: '/superadmin/monitoring', load: routeModules.superadminGovernance },
  { prefix: '/superadmin/audit-logs', load: routeModules.superadminGovernance },
  { prefix: '/superadmin/activity', load: routeModules.superadminGovernance },
  { prefix: '/superadmin/platform-settings', load: routeModules.superadminGovernance },
  { prefix: '/superadmin/security', load: routeModules.superadminGovernance },
  { prefix: '/superadmin/notification-config', load: routeModules.superadminGovernance },
  { prefix: '/superadmin/announcements', load: routeModules.superadminGovernance },
  { prefix: '/superadmin', load: routeModules.superadminDashboardControl },

  // Public demos
  { prefix: '/demo', load: routeModules.demo },
  { prefix: '/pricing', load: routeModules.pricingAndLegal },
];

const prefetchedLoaders = new Set<() => Promise<unknown>>();

function safePreload(loader: () => Promise<unknown>) {
  if (prefetchedLoaders.has(loader)) return;
  prefetchedLoaders.add(loader);
  void loader().catch(() => {
    prefetchedLoaders.delete(loader);
  });
}

export function prefetchRouteByPath(pathname: string): void {
  const cleanPath = pathname.split('?')[0];
  const matched = ROUTE_PREFETCH_MATCHERS.find(
    (entry) => cleanPath === entry.prefix || cleanPath.startsWith(`${entry.prefix}/`)
  );
  if (matched) {
    safePreload(matched.load);
  }
}

export function prefetchPortalChunks(portalRoot: '/app' | '/admin' | '/superadmin'): void {
  if (portalRoot === '/app') {
    safePreload(routeModules.userDashboard);
    safePreload(routeModules.testLibrary);
    safePreload(routeModules.writingSpeaking);
    safePreload(routeModules.learningTools);
    safePreload(routeModules.communityAccount);
    safePreload(routeModules.account);
    return;
  }
  if (portalRoot === '/admin') {
    safePreload(routeModules.adminDashboardContent);
    safePreload(routeModules.adminUsers);
    safePreload(routeModules.adminCurriculumOps);
    safePreload(routeModules.account);
    return;
  }
  safePreload(routeModules.superadminDashboardControl);
  safePreload(routeModules.superadminGovernance);
  safePreload(routeModules.adminUsers);
  safePreload(routeModules.adminDashboardContent);
}
