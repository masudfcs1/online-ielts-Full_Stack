# LexisBand IELTS — Backend REST API Integration & Missing Endpoint Contracts

## 1. Existing Live Backend Integration (`/Backend`)

The frontend integrates directly with the provided Node.js / Express / Prisma / PostgreSQL backend under `/api/v1` (via Vite proxy to `http://localhost:3000` in dev) with `credentials: 'include'` and automatic 401 refresh rotation.

| Method | Path | Frontend Service | Access | Status |
| --- | --- | --- | --- | --- |
| GET | `/health`, `/ready` | `systemApi.ts` | Public | **LIVE** |
| POST | `/api/v1/auth/register` | `authApi.ts` | Public | **LIVE** |
| POST | `/api/v1/auth/login` | `authApi.ts` | Public | **LIVE** |
| POST | `/api/v1/auth/refresh-token` | `baseApi.ts` | Cookie / Body | **LIVE** |
| POST | `/api/v1/auth/forgot-password` | `authApi.ts` | Public | **LIVE** |
| POST | `/api/v1/auth/reset-password` | `authApi.ts` | Public | **LIVE** |
| POST | `/api/v1/auth/verify-email` | `authApi.ts` | Public | **LIVE** |
| POST | `/api/v1/auth/resend-verification` | `authApi.ts` | Public | **LIVE** |
| POST | `/api/v1/auth/send-otp` | `authApi.ts` | Public | **LIVE** |
| POST | `/api/v1/auth/verify-otp` | `authApi.ts` | Public | **LIVE** |
| POST | `/api/v1/auth/logout` | `authApi.ts` | Authenticated | **LIVE** |
| GET / PATCH | `/api/v1/auth/me`, `/auth/profile` | `authApi.ts` | Authenticated | **LIVE** |
| PATCH / DELETE | `/api/v1/auth/profile-image` | `authApi.ts` | Authenticated | **LIVE** |
| POST | `/api/v1/auth/change-password` | `authApi.ts` | Authenticated | **LIVE** |
| DELETE | `/api/v1/auth/delete-account` | `authApi.ts` | Authenticated | **LIVE** |
| GET | `/api/v1/auth/login-history` | `authApi.ts` | Authenticated | **LIVE** |
| GET / POST | `/api/v1/users` | `usersApi.ts` | Manager+ / Admin+ | **LIVE** |
| GET / PATCH / DELETE | `/api/v1/users/:id` | `usersApi.ts` | Manager+ / Admin+ / SuperAdmin | **LIVE** |
| PATCH | `/api/v1/users/status` | `usersApi.ts` | Admin+ | **LIVE** |
| PATCH | `/api/v1/users/role` | `usersApi.ts` | `SUPER_ADMIN` | **LIVE** |
| GET | `/api/v1/roles` | `rolesApi.ts` | Manager+ | **LIVE** |

---

## 2. Live IELTS & Operations Backend Endpoints (`/Backend`)

All endpoints below are implemented in `/Backend/src/modules/*`, persisted in PostgreSQL via Prisma ORM, and connected to `src/services/api/`. Every endpoint returns the standard backend JSON envelope:

```json
{
  "success": true,
  "message": "...",
  "data": {},
  "meta": { "page": 1, "limit": 10, "total": 0, "totalPages": 1, "hasNext": false, "hasPrev": false }
}
```

### A. Tests, Attempts, Results & Admin Content Builder (`testsApi.ts`)
- `GET /api/v1/tests` — Query: `page, limit, search, skill, track, collectionType, difficulty, questionType, isFree, completed, year, status` -> `IeltsTest[]`
- `GET /api/v1/tests/:id` -> `IeltsTest` (student mode strips `correctAnswers` & `explanation` until submitted; admin routes return full keys)
- `GET /api/v1/categories` -> `TestCategory[]`
- `POST /api/v1/attempts` — Body: `{ testId, mode, track }` -> `TestAttempt`
- `PATCH /api/v1/attempts/:attemptId/progress` — Body: `{ answers, remainingSeconds, notes?, highlights? }`
- `POST /api/v1/attempts/:attemptId/submit` — Body: `{ answers, durationTakenSeconds }` -> `TestAttemptResult`
- `GET /api/v1/results` & `GET /api/v1/results/:attemptId` -> `TestAttemptResult`
- `POST /api/v1/admin/tests`, `PATCH /api/v1/admin/tests/:id`, `PATCH /api/v1/admin/tests/:id/status`, `DELETE /api/v1/admin/tests/:id` (`ADMIN | SUPER_ADMIN`)
- `POST /api/v1/admin/tests/:testId/sections/:sectionId/question-groups` (`ADMIN | SUPER_ADMIN`)
- `POST /api/v1/admin/media/upload` — `multipart/form-data` (`file`, `assetType`) (`ADMIN | SUPER_ADMIN`)
- `POST /api/v1/admin/categories`, `PATCH /api/v1/admin/categories/:id`, `DELETE /api/v1/admin/categories/:id`

### B. Writing, AI Evaluation & Rewriter (`writingApi.ts`)
- `GET /api/v1/writing/prompts` (`track, taskType, search`)
- `GET /api/v1/writing/submissions`
- `POST /api/v1/writing/drafts`
- `POST /api/v1/writing/evaluate` -> `WritingSubmission & { evaluation: WritingEvaluationResult }`
- `POST /api/v1/writing/rewrite` -> `WritingRewriteResponse`
- `POST /api/v1/admin/writing/prompts`, `POST /api/v1/admin/writing/prompts/:promptId/model-answers`

### C. Speaking & AI Examiner (`speakingApi.ts`)
- `GET /api/v1/speaking/topics`, `GET /api/v1/speaking/attempts`
- `POST /api/v1/speaking/evaluate` — `multipart/form-data` (`audio`, `topicId`, `part`, `durationSeconds`, `transcript?`)
- `POST /api/v1/speaking/ai-examiner/turn` — Body: `{ sessionId, part, userTranscript }`
- `POST /api/v1/admin/speaking/topics`

### D. Study Plan, Library, Grammar, Vocabulary, AI Tutor, Typing (`learningApi.ts`)
- `GET /api/v1/study-plan`, `POST /api/v1/study-plan/generate`, `PATCH /api/v1/study-plan/tasks/:taskId`
- `GET /api/v1/library/lessons`, `POST /api/v1/library/lessons/:id/complete`, `POST/PATCH /api/v1/admin/library/lessons`
- `GET /api/v1/grammar/lessons`, `POST/PATCH /api/v1/admin/grammar/lessons`
- `GET /api/v1/vocabulary`, `PATCH /api/v1/vocabulary/:id/bookmark`, `POST/PATCH /api/v1/admin/vocabulary`
- `GET /api/v1/ai-tutor/messages`, `POST /api/v1/ai-tutor/chat`
- `GET /api/v1/typing/sessions`, `POST /api/v1/typing/sessions`

### E. Dashboard, Gamification, Subscriptions, Notifications & Governance (`dashboardApi.ts`, `platformOpsApi.ts`, `systemApi.ts`, `rolesApi.ts`)
- `GET /api/v1/dashboard/overview`, `GET /api/v1/analytics/me`, `GET /api/v1/admin/analytics/overview`, `GET /api/v1/superadmin/analytics`
- `GET /api/v1/leaderboard`, `GET /api/v1/achievements`
- `GET /api/v1/subscriptions/plans`, `GET /api/v1/subscriptions/me`, `GET /api/v1/subscriptions/payments`, `POST /api/v1/subscriptions/checkout`
- `GET /api/v1/notifications`, `PATCH /api/v1/notifications/:id/read`, `GET /api/v1/announcements`, `POST /api/v1/admin/announcements`
- `GET / PATCH /api/v1/admin/support/tickets`
- `GET / PUT /api/v1/superadmin/permissions`, `POST / PATCH /api/v1/superadmin/plans`
- `GET /api/v1/superadmin/audit-logs`, `GET /api/v1/superadmin/activity-history`
- `GET / PATCH /api/v1/superadmin/settings/platform`, `/ai`, `/security`

---

## 3. Alias Routes & Third-Party Provider Notes

- Alias routes also served by `/Backend/src/routes/index.ts`:
  - `GET /api/v1/dashboard/user`, `/api/v1/dashboard/admin`, `/api/v1/dashboard/superadmin`, `/api/v1/users/me/analytics`
  - `GET /api/v1/reading/tests`, `/api/v1/reading/tests/:id`, `/api/v1/listening/tests`, `/api/v1/listening/tests/:id`
  - `GET /api/v1/previous-tests`, `/api/v1/question-types`, `/api/v1/question-drills`, `/api/v1/writing/tasks`, `/api/v1/mock-tests`, `/api/v1/mock-tests/:id`
- Optional third-party environment credentials in `Backend/.env`:
  - `GEMINI_API_KEY` or `OPENAI_API_KEY` (plus `AI_MODEL`): required for live AI evaluation (`POST /writing/evaluate`, `POST /writing/rewrite`, `POST /speaking/evaluate` AI rubric feedback, `POST /speaking/ai-examiner/turn`, `POST /ai-tutor/chat`). Without keys configured, submissions/recordings are persisted cleanly in PostgreSQL and AI-only generation/evaluation endpoints return HTTP `503` without fabricating scores.
  - External payment gateway credentials (bKash/Nagad/Paddle): paid checkouts create `PENDING` `PaymentTransaction` records in PostgreSQL; free-plan enrollment activates immediately without fabricating paid gateway confirmation.
