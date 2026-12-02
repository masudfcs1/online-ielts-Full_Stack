import { Suspense, lazy } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { DashboardShell } from '@/layouts/DashboardShell';
import { ProtectedRoute, PublicOnlyRoute } from '@/routes/ProtectedRoute';
import { ADMIN_NAV_GROUPS, SUPERADMIN_NAV_GROUPS, USER_NAV_GROUPS } from '@/constants/navigation';
import { Button, PageLoader } from '@/components/common';

// Lazy-loaded feature modules for clean route-based code splitting
const LandingPage = lazy(() =>
  import('@/pages/public/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const DemoHubPage = lazy(() =>
  import('@/pages/public/DemoPages').then((m) => ({ default: m.DemoHubPage }))
);
const DemoReadingPage = lazy(() =>
  import('@/pages/public/DemoPages').then((m) => ({ default: m.DemoReadingPage }))
);
const DemoListeningPage = lazy(() =>
  import('@/pages/public/DemoPages').then((m) => ({ default: m.DemoListeningPage }))
);
const DemoWritingPage = lazy(() =>
  import('@/pages/public/DemoPages').then((m) => ({ default: m.DemoWritingPage }))
);
const DemoSpeakingPage = lazy(() =>
  import('@/pages/public/DemoPages').then((m) => ({ default: m.DemoSpeakingPage }))
);
const DemoMockTestPage = lazy(() =>
  import('@/pages/public/DemoPages').then((m) => ({ default: m.DemoMockTestPage }))
);
const DemoResultsPage = lazy(() =>
  import('@/pages/public/DemoPages').then((m) => ({ default: m.DemoResultsPage }))
);
const DemoDashboardPage = lazy(() =>
  import('@/pages/public/DemoPages').then((m) => ({ default: m.DemoDashboardPage }))
);
const PublicPricingPage = lazy(() =>
  import('@/pages/public/PricingAndLegalPages').then((m) => ({ default: m.PublicPricingPage }))
);
const LegalPage = lazy(() =>
  import('@/pages/public/PricingAndLegalPages').then((m) => ({ default: m.LegalPage }))
);

const LoginPage = lazy(() =>
  import('@/pages/auth/AuthPages').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('@/pages/auth/AuthPages').then((m) => ({ default: m.RegisterPage }))
);
const VerifyEmailPage = lazy(() =>
  import('@/pages/auth/AuthPages').then((m) => ({ default: m.VerifyEmailPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('@/pages/auth/AuthPages').then((m) => ({ default: m.ForgotPasswordPage }))
);
const ResetPasswordPage = lazy(() =>
  import('@/pages/auth/AuthPages').then((m) => ({ default: m.ResetPasswordPage }))
);
const VerifyOtpPage = lazy(() =>
  import('@/pages/auth/AuthPages').then((m) => ({ default: m.VerifyOtpPage }))
);

const ProfilePage = lazy(() =>
  import('@/pages/shared/AccountPages').then((m) => ({ default: m.ProfilePage }))
);
const AccountSettingsPage = lazy(() =>
  import('@/pages/shared/AccountPages').then((m) => ({ default: m.AccountSettingsPage }))
);

const UserOverviewPage = lazy(() =>
  import('@/pages/user/UserDashboardPages').then((m) => ({ default: m.UserOverviewPage }))
);
const UserAnalyticsPage = lazy(() =>
  import('@/pages/user/UserDashboardPages').then((m) => ({ default: m.UserAnalyticsPage }))
);
const UserResultsPage = lazy(() =>
  import('@/pages/user/UserDashboardPages').then((m) => ({ default: m.UserResultsPage }))
);
const TestLibraryPage = lazy(() =>
  import('@/pages/user/TestLibraryAndExamPages').then((m) => ({ default: m.TestLibraryPage }))
);
const QuestionDrillsPage = lazy(() =>
  import('@/pages/user/TestLibraryAndExamPages').then((m) => ({ default: m.QuestionDrillsPage }))
);
const ExamSessionPage = lazy(() =>
  import('@/pages/user/TestLibraryAndExamPages').then((m) => ({ default: m.ExamSessionPage }))
);
const UserWritingPage = lazy(() =>
  import('@/pages/user/WritingAndSpeakingPages').then((m) => ({ default: m.UserWritingPage }))
);
const AiRewriterPage = lazy(() =>
  import('@/pages/user/WritingAndSpeakingPages').then((m) => ({ default: m.AiRewriterPage }))
);
const UserSpeakingPage = lazy(() =>
  import('@/pages/user/WritingAndSpeakingPages').then((m) => ({ default: m.UserSpeakingPage }))
);
const StudyPlanPage = lazy(() =>
  import('@/pages/user/LearningToolsPages').then((m) => ({ default: m.StudyPlanPage }))
);
const LearningLibraryPage = lazy(() =>
  import('@/pages/user/LearningToolsPages').then((m) => ({ default: m.LearningLibraryPage }))
);
const GrammarPage = lazy(() =>
  import('@/pages/user/LearningToolsPages').then((m) => ({ default: m.GrammarPage }))
);
const VocabularyPage = lazy(() =>
  import('@/pages/user/LearningToolsPages').then((m) => ({ default: m.VocabularyPage }))
);
const AiTutorPage = lazy(() =>
  import('@/pages/user/LearningToolsPages').then((m) => ({ default: m.AiTutorPage }))
);
const TypingPracticePage = lazy(() =>
  import('@/pages/user/LearningToolsPages').then((m) => ({ default: m.TypingPracticePage }))
);
const LeaderboardPage = lazy(() =>
  import('@/pages/user/CommunityAndAccountPages').then((m) => ({ default: m.LeaderboardPage }))
);
const AchievementsPage = lazy(() =>
  import('@/pages/user/CommunityAndAccountPages').then((m) => ({ default: m.AchievementsPage }))
);
const SubscriptionPage = lazy(() =>
  import('@/pages/user/CommunityAndAccountPages').then((m) => ({ default: m.SubscriptionPage }))
);
const NotificationsPage = lazy(() =>
  import('@/pages/user/CommunityAndAccountPages').then((m) => ({ default: m.NotificationsPage }))
);

const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/AdminDashboardAndContentPages').then((m) => ({
    default: m.AdminDashboardPage,
  }))
);
const AdminContentManagementPage = lazy(() =>
  import('@/pages/admin/AdminDashboardAndContentPages').then((m) => ({
    default: m.AdminContentManagementPage,
  }))
);
const AdminWritingManagementPage = lazy(() =>
  import('@/pages/admin/AdminDashboardAndContentPages').then((m) => ({
    default: m.AdminWritingManagementPage,
  }))
);
const AdminSpeakingManagementPage = lazy(() =>
  import('@/pages/admin/AdminDashboardAndContentPages').then((m) => ({
    default: m.AdminSpeakingManagementPage,
  }))
);
const AdminCategoriesAndTracksPage = lazy(() =>
  import('@/pages/admin/AdminDashboardAndContentPages').then((m) => ({
    default: m.AdminCategoriesAndTracksPage,
  }))
);
const AdminUsersPage = lazy(() =>
  import('@/pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminGrammarManagementPage = lazy(() =>
  import('@/pages/admin/AdminCurriculumAndOpsPages').then((m) => ({
    default: m.AdminGrammarManagementPage,
  }))
);
const AdminVocabularyManagementPage = lazy(() =>
  import('@/pages/admin/AdminCurriculumAndOpsPages').then((m) => ({
    default: m.AdminVocabularyManagementPage,
  }))
);
const AdminLibraryAndVideoManagementPage = lazy(() =>
  import('@/pages/admin/AdminCurriculumAndOpsPages').then((m) => ({
    default: m.AdminLibraryAndVideoManagementPage,
  }))
);
const AdminAiEvaluationManagementPage = lazy(() =>
  import('@/pages/admin/AdminCurriculumAndOpsPages').then((m) => ({
    default: m.AdminAiEvaluationManagementPage,
  }))
);
const AdminOperationsHubPage = lazy(() =>
  import('@/pages/admin/AdminCurriculumAndOpsPages').then((m) => ({
    default: m.AdminOperationsHubPage,
  }))
);

const SuperadminDashboardPage = lazy(() =>
  import('@/pages/superadmin/SuperadminDashboardAndControlPages').then((m) => ({
    default: m.SuperadminDashboardPage,
  }))
);
const RolePermissionPage = lazy(() =>
  import('@/pages/superadmin/SuperadminDashboardAndControlPages').then((m) => ({
    default: m.RolePermissionPage,
  }))
);
const SuperadminIntegrationsPage = lazy(() =>
  import('@/pages/superadmin/SuperadminGovernancePages').then((m) => ({
    default: m.SuperadminIntegrationsPage,
  }))
);
const SuperadminMonitoringAndAuditPage = lazy(() =>
  import('@/pages/superadmin/SuperadminGovernancePages').then((m) => ({
    default: m.SuperadminMonitoringAndAuditPage,
  }))
);
const SuperadminPricingAndPaymentsPage = lazy(() =>
  import('@/pages/superadmin/SuperadminGovernancePages').then((m) => ({
    default: m.SuperadminPricingAndPaymentsPage,
  }))
);
const SuperadminGovernanceSettingsPage = lazy(() =>
  import('@/pages/superadmin/SuperadminGovernancePages').then((m) => ({
    default: m.SuperadminGovernanceSettingsPage,
  }))
);

function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 space-y-4">
      <p className="font-mono text-4xl font-extrabold text-brand-600">404</p>
      <h1 className="text-2xl font-bold text-slate-900">Page Not Found</h1>
      <p className="text-sm text-slate-600 max-w-md">
        The requested route does not exist on ScholarBand IELTS.
      </p>
      <Link to="/">
        <Button variant="primary">Return Home</Button>
      </Link>
    </div>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Website & Interactive Demos */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/demo" element={<DemoHubPage />} />
            <Route path="/demo/reading" element={<DemoReadingPage />} />
            <Route path="/demo/listening" element={<DemoListeningPage />} />
            <Route path="/demo/writing" element={<DemoWritingPage />} />
            <Route path="/demo/speaking" element={<DemoSpeakingPage />} />
            <Route path="/demo/mock-test" element={<DemoMockTestPage />} />
            <Route path="/demo/results" element={<DemoResultsPage />} />
            <Route path="/demo/dashboard" element={<DemoDashboardPage />} />
            <Route path="/pricing" element={<PublicPricingPage />} />
            <Route path="/terms" element={<LegalPage type="terms" />} />
            <Route path="/privacy" element={<LegalPage type="privacy" />} />

            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/verify-otp" element={<VerifyOtpPage />} />
            </Route>
          </Route>

          {/* USER PANEL */}
          <Route element={<ProtectedRoute />}>
            <Route
              path="/app"
              element={
                <DashboardShell
                  panelTitle="Student Portal"
                  panelTone="brand"
                  navGroups={USER_NAV_GROUPS}
                  profilePath="/app/profile"
                  notificationsPath="/app/notifications"
                />
              }
            >
              <Route index element={<UserOverviewPage />} />
              <Route path="study-plan" element={<StudyPlanPage />} />
              <Route
                path="practice-tests"
                element={
                  <TestLibraryPage
                    title="Practice Tests"
                    subtitle="Targeted practice tests across Academic and General Training."
                    defaultCollection="PRACTICE_TEST"
                  />
                }
              />
              <Route
                path="mock-tests"
                element={
                  <TestLibraryPage
                    title="Full Mock Tests"
                    subtitle="Complete 4-section IELTS exam simulations under timed conditions."
                    defaultSkill="FULL_MOCK"
                    defaultCollection="FULL_MOCK"
                  />
                }
              />
              <Route path="mock-tests/:id/take" element={<ExamSessionPage />} />
              <Route
                path="previous-tests"
                element={
                  <TestLibraryPage
                    title="Previous IELTS Tests"
                    subtitle="Authorized archive of previous test collections and authentic sets."
                    defaultCollection="PREVIOUS_TEST"
                  />
                }
              />
              <Route
                path="reading"
                element={
                  <TestLibraryPage
                    title="IELTS Reading"
                    subtitle="Academic and General Training Reading tests with split-screen highlighting."
                    defaultSkill="READING"
                  />
                }
              />
              <Route path="reading/:id/practice" element={<ExamSessionPage />} />
              <Route
                path="listening"
                element={
                  <TestLibraryPage
                    title="IELTS Listening"
                    subtitle="Sections 1–4 across international English accents in Practice and Exam modes."
                    defaultSkill="LISTENING"
                  />
                }
              />
              <Route path="listening/:id/practice" element={<ExamSessionPage />} />
              <Route path="writing" element={<UserWritingPage />} />
              <Route path="writing/:id" element={<UserWritingPage />} />
              <Route path="speaking" element={<UserSpeakingPage />} />
              <Route path="speaking/:id" element={<UserSpeakingPage />} />
              <Route path="drills" element={<QuestionDrillsPage />} />
              <Route path="library" element={<LearningLibraryPage />} />
              <Route path="library/:id" element={<LearningLibraryPage />} />
              <Route path="grammar" element={<GrammarPage />} />
              <Route path="grammar/:id" element={<GrammarPage />} />
              <Route path="vocabulary" element={<VocabularyPage />} />
              <Route path="ai-tutor" element={<AiTutorPage />} />
              <Route path="ai-rewriter" element={<AiRewriterPage />} />
              <Route path="typing" element={<TypingPracticePage />} />
              <Route path="results" element={<UserResultsPage />} />
              <Route path="results/:attemptId" element={<UserResultsPage />} />
              <Route path="analytics" element={<UserAnalyticsPage />} />
              <Route path="leaderboard" element={<LeaderboardPage />} />
              <Route path="achievements" element={<AchievementsPage />} />
              <Route path="subscription" element={<SubscriptionPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="settings" element={<AccountSettingsPage />} />
            </Route>
          </Route>

          {/* ADMIN PANEL */}
          <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'MANAGER']} />}>
            <Route
              path="/admin"
              element={
                <DashboardShell
                  panelTitle="Admin Content & Ops"
                  panelTone="mint"
                  navGroups={ADMIN_NAV_GROUPS}
                  profilePath="/admin/profile"
                  notificationsPath="/admin/notifications"
                />
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route
                path="content"
                element={
                  <AdminContentManagementPage
                    title="Content Management"
                    subtitle="Create, preview, publish, and manage all IELTS test collections."
                  />
                }
              />
              <Route
                path="reading"
                element={
                  <AdminContentManagementPage
                    title="Reading Management"
                    subtitle="Manage passages, paragraph labels, question groups, and explanations."
                    filterSkill="READING"
                  />
                }
              />
              <Route
                path="listening"
                element={
                  <AdminContentManagementPage
                    title="Listening Management"
                    subtitle="Manage audio assets, sections 1–4, transcripts, and question keys."
                    filterSkill="LISTENING"
                  />
                }
              />
              <Route path="writing" element={<AdminWritingManagementPage />} />
              <Route path="speaking" element={<AdminSpeakingManagementPage />} />
              <Route
                path="questions"
                element={
                  <AdminContentManagementPage
                    title="Dynamic Question Management"
                    subtitle="Build all 18 IELTS question types with live Student Preview & Answer Preview."
                    openBuilderInitially
                  />
                }
              />
              <Route
                path="answers"
                element={
                  <AdminContentManagementPage
                    title="Answer & Explanation Management"
                    subtitle="Configure accepted answer strings, marks, evidence paragraphs, and examiner notes."
                    openBuilderInitially
                  />
                }
              />
              <Route
                path="previous-tests"
                element={
                  <AdminContentManagementPage
                    title="Previous IELTS Test Management"
                    subtitle="Organize authorized previous examination archives by year and track."
                    filterCollection="PREVIOUS_TEST"
                  />
                }
              />
              <Route
                path="mock-tests"
                element={
                  <AdminContentManagementPage
                    title="Mock Test Builder"
                    subtitle="Assemble multi-section full IELTS mock exams with exam duration & scoring."
                    filterSkill="FULL_MOCK"
                    filterCollection="FULL_MOCK"
                  />
                }
              />
              <Route
                path="practice-tests"
                element={
                  <AdminContentManagementPage
                    title="Practice Test Builder"
                    subtitle="Build modular practice sets for Academic and General Training."
                    filterCollection="PRACTICE_TEST"
                  />
                }
              />
              <Route
                path="drills"
                element={
                  <AdminContentManagementPage
                    title="Question-Type Drill Management"
                    subtitle="Create focused exercises for TFNG, Matching Headings, Map Labelling, and more."
                    filterCollection="QUESTION_DRILL"
                  />
                }
              />
              <Route path="categories" element={<AdminCategoriesAndTracksPage mode="categories" />} />
              <Route path="tracks" element={<AdminCategoriesAndTracksPage mode="tracks" />} />
              <Route path="grammar" element={<AdminGrammarManagementPage />} />
              <Route path="vocabulary" element={<AdminVocabularyManagementPage />} />
              <Route path="library" element={<AdminLibraryAndVideoManagementPage />} />
              <Route path="videos" element={<AdminLibraryAndVideoManagementPage videosOnly />} />
              <Route path="ai-evaluations" element={<AdminAiEvaluationManagementPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="subscriptions" element={<AdminOperationsHubPage section="subscriptions" />} />
              <Route path="reports" element={<AdminOperationsHubPage section="reports" />} />
              <Route path="announcements" element={<AdminOperationsHubPage section="announcements" />} />
              <Route path="notifications" element={<AdminOperationsHubPage section="notifications" />} />
              <Route path="support" element={<AdminOperationsHubPage section="support" />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="settings" element={<AccountSettingsPage />} />
            </Route>
          </Route>

          {/* SUPERADMIN PANEL */}
          <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
            <Route
              path="/superadmin"
              element={
                <DashboardShell
                  panelTitle="Superadmin Governance"
                  panelTone="slate"
                  navGroups={SUPERADMIN_NAV_GROUPS}
                  profilePath="/admin/profile"
                  notificationsPath="/admin/notifications"
                />
              }
            >
              <Route index element={<SuperadminDashboardPage />} />
              <Route
                path="admins"
                element={
                  <AdminUsersPage
                    title="Admin Management"
                    subtitle="Create, edit, activate/deactivate, and assign ADMIN and MANAGER accounts."
                    fixedRoleFilter="ADMIN"
                  />
                }
              />
              <Route
                path="users"
                element={
                  <AdminUsersPage
                    title="Global User Directory"
                    subtitle="Full lifecycle control across all platform roles including soft-delete and role changes."
                  />
                }
              />
              <Route path="roles" element={<RolePermissionPage />} />
              <Route
                path="content"
                element={
                  <AdminContentManagementPage
                    title="Global Content Management"
                    subtitle="Platform-wide oversight across every published and draft IELTS asset."
                  />
                }
              />
              <Route path="modules" element={<AdminCategoriesAndTracksPage mode="categories" />} />
              <Route
                path="tests"
                element={
                  <AdminContentManagementPage
                    title="Test & Question Management"
                    subtitle="Global test and question governance."
                    openBuilderInitially
                  />
                }
              />
              <Route path="pricing" element={<SuperadminPricingAndPaymentsPage mode="pricing" />} />
              <Route path="payments" element={<SuperadminPricingAndPaymentsPage mode="payments" />} />
              <Route path="integrations" element={<SuperadminIntegrationsPage />} />
              <Route path="ai-config" element={<SuperadminIntegrationsPage aiOnly />} />
              <Route path="analytics" element={<SuperadminMonitoringAndAuditPage mode="analytics" />} />
              <Route path="monitoring" element={<SuperadminMonitoringAndAuditPage mode="monitoring" />} />
              <Route path="audit-logs" element={<SuperadminMonitoringAndAuditPage mode="audit" />} />
              <Route path="activity" element={<SuperadminMonitoringAndAuditPage mode="activity" />} />
              <Route path="platform-settings" element={<SuperadminGovernanceSettingsPage section="platform" />} />
              <Route path="security" element={<SuperadminGovernanceSettingsPage section="security" />} />
              <Route path="notification-config" element={<SuperadminGovernanceSettingsPage section="notifications" />} />
              <Route path="announcements" element={<SuperadminGovernanceSettingsPage section="announcements" />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
