# IELTS Platform — Feature-to-Database-to-API Integration Mapping

| Existing Frontend Feature / Page | Prisma Database Models | Backend REST API Endpoints | Status |
|---|---|---|---|
| Auth (Login, Register, Verify, OTP, Reset, Profile, History) | `User`, `RefreshToken`, `OneTimeToken`, `LoginHistory` | `/api/v1/auth/*` | Live (Reused) |
| User & Role Admin Directory | `User`, `Role` enum, `RolePermission` | `/api/v1/users/*`, `/api/v1/roles`, `/api/v1/superadmin/permissions` | Live + Extended |
| User Overview & Progress Analytics | `TestAttempt`, `XPTransaction`, `UserStreak`, `AttemptResponse` | `GET /dashboard/overview` (`/dashboard/user`), `GET /analytics/me` (`/users/me/analytics`) | Implemented |
| Test Library, Reading, Listening, Previous Tests, Drills | `TestCategory`, `IeltsTest`, `TestSection`, `TestMaterial`, `QuestionGroup`, `Question`, `QuestionOption`, `TestQuestion` | `GET /tests`, `GET /tests/:id`, `GET /categories`, `/reading/*`, `/listening/*`, `/previous-tests`, `/question-types`, `/question-drills` | Implemented |
| Active Exam & Practice Sessions + Results | `TestAttempt`, `AttemptResponse`, `QuestionAnswerKey` (server-only until submitted), `XPTransaction`, `UserStreak` | `POST /attempts`, `PATCH /attempts/:id/progress`, `POST /attempts/:id/submit`, `GET /results`, `GET /results/:attemptId` | Implemented |
| Admin Content & Dynamic Question Builder | `IeltsTest`, `TestSection`, `TestMaterial`, `QuestionGroup`, `Question`, `QuestionOption`, `QuestionAnswerKey`, `TestQuestion` | `/admin/tests*`, `/admin/categories*`, `/admin/media/upload` | Implemented |
| Writing Workspace, Model Answers & AI Evaluation | `WritingPrompt`, `WritingModelAnswer`, `WritingSubmission`, `AIEvaluation` | `/writing/prompts`, `/writing/submissions`, `/writing/drafts`, `/writing/evaluate`, `/writing/rewrite`, `/admin/writing/*` | Implemented (AI provider optional via env) |
| Speaking Studio, Recording Upload & AI Examiner | `SpeakingTopic`, `SpeakingAttempt`, `AIEvaluation` | `/speaking/topics`, `/speaking/attempts`, `/speaking/evaluate`, `/speaking/ai-examiner/turn`, `/admin/speaking/*` | Implemented (AI provider optional via env) |
| Study Plan & Task Checklist | `StudyPlan`, `StudyPlanTask` | `GET /study-plan`, `POST /study-plan/generate`, `PATCH /study-plan/tasks/:taskId` | Implemented |
| Learning Library & Video Lessons | `LearningResource`, `LessonProgress` | `GET /library/lessons`, `POST /library/lessons/:id/complete`, `/admin/library/lessons*` | Implemented |
| Grammar Curriculum & Quizzes | `GrammarCategory`, `GrammarLesson`, `UserGrammarProgress` | `GET /grammar/lessons`, `/admin/grammar/lessons*` | Implemented |
| Vocabulary Bank, Flashcards & Bookmarks | `VocabularyEntry`, `UserVocabulary` | `GET /vocabulary`, `PATCH /vocabulary/:id/bookmark`, `/admin/vocabulary*` | Implemented |
| AI IELTS Tutor | `AiTutorMessage` | `GET /ai-tutor/messages`, `POST /ai-tutor/chat` | Implemented (AI provider optional via env) |
| Typing Practice | `TypingSession` | `GET / POST /typing/sessions` | Implemented |
| Leaderboard & Achievements | `Achievement`, `UserAchievement`, `XPTransaction`, `UserStreak` | `GET /leaderboard`, `GET /achievements` | Implemented |
| Subscriptions & Payment Checkout | `SubscriptionPlan`, `UserSubscription`, `PaymentTransaction` | `/subscriptions/plans`, `/subscriptions/me`, `/subscriptions/payments`, `/subscriptions/checkout`, `/superadmin/plans*` | Implemented (Gateway provider adapter) |
| Notifications, Announcements & Support | `Notification`, `Announcement`, `SupportTicket` | `/notifications*`, `/announcements`, `/admin/announcements`, `/admin/support/tickets*` | Implemented |
| Admin & Superadmin Analytics, Monitoring, Audit, Config | `AuditLog`, `PlatformSetting`, `RolePermission` | `/admin/analytics/overview`, `/superadmin/analytics`, `/superadmin/audit-logs`, `/superadmin/activity-history`, `/superadmin/settings/*`, `/health`, `/ready` | Implemented |
