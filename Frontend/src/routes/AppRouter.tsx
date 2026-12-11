import { Suspense, lazy } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { DashboardShell } from '@/layouts/DashboardShell';
import { ProtectedRoute, PublicOnlyRoute } from '@/routes/ProtectedRoute';
import { routeModules } from '@/routes/routeLoaders';
import { ADMIN_NAV_GROUPS, SUPERADMIN_NAV_GROUPS, USER_NAV_GROUPS } from '@/constants/navigation';
import { Button, PageLoader } from '@/components/common';

// Lazy-loaded feature modules backed by shared routeLoaders for instant prefetching
const LandingPage = lazy(() =>
  routeModules.landing().then((m) => ({ default: m.LandingPage }))
);
const DemoHubPage = lazy(() =>
  routeModules.demo().then((m) => ({ default: m.DemoHubPage }))
);
const DemoReadingPage = lazy(() =>
  routeModules.demo().then((m) => ({ default: m.DemoReadingPage }))
);
const DemoListeningPage = lazy(() =>
  routeModules.demo().then((m) => ({ default: m.DemoListeningPage }))
);
const DemoWritingPage = lazy(() =>
  routeModules.demo().then((m) => ({ default: m.DemoWritingPage }))
);
const DemoSpeakingPage = lazy(() =>
  routeModules.demo().then((m) => ({ default: m.DemoSpeakingPage }))
);
const DemoMockTestPage = lazy(() =>
  routeModules.demo().then((m) => ({ default: m.DemoMockTestPage }))
);
const DemoResultsPage = lazy(() =>
  routeModules.demo().then((m) => ({ default: m.DemoResultsPage }))
);
const DemoDashboardPage = lazy(() =>
  routeModules.demo().then((m) => ({ default: m.DemoDashboardPage }))
);
const PublicPricingPage = lazy(() =>
  routeModules.pricingAndLegal().then((m) => ({ default: m.PublicPricingPage }))
);
const LegalPage = lazy(() =>
  routeModules.pricingAndLegal().then((m) => ({ default: m.LegalPage }))
);

const LoginPage = lazy(() =>
  routeModules.auth().then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  routeModules.auth().then((m) => ({ default: m.RegisterPage }))
);
const VerifyEmailPage = lazy(() =>
  routeModules.auth().then((m) => ({ default: m.VerifyEmailPage }))
);
const ForgotPasswordPage = lazy(() =>
  routeModules.auth().then((m) => ({ default: m.ForgotPasswordPage }))
);
const ResetPasswordPage = lazy(() =>
  routeModules.auth().then((m) => ({ default: m.ResetPasswordPage }))
);
const VerifyOtpPage = lazy(() =>
  routeModules.auth().then((m) => ({ default: m.VerifyOtpPage }))
);

const ProfilePage = lazy(() =>
  routeModules.account().then((m) => ({ default: m.ProfilePage }))
);
const AccountSettingsPage = lazy(() =>
  routeModules.account().then((m) => ({ default: m.AccountSettingsPage }))
);

const UserOverviewPage = lazy(() =>
  routeModules.userDashboard().then((m) => ({ default: m.UserOverviewPage }))
);
const UserAnalyticsPage = lazy(() =>
  routeModules.userDashboard().then((m) => ({ default: m.UserAnalyticsPage }))
);
const UserResultsPage = lazy(() =>
  routeModules.userDashboard().then((m) => ({ default: m.UserResultsPage }))
);
const TestLibraryPage = lazy(() =>
  routeModules.testLibrary().then((m) => ({ default: m.TestLibraryPage }))
);
const QuestionDrillsPage = lazy(() =>
  routeModules.testLibrary().then((m) => ({ default: m.QuestionDrillsPage }))
);
const ExamSessionPage = lazy(() =>
  routeModules.testLibrary().then((m) => ({ default: m.ExamSessionPage }))
);
const UserWritingPage = lazy(() =>
  routeModules.writingSpeaking().then((m) => ({ default: m.UserWritingPage }))
);
const AiRewriterPage = lazy(() =>
  routeModules.writingSpeaking().then((m) => ({ default: m.AiRewriterPage }))
);
const UserSpeakingPage = lazy(() =>
  routeModules.writingSpeaking().then((m) => ({ default: m.UserSpeakingPage }))
);
const StudyPlanPage = lazy(() =>
  routeModules.learningTools().then((m) => ({ default: m.StudyPlanPage }))
);
const LearningLibraryPage = lazy(() =>
  routeModules.learningTools().then((m) => ({ default: m.LearningLibraryPage }))
);
const GrammarPage = lazy(() =>
  routeModules.learningTools().then((m) => ({ default: m.GrammarPage }))
);
const VocabularyPage = lazy(() =>
  routeModules.learningTools().then((m) => ({ default: m.VocabularyPage }))
);
const AiTutorPage = lazy(() =>
  routeModules.learningTools().then((m) => ({ default: m.AiTutorPage }))
);
const AiQuestionSetBuilderPage = lazy(() =>
  routeModules.aiQuestionBuilder().then((m) => ({ default: m.AiQuestionSetBuilderPage }))
);
const TypingPracticePage = lazy(() =>
  routeModules.learningTools().then((m) => ({ default: m.TypingPracticePage }))
);
const LeaderboardPage = lazy(() =>
  routeModules.communityAccount().then((m) => ({ default: m.LeaderboardPage }))
);
const AchievementsPage = lazy(() =>
  routeModules.communityAccount().then((m) => ({ default: m.AchievementsPage }))
);
const SubscriptionPage = lazy(() =>
  routeModules.communityAccount().then((m) => ({ default: m.SubscriptionPage }))
);
const NotificationsPage = lazy(() =>
  routeModules.communityAccount().then((m) => ({ default: m.NotificationsPage }))
);

const AdminDashboardPage = lazy(() =>
  routeModules.adminDashboardContent().then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminContentManagementPage = lazy(() =>
  routeModules.adminDashboardContent().then((m) => ({ default: m.AdminContentManagementPage }))
);
const AdminWritingManagementPage = lazy(() =>
  routeModules.adminDashboardContent().then((m) => ({ default: m.AdminWritingManagementPage }))
);
const AdminSpeakingManagementPage = lazy(() =>
  routeModules.adminDashboardContent().then((m) => ({ default: m.AdminSpeakingManagementPage }))
);
const AdminCategoriesAndTracksPage = lazy(() =>
  routeModules.adminDashboardContent().then((m) => ({ default: m.AdminCategoriesAndTracksPage }))
);
const AdminUsersPage = lazy(() =>
  routeModules.adminUsers().then((m) => ({ default: m.AdminUsersPage }))
);
const AdminGrammarManagementPage = lazy(() =>
  routeModules.adminCurriculumOps().then((m) => ({ default: m.AdminGrammarManagementPage }))
);
const AdminVocabularyManagementPage = lazy(() =>
  routeModules.adminCurriculumOps().then((m) => ({ default: m.AdminVocabularyManagementPage }))
);
const AdminLibraryAndVideoManagementPage = lazy(() =>
  routeModules.adminCurriculumOps().then((m) => ({
    default: m.AdminLibraryAndVideoManagementPage,
  }))
);
const AdminAiEvaluationManagementPage = lazy(() =>
  routeModules.adminCurriculumOps().then((m) => ({ default: m.AdminAiEvaluationManagementPage }))
);
const AdminOperationsHubPage = lazy(() =>
  routeModules.adminCurriculumOps().then((m) => ({ default: m.AdminOperationsHubPage }))
);

const SuperadminDashboardPage = lazy(() =>
  routeModules.superadminDashboardControl().then((m) => ({ default: m.SuperadminDashboardPage }))
);
const RolePermissionPage = lazy(() =>
  routeModules.superadminDashboardControl().then((m) => ({ default: m.RolePermissionPage }))
);
const SuperadminIntegrationsPage = lazy(() =>
  routeModules.superadminGovernance().then((m) => ({ default: m.SuperadminIntegrationsPage }))
);
const SuperadminMonitoringAndAuditPage = lazy(() =>
  routeModules.superadminGovernance().then((m) => ({
    default: m.SuperadminMonitoringAndAuditPage,
  }))
);
const SuperadminPricingAndPaymentsPage = lazy(() =>
  routeModules.superadminGovernance().then((m) => ({
    default: m.SuperadminPricingAndPaymentsPage,
  }))
);
const SuperadminGovernanceSettingsPage = lazy(() =>
  routeModules.superadminGovernance().then((m) => ({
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
            <Route path="/terms" element={<LegalPage key="legal-terms" type="terms" />} />
            <Route path="/privacy" element={<LegalPage key="legal-privacy" type="privacy" />} />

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
                    key="user-practice-tests"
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
                    key="user-mock-tests"
                    title="Full Mock Tests"
                    subtitle="Complete 4-section IELTS exam simulations under timed conditions."
                    defaultSkill="FULL_MOCK"
                    defaultCollection="FULL_MOCK"
                  />
                }
              />
              <Route
                path="mock-tests/:id/take"
                element={<ExamSessionPage key="exam-mock" />}
              />
              <Route
                path="previous-tests"
                element={
                  <TestLibraryPage
                    key="user-previous-tests"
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
                    key="user-reading"
                    title="IELTS Reading"
                    subtitle="Academic and General Training Reading tests with split-screen highlighting."
                    defaultSkill="READING"
                  />
                }
              />
              <Route
                path="reading/:id/practice"
                element={<ExamSessionPage key="exam-reading" />}
              />
              <Route
                path="listening"
                element={
                  <TestLibraryPage
                    key="user-listening"
                    title="IELTS Listening"
                    subtitle="Sections 1–4 across international English accents in Practice and Exam modes."
                    defaultSkill="LISTENING"
                  />
                }
              />
              <Route
                path="listening/:id/practice"
                element={<ExamSessionPage key="exam-listening" />}
              />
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
              <Route path="ai-question-builder" element={<AiQuestionSetBuilderPage />} />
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
                    key="admin-content"
                    title="Content Management"
                    subtitle="Create, preview, publish, and manage all IELTS test collections."
                  />
                }
              />
              <Route
                path="reading"
                element={
                  <AdminContentManagementPage
                    key="admin-reading"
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
                    key="admin-listening"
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
                    key="admin-questions"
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
                    key="admin-answers"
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
                    key="admin-previous-tests"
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
                    key="admin-mock-tests"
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
                    key="admin-practice-tests"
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
                    key="admin-drills"
                    title="Question-Type Drill Management"
                    subtitle="Create focused exercises for TFNG, Matching Headings, Map Labelling, and more."
                    filterCollection="QUESTION_DRILL"
                  />
                }
              />
              <Route
                path="categories"
                element={<AdminCategoriesAndTracksPage key="admin-categories" mode="categories" />}
              />
              <Route
                path="tracks"
                element={<AdminCategoriesAndTracksPage key="admin-tracks" mode="tracks" />}
              />
              <Route path="grammar" element={<AdminGrammarManagementPage />} />
              <Route path="vocabulary" element={<AdminVocabularyManagementPage />} />
              <Route
                path="library"
                element={<AdminLibraryAndVideoManagementPage key="admin-library" />}
              />
              <Route
                path="videos"
                element={<AdminLibraryAndVideoManagementPage key="admin-videos" videosOnly />}
              />
              <Route path="ai-evaluations" element={<AdminAiEvaluationManagementPage />} />
              <Route path="ai-question-builder" element={<AiQuestionSetBuilderPage />} />
              <Route path="users" element={<AdminUsersPage key="admin-users" />} />
              <Route
                path="subscriptions"
                element={<AdminOperationsHubPage key="admin-subscriptions" section="subscriptions" />}
              />
              <Route
                path="reports"
                element={<AdminOperationsHubPage key="admin-reports" section="reports" />}
              />
              <Route
                path="announcements"
                element={<AdminOperationsHubPage key="admin-announcements" section="announcements" />}
              />
              <Route
                path="notifications"
                element={<AdminOperationsHubPage key="admin-notifications" section="notifications" />}
              />
              <Route
                path="support"
                element={<AdminOperationsHubPage key="admin-support" section="support" />}
              />
              <Route path="profile" element={<ProfilePage key="admin-profile" />} />
              <Route path="settings" element={<AccountSettingsPage key="admin-settings" />} />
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
                    key="superadmin-admins"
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
                    key="superadmin-users"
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
                    key="superadmin-content"
                    title="Global Content Management"
                    subtitle="Platform-wide oversight across every published and draft IELTS asset."
                  />
                }
              />
              <Route
                path="modules"
                element={<AdminCategoriesAndTracksPage key="superadmin-modules" mode="categories" />}
              />
              <Route
                path="tests"
                element={
                  <AdminContentManagementPage
                    key="superadmin-tests"
                    title="Test & Question Management"
                    subtitle="Global test and question governance."
                    openBuilderInitially
                  />
                }
              />
              <Route
                path="pricing"
                element={<SuperadminPricingAndPaymentsPage key="sa-pricing" mode="pricing" />}
              />
              <Route
                path="payments"
                element={<SuperadminPricingAndPaymentsPage key="sa-payments" mode="payments" />}
              />
              <Route
                path="integrations"
                element={<SuperadminIntegrationsPage key="sa-integrations" />}
              />
              <Route
                path="ai-config"
                element={<SuperadminIntegrationsPage key="sa-ai-config" aiOnly />}
              />
              <Route
                path="analytics"
                element={<SuperadminMonitoringAndAuditPage key="sa-analytics" mode="analytics" />}
              />
              <Route
                path="monitoring"
                element={<SuperadminMonitoringAndAuditPage key="sa-monitoring" mode="monitoring" />}
              />
              <Route
                path="audit-logs"
                element={<SuperadminMonitoringAndAuditPage key="sa-audit" mode="audit" />}
              />
              <Route
                path="activity"
                element={<SuperadminMonitoringAndAuditPage key="sa-activity" mode="activity" />}
              />
              <Route
                path="platform-settings"
                element={<SuperadminGovernanceSettingsPage key="sa-platform" section="platform" />}
              />
              <Route
                path="security"
                element={<SuperadminGovernanceSettingsPage key="sa-security" section="security" />}
              />
              <Route
                path="notification-config"
                element={<SuperadminGovernanceSettingsPage key="sa-notifications" section="notifications" />}
              />
              <Route
                path="announcements"
                element={<SuperadminGovernanceSettingsPage key="sa-announcements" section="announcements" />}
              />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
