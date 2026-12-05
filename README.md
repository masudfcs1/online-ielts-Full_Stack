# ScholarBand IELTS — Full-Stack Architecture & System Design

> **4-Skill Computer-Delivered IELTS Mock Exam, AI Diagnostic Writing/Speaking Studio & Enterprise Learning Platform**

**ScholarBand IELTS** is a full-stack monorepo combining a security-hardened **Express + TypeScript + Prisma + PostgreSQL** REST API (`/Backend`) with a **React 18 + Redux Toolkit / RTK Query + shadcn/ui + Tailwind CSS** web application (`/Frontend`).

- Detailed Frontend deep dive: [Frontend/README.md](./Frontend/README.md)
- Frontend ↔ Backend API contracts: [Frontend/docs/API_CONTRACTS.md](./Frontend/docs/API_CONTRACTS.md)

---

## 1. End-to-End System Architecture

```mermaid
flowchart TB
  subgraph Client["Frontend SPA (Vite :5173 · ScholarBand IELTS)"]
    UI["shadcn/ui + Radix UI + Google Sans Flex + Hero3DStage"]
    Shells["PublicLayout + DashboardShell (Scoped Suspense + Chunk Prefetch)"]
    Engine["ExamWorkspaceShell + 18-Format QuestionGroupRenderer + TipTap + Audio"]
    Store["Redux Toolkit (authSlice, uiSlice) + RTK Query (baseApi, 30 Cache Tags)"]
  end

  subgraph Edge["Same-Origin Ingress / Vite Dev Proxy"]
    Proxy["Reverse Proxy (/api, /uploads, /health, /ready)"]
  end

  subgraph API["Backend Express Service (:3000)"]
    MW["Helmet -> CORS -> Compression -> CookieParser -> RequestId -> Pino -> Sanitize -> RateLimit"]
    Auth["Auth / Users / Roles (5-Level RBAC + HttpOnly Refresh + One-Time Tokens)"]
    Exam["Tests / Attempts / Writing / Speaking / Learning Modules"]
    Gov["Dashboard / Ops / Admin / Superadmin Modules"]
    Shared["Shared Domain Services (Scoring, Gamification, Analytics, AI Provider, Audit)"]
  end

  subgraph Data["Persistence & Media"]
    PG["PostgreSQL + Prisma ORM (45 Models)"]
    Disk["Immutable Static Uploads (/uploads/image|audio|video|document)"]
  end

  UI --> Shells --> Engine --> Store --> Proxy
  Proxy --> MW
  MW --> Auth --> Shared
  MW --> Exam --> Shared
  MW --> Gov --> Shared
  Shared --> PG
  Exam --> Disk
```

### Architectural Guarantees
1. **Strict Server Authority & Key Isolation**: All official test answer keys (`QuestionAnswerKey`), attempt evaluation, band scoring, XP/streak mutations, and RBAC privilege checks live on the backend. Client-side evaluation (`Frontend/src/utils/scoring.ts`) is isolated exclusively to public unauthenticated `/demo/*` previews and explicit `Sample Fixture` previews.
2. **Same-Origin Cookie + Token Transport**: Vite proxies `/api`, `/uploads`, `/health`, and `/ready` to `VITE_BACKEND_ORIGIN` (`http://localhost:3000`) in development so `HttpOnly` cookies work cleanly without cross-origin CSRF gaps, while RTK Query (`baseQueryWithReauth`) supports cookie and Bearer token modes seamlessly.
3. **Zero-Downtime Readiness & Liveness Separation**: `/health` serves fast Express process liveness (`Cache-Control: no-store`), while `/ready` executes `SELECT 1` against PostgreSQL before reporting `ready` or `503 Service Unavailable`.

---

## 2. Security Middleware Pipeline & Single-Flight Auth Flow

```mermaid
sequenceDiagram
  autonumber
  participant Client as Frontend SPA
  participant Edge as Express Middleware Stack
  participant Auth as AuthService + JWT
  participant DB as PostgreSQL (Prisma)

  Client->>Edge: HTTP Request (with Cookie / Bearer + X-Request-Id)
  Edge->>Edge: Helmet + CORS + Body Limit (1mb) + Input Sanitize + Rate Limit
  Edge->>Auth: authenticate() + authorize(Role...) + validate(ZodSchema)
  alt Access Token Valid
    Auth-->>Client: 200 / 201 Business Payload
  else Access Token Expired (401)
    Client->>Client: Acquire single refreshInFlight mutex
    Client->>Auth: POST /api/v1/auth/refresh-token
    Auth->>DB: Rotate RefreshToken digest + record LoginHistory
    DB-->>Auth: Fresh token pair
    Auth-->>Client: 200 OK (Set-Cookie + updated tokens)
    Client->>Edge: Replay queued requests once
  end
```

### Backend Security Controls (`Backend/src/app.ts` & `Backend/src/middlewares/`)
- **HTTP Hardening**: Disabled `x-powered-by`, strict `helmet` headers, origin-validated CORS (`corsConfig`), configurable proxy trust (`TRUST_PROXY`), body size caps (`REQUEST_BODY_LIMIT=1mb`), and structured Pino logs correlated by `X-Request-Id`.
- **Layered Rate Limiting (`rate-limiter.middleware.ts`)**: Global `/api` limiter (`100` requests / `15m`) plus stricter route limits for authentication, login brute-force, password reset, and OTP verification.
- **Role Hierarchy Enforcement (`user/policy.ts`, `auth.middleware.ts`, `Frontend/src/utils/rbac.ts`)**: Numeric hierarchy (`SUPER_ADMIN: 100`, `ADMIN: 80`, `MANAGER: 60`, `EMPLOYEE: 40`, `USER: 20`) prevents horizontal/upward privilege escalation, peer admin modification, or self-role elevation.
- **Upload Safety (`upload.middleware.ts`, `app.ts`)**: Validates uploads via Multer into categorized directories (`image`, `audio`, `video`, `document`) served read-only with `dotfiles: 'deny'`, `X-Content-Type-Options: nosniff`, and immutable cache headers.

---

## 3. PostgreSQL Data Model (45 Prisma Models)

Defined in [Backend/prisma/schema.prisma](./Backend/prisma/schema.prisma) across six bounded contexts:

```mermaid
erDiagram
  User ||--o{ RefreshToken : holds
  User ||--o{ TestAttempt : takes
  User ||--o{ WritingSubmission : writes
  User ||--o{ SpeakingAttempt : records
  User ||--o{ StudyPlan : configures
  User ||--o{ UserSubscription : subscribes

  TestCategory ||--o{ IeltsTest : categorizes
  IeltsTest ||--o{ TestSection : contains
  TestSection ||--o{ TestMaterial : attaches
  TestSection ||--o{ QuestionGroup : groups
  QuestionGroup ||--o{ Question : defines
  Question ||--o{ QuestionOption : offers
  Question ||--o{ QuestionAnswerKey : verifies

  TestAttempt ||--o{ AttemptResponse : stores
  WritingSubmission ||--o{ AIEvaluation : receives
  SpeakingAttempt ||--o{ AIEvaluation : receives
```

| Bounded Domain | Prisma Models | Key Responsibilities |
| :--- | :--- | :--- |
| **Identity & Sessions** | `User`, `RefreshToken`, `OneTimeToken`, `LoginHistory` | Multi-role accounts, rotated token digests, email verification, OTP/password resets, IP & device session audit |
| **Test Bank & Engine** | `TestCategory`, `IeltsTest`, `TestSection`, `TestMaterial`, `QuestionGroup`, `Question`, `QuestionOption`, `QuestionAnswerKey`, `TestQuestion`, `TestAttempt`, `AttemptResponse` | Academic & GT tests across 18 Reading/Listening question types, split-screen passages, audio scripts, autosave responses & graded breakdowns |
| **Writing & Speaking** | `WritingPrompt`, `WritingModelAnswer`, `WritingSubmission`, `SpeakingTopic`, `SpeakingAttempt`, `AIEvaluation` | Timed Task 1/Task 2 drafts, Band 8+ models, Part 1–3 cue cards, recorded audio files & 4-criterion AI evaluations |
| **Learning & Practice** | `StudyPlan`, `StudyPlanTask`, `LearningResource`, `LessonProgress`, `GrammarCategory`, `GrammarLesson`, `UserGrammarProgress`, `VocabularyEntry`, `UserVocabulary`, `AiTutorMessage`, `TypingSession` | Adaptive daily study schedules, EN + বাংলা lessons, interactive grammar MCQs, flashcards, AI Tutor chat & WPM typing tracker |
| **Gamification** | `Achievement`, `UserAchievement`, `XPTransaction`, `UserStreak` | Idempotent XP ledger, weekly league standing, consecutive daily study streaks & milestone unlocks |
| **Billing & Governance** | `SubscriptionPlan`, `UserSubscription`, `PaymentTransaction`, `Notification`, `Announcement`, `SupportTicket`, `AuditLog`, `RolePermission`, `PlatformSetting` | BDT/USD plans (`bKash`, `Nagad`, `Card`, `Paddle`), transaction ledger, admin support queue, immutable audit logs & runtime platform settings |

---

## 4. Backend Modular API Architecture (`Backend/src/modules`)

Mounted under `/api/v1` in [Backend/src/routes/index.ts](./Backend/src/routes/index.ts):

| Module | Endpoints & Responsibilities |
| :--- | :--- |
| `auth` | Registration, email/OTP verification, login, single-use refresh token rotation, logout, password reset, profile & avatar media |
| `user` & `role` | Paginated user CRUD, safe sortable query validation, status/role updates guarded by hierarchy policy |
| `tests` | Test catalog filtering (`skill`, `track`, `collectionType`, `difficulty`, `isFree`), test categories, 18 question type definitions & detail retrieval |
| `attempts` | Attempt creation (`PRACTICE`, `EXAM`, `DRILL`), in-progress answer/highlight/note autosave, final server grading & diagnostic reports |
| `writing` | Prompt catalog with Band 8+ model answers, draft persistence, submission history, 4-criterion evaluation & AI essay rewrite diffs |
| `speaking` | Topic sets (Parts 1–3), multipart audio submission (`POST /speaking/evaluate`), transcript storage & AI Examiner conversation turns |
| `learning` | Study plan generator + task toggles, bilingual library lessons & completion tracking, grammar diagnostic quizzes, vocabulary bookmarks, AI Tutor & typing WPM logs |
| `dashboard` | Student band summary, 4-skill radar history, weekly XP/activity, weak question-type detection, leaderboard & achievement unlocks |
| `ops` | Subscription plans, user subscriptions, checkout initiation, payment history, personal notifications, announcements & support tickets |
| `admin` | Test & question-group builder CRUD, media uploads, category/curriculum management, Writing/Speaking prompt authoring, `GET /admin/reports`, `GET /admin/ai-evaluations` & ticket triage |
| `superadmin` | Platform analytics & API latency, role permission matrix CRUD, plan configuration, audit/activity logs, `GET /superadmin/payments` & platform/AI/security settings |

---

## 5. Frontend Architecture Highlights (`/Frontend`)

Refer to [Frontend/README.md](./Frontend/README.md) for component trees, RTK Query caching, and UI system details. Key architectural pillars:
- **Design System**: `shadcn/ui` + Radix UI primitives paired with Tailwind CSS tokens, `Google Sans Flex` (`opsz 1..144`, `wght 1..1000`), `Source Serif 4`, and `JetBrains Mono`.
- **3D Interactive Hero & Brand Crest**: Custom **ScholarBand IELTS** 4-skill SVG crest (`BrandLogo.tsx`, `favicon.svg`), interactive Framer Motion CSS `preserve-3d` tilt workbench (`Hero3DStage.tsx`), and 3D clay-style scholar artwork (`/images/hero-ielts-cartoon-3d.jpg`).
- **Universal Loading Skeletons (`PageSkeletons.tsx`)**: Geometry-matched `<Skeleton>` presets across dashboards, test libraries, exam workspaces, studios, settings forms, pricing grids, and `DataTable` views.
- **Fast Portal Switching (`routeLoaders.ts`, `DashboardShell.tsx`)**: Portal idle chunk warming, `<NavLink>` hover/focus prefetching, scoped `<Suspense>` around `<Outlet />`, explicit route `key`s, and RTK Query `currentData` synchronization eliminate slow transitions and stale filter states.

---

## 6. Monorepo Directory Layout

```text
Online-IELTS/
├── package.json                          # Monorepo scripts (setup, db:migrate, db:seed, dev, build, test, check)
├── README.md                             # Full-stack system design & architecture documentation (this file)
├── Backend/
│   ├── prisma/
│   │   └── schema.prisma                 # 45 PostgreSQL models & enums
│   ├── src/
│   │   ├── app.ts / server.ts            # Express app setup, /health, /ready & graceful shutdown
│   │   ├── config/                       # Env validation (Zod), CORS, cookies, JWT, Pino logger, Multer
│   │   ├── database/                     # Prisma client + idempotent seeders (tests, drills, learning, writing/speaking)
│   │   ├── middlewares/                  # Auth, RBAC, validation, sanitize, rate limiter, upload, error handler
│   │   ├── modules/                      # 12 domain modules (controller, route, service, validation/dto)
│   │   ├── routes/index.ts               # Unified /api/v1 router
│   │   └── shared/                       # Scoring, AI provider, analytics, gamification, audit, auth delivery
│   └── tests/                            # security.test.ts & ielts-workflows.test.ts (node:test)
└── Frontend/
    ├── README.md                         # Frontend architecture & engineering guide
    ├── docs/API_CONTRACTS.md             # REST contract specifications
    ├── public/                           # favicon.svg & 3D hero artwork
    └── src/
        ├── app/                          # Redux store (authSlice, uiSlice) & typed hooks
        ├── components/                   # ui/ (shadcn/Radix), common/, charts/, exam/, forms/, landing/, questions/, tables/
        ├── features/auth/                # AuthBootstrap session initialization
        ├── fixtures/                     # Unauthenticated demo fixtures
        ├── hooks/                        # useAudioRecorder, useCountdown, useToast
        ├── layouts/                      # PublicLayout & DashboardShell
        ├── pages/                        # Public, Auth, Shared Account, User, Admin & Superadmin views
        ├── routes/                       # AppRouter, ProtectedRoute & routeLoaders
        ├── services/api/                 # baseApi + 10 RTK Query service modules
        └── test/                         # 8 Vitest + MSW integration/UI test suites
```

---

## 7. Quick Start, Scripts & Verification

### Prerequisites
- Node.js `>= 20.0.0`
- npm `>= 9.0.0`
- PostgreSQL instance configured in `Backend/.env` (`DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET`)

### Local Setup & Development

```bash
# 1. Install dependencies (root, Backend, Frontend) and generate Prisma client
npm install
npm run setup

# 2. Apply Prisma migrations and seed full IELTS curriculum & fixtures
npm run db:migrate
npm run db:seed

# 3. Start Backend (:3000) and Frontend (:5173) concurrently
npm run dev
```

Open `http://localhost:5173`. In development, all `/api`, `/uploads`, `/health`, and `/ready` requests proxy transparently to `http://localhost:3000`.

### Monorepo Verification Commands

```bash
# Validate Prisma schema syntax
npm run prisma:validate --prefix Backend

# Run Backend checks (Prettier, ESLint, test typecheck, integration/security tests, tsc build)
npm run check --prefix Backend

# Run Frontend checks (tsc --noEmit, ESLint, Vitest 8 suites / 32 tests, Vite production build)
npm run typecheck --prefix Frontend && npm run lint --prefix Frontend && npm run test:frontend && npm run build:frontend

# Run the entire Backend + Frontend verification pipeline together
npm run check
```
