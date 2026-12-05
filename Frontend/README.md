# ScholarBand IELTS — System Architecture & Engineering Guide

> **4-Skill Computer-Delivered IELTS Mock Exam, AI Diagnostic Writing/Speaking Studio & Enterprise Operations Frontend**

Built with **React 18**, **TypeScript**, **Vite**, **Redux Toolkit / RTK Query**, **Tailwind CSS**, **shadcn/ui (Radix UI)**, and **Framer Motion**, engineered to connect over same-origin cookie/Bearer REST contracts with the Node.js + Express + Prisma PostgreSQL backend in `../Backend`.

---

## 1. High-Level System Architecture

```mermaid
flowchart TB
  subgraph Client["Browser Client (ScholarBand Frontend · Vite :5173)"]
    UI["shadcn/ui + Radix Primitives + Google Sans Flex"]
    Router["AppRouter + routeLoaders (Idle/Hover Prefetch + Portal Suspense)"]
    RBAC["ProtectedRoute & PublicOnlyRoute Guards"]
    Exam["ExamWorkspaceShell + QuestionGroupRenderer + TipTap + Audio"]
    State["Redux Store (authSlice + uiSlice) + RTK Query baseApi"]
    Reauth["Single-Flight 401 Refresh Interceptor (baseQueryWithReauth)"]
  end

  subgraph Edge["Same-Origin Dev Proxy / Production Ingress"]
    Proxy["Vite Reverse Proxy (/api, /uploads, /health, /ready)"]
  end

  subgraph Backend["Express REST Backend (:3000)"]
    AuthMod["auth / user / role Modules (RBAC Hierarchy)"]
    ExamMod["tests / attempts / writing / speaking Modules"]
    LearnMod["learning / ops / dashboard Modules"]
    AdminMod["admin / superadmin Governance Modules"]
    Storage["PostgreSQL + Prisma ORM + Local Disk Uploads (/uploads)"]
  end

  UI --> Router
  Router --> RBAC
  RBAC --> Exam
  Exam --> State
  State --> Reauth
  Reauth --> Proxy
  Proxy --> AuthMod
  Proxy --> ExamMod
  Proxy --> LearnMod
  Proxy --> AdminMod
  AuthMod --> Storage
  ExamMod --> Storage
  LearnMod --> Storage
  AdminMod --> Storage
```

### Core Architectural Principles
1. **Strict Server Authority**: Official test grading, band analytics, Writing/Speaking AI evaluation, user entitlements, and RBAC permission boundaries live exclusively on `../Backend`. Client-side scoring utilities (`src/utils/scoring.ts`) are restricted solely to unauthenticated `/demo/*` previews and explicit `Sample Fixture` previews.
2. **Same-Origin Cookie + Bearer Hybrid Auth**: Vite proxies `/api`, `/uploads`, `/health`, and `/ready` to `VITE_BACKEND_ORIGIN` (`http://localhost:3000`) so `HttpOnly` refresh cookies work without cross-site CSRF exposure, while Redux holds short-lived in-memory access state synced with `AuthBootstrap`.
3. **Resilient Multi-Portal Code Splitting**: Every portal (`Public`, `Student /app`, `Admin /admin`, `Superadmin /superadmin`) isolates its lazy-loaded bundles inside `routeLoaders.ts` with idle and hover prefetching plus layout-scoped `<Suspense>` boundaries so sidebars never unmount or freeze during navigation.
4. **Honest Contract Transparency**: Unconnected or failing endpoints never spoof fake success; views render structured shadcn `<Skeleton>` placeholders while loading and surface live API status or retry controls via `EndpointStatusBanner`.

---

## 2. Authentication, Session Bootstrap & Single-Flight Token Refresh

```mermaid
sequenceDiagram
  autonumber
  participant App as App / AuthBootstrap
  participant Store as Redux AuthSlice + RTK Query
  participant Guard as baseQueryWithReauth
  participant API as Backend (/api/v1/auth)

  App->>Store: Dispatch session check on boot
  Store->>API: POST /auth/refresh-token (credentials: include)
  alt Cookie / Refresh Token Valid
    API-->>Store: 200 OK (new accessToken + user profile via /auth/me)
    Store-->>App: isInitialized = true (User Hydrated)
  else Missing / Expired Session
    API-->>Store: 401 Unauthorized
    Store-->>App: clearSession(), isInitialized = true
  end

  Note over Guard,API: Concurrent Request Failure Recovery
  App->>Guard: Request A & Request B -> 401 Unauthorized
  Guard->>Guard: Acquire single refreshInFlight lock
  Guard->>API: POST /auth/refresh-token
  API-->>Guard: 200 OK (fresh token)
  Guard->>App: Replay Request A & Request B once
```

- **State Isolation (`src/app/store/authSlice.ts`)**: Stores authenticated `UserProfile`, `isInitialized`, and optional body-transport tokens cleanly; clears RTK Query cache or session state immediately on logout or failed refresh.
- **No-Refresh Exclusion List (`src/services/api/baseApi.ts`)**: Requests to `/auth/login`, `/auth/register`, `/auth/refresh-token`, `/auth/verify-email`, `/auth/reset-password`, and `/auth/verify-otp` bypass the automatic 401 refresh interceptor to prevent infinite retry loops.
- **Global Cache Tags (`baseApi`)**: Manages invalidation coherently across 30 normalized tag domains (`AuthProfile`, `LoginHistory`, `Users`, `Roles`, `SystemHealth`, `Dashboard`, `Tests`, `TestDetail`, `Questions`, `Categories`, `Attempts`, `Results`, `Writing`, `Speaking`, `StudyPlan`, `Library`, `Grammar`, `Vocabulary`, `AiTutor`, `Typing`, `Leaderboard`, `Achievements`, `Subscriptions`, `Notifications`, `Announcements`, `SupportTickets`, `AdminAnalytics`, `AuditLogs`, `PlatformConfig`).

---

## 3. Portal Topology & Hierarchical RBAC

Access enforcement uses a 5-tier numeric role hierarchy defined in `src/utils/rbac.ts`, mirroring backend authorization middleware:

| Role | Level | Portal Access | Capabilities & Boundaries |
| :--- | :---: | :--- | :--- |
| `SUPER_ADMIN` | `100` | `/app`, `/admin`, `/superadmin` | Full governance, user lifecycle & soft-delete, role changes, billing/payments ledger, system health & audit logs, platform/AI/security settings |
| `ADMIN` | `80` | `/app`, `/admin` | Manage lower roles (`< 80`), full IELTS test & curriculum CRUD, publish/unpublish tests, review AI evaluations, manage announcements & support tickets |
| `MANAGER` | `60` | `/app`, `/admin` | Read-only operational analytics/reports and draft content oversight within Admin Portal |
| `EMPLOYEE` | `40` | `/app` | Student workspace access plus backend-assigned grading/support assistance |
| `USER` | `20` | `/app` | Tests, timed CBT mocks, Writing & Speaking studios, Study Plan, Library, Grammar, Vocabulary, AI Tutor, Leaderboard & Subscriptions |

### Multi-Portal Routing & Navigation Architecture
1. **Shared Chunk Preloader (`src/routes/routeLoaders.ts`)**: Holds a single map of dynamic `import(...)` factories reused by both `React.lazy(...)` in `src/routes/AppRouter.tsx` and prefetch triggers in `src/layouts/DashboardShell.tsx`.
2. **Instant Portal Switching (`src/layouts/DashboardShell.tsx`)**:
   - Schedules idle chunk pre-warming for the active portal (`/app`, `/admin`, or `/superadmin`) after mount.
   - Triggers targeted route module preloading on `onMouseEnter`, `onFocus`, and `onPointerDown` of sidebar `<NavLink>` controls.
   - Wraps `<Outlet />` directly inside `<Suspense key={location.pathname} fallback={<DashboardSkeleton />}>` so headers and navigation sidebars stay mounted seamlessly with instant scroll-to-top reset.
3. **Sibling Route Isolation**: Routes sharing parameterized components (such as `/app/reading` vs `/app/listening` on `TestLibraryPage`, or `/admin/questions` vs `/admin/reading` on `AdminContentManagementPage`) receive explicit React `key` props in `AppRouter.tsx`, internal `useEffect` prop synchronization, and RTK Query `currentData` checks to prevent stale filters or builder panes across transitions.

---

## 4. Core IELTS Domain Engines

```mermaid
flowchart LR
  Config["Test Metadata (Skill, Track, Mode, Duration)"] --> Shell["ExamWorkspaceShell"]
  Shell --> Passage["Split Passage Pane (Highlights + Vocabulary Glossary)"]
  Shell --> Questions["QuestionGroupRenderer (18 Official Formats)"]
  Shell --> Media["AudioPlayer (Listening Transcript + Replay Counter)"]
  Questions --> Progress["useSaveAttemptProgressMutation (Autosave + Flagged State)"]
  Shell --> Submit["useSubmitAttemptMutation -> /results/:attemptId"]
```

### Engine Breakdown
- **Dynamic Question Engine (`src/components/questions/QuestionGroupRenderer.tsx`)**: Renders all 18 IELTS Reading and Listening formats:
  - *Reading*: `MULTIPLE_CHOICE`, `MULTIPLE_SELECTION`, `TRUE_FALSE_NOT_GIVEN`, `YES_NO_NOT_GIVEN`, `MATCHING_HEADINGS`, `MATCHING_INFORMATION`, `MATCHING_FEATURES`, `MATCHING_SENTENCE_ENDINGS`, `SENTENCE_COMPLETION`, `SUMMARY_COMPLETION`, `NOTE_COMPLETION`, `TABLE_COMPLETION`, `FLOW_CHART_COMPLETION`, `DIAGRAM_LABEL_COMPLETION`, `SHORT_ANSWER`, `LIST_SELECTION`.
  - *Listening*: `FORM_COMPLETION`, `MAP_DIAGRAM_LABELLING` (plus shared MCQ/completion types), integrated with `AudioPlayer` (speed control, scrub slider, accent indicator, replay cap in `EXAM` mode).
- **Practice vs. Strict Exam Modes**:
  - `PRACTICE`: Flexible countdown/pause controls, passage text highlights (`yellow` / `mint` / `rose`), bilingual `EN + বাংলা` glossary hints, and unlimited audio replay.
  - `EXAM`: Strict countdown with auto-submit callback on timeout (`useCountdown`), single-play audio enforcement, and locked answer keys until server grading completes.
- **Authoring Pipeline (`src/components/questions/DynamicQuestionBuilder.tsx`)**: Supports live Admin authoring of sections, passages, glossaries, audio uploads (`/admin/media/upload`), question groups, and toggling instantaneously between **Builder**, **Student Preview**, and **Answer Key Preview**.
- **Writing & Speaking Studios (`WritingAndSpeakingPages.tsx`)**:
  - TipTap rich text editor (`RichTextEditor.tsx`) with live word-count threshold pill, saved drafts hydration (**Load into Studio**), criterion-level feedback breakdown, and AI sentence-by-sentence rewriter diff viewer.
  - Browser MediaRecorder hook (`useAudioRecorder.ts` + `AudioRecorder.tsx`) with live waveform capture, countdown, multipart `.webm` upload, transcript log, and multi-turn AI Examiner chat.

---

## 5. Design System, Typography & Loading Architecture

- **Design Tokens & Primitives (`src/index.css`, `src/components/ui/`)**: Built on Tailwind CSS utilities + HSL semantic CSS variables (`--background`, `--foreground`, `--primary`, `--muted`, `--destructive`, `--border`, `--radius`) with Radix UI primitives (`Accordion`, `Avatar`, `Dialog`, `Progress`, `Select`, `Slider`, `Switch`, `Tabs`, `Tooltip`).
- **Typography (`index.html`, `tailwind.config.ts`)**:
  - **UI Sans**: `Google Sans Flex` (`opsz 1..144`, `wght 1..1000`, `font-optical-sizing: auto`)
  - **Academic Reading Serif**: `Source Serif 4`
  - **Numeric & Band Monospace**: `JetBrains Mono`
- **Brand Identity & Hero 3D Stage**:
  - **ScholarBand IELTS Crest (`BrandLogo.tsx`, `public/favicon.svg`)**: Vector crest combining an open Academic passage book, central fountain pen nib, acoustic Listening/Speaking arcs, and Band 9 summit spark.
  - **3D Interactive Hero (`Hero3DStage.tsx`, `LandingPage.tsx`)**: Hardware-accelerated `perspective(1400px)` + `preserve-3d` tilt stage powered by Framer Motion spring physics (`useMotionValue`, `useSpring`, `useTransform`), Z-layered floating telemetry cards, specular cursor sheen, generated 3D clay-style IELTS scholar illustration (`/images/hero-ielts-cartoon-3d.jpg`), and `useReducedMotion()` accessibility fallback.
- **Universal `<Skeleton>` Suite (`src/components/common/PageSkeletons.tsx`)**: Geometry-matched accessible (`role="status"`, `aria-busy="true"`) skeleton presets (`DashboardSkeleton`, `AnalyticsSkeleton`, `CardGridSkeleton`, `ExamWorkspaceSkeleton`, `SplitStudioSkeleton`, `ListRowsSkeleton`, `FormCardSkeleton`, `PricingGridSkeleton`, `StatsGridSkeleton`) wired across every API-fetching view and `DataTable`.

---

## 6. Project Directory Structure

```text
Frontend/
├── index.html                           # Fonts (Google Sans Flex, Source Serif 4, JetBrains Mono) + favicon
├── public/
│   ├── favicon.svg                      # ScholarBand IELTS crest SVG
│   └── images/
│       └── hero-ielts-cartoon-3d.jpg    # 3D clay-style IELTS scholar hero illustration
├── docs/
│   └── API_CONTRACTS.md                 # Frontend ↔ Backend REST contract specifications
└── src/
    ├── main.tsx                         # App entry mounting Provider, AuthBootstrap & ToastContainer
    ├── App.tsx
    ├── index.css                        # Tailwind base layers, HSL tokens & editorial helpers
    ├── app/
    │   ├── hooks/redux.ts               # Typed useAppDispatch & useAppSelector
    │   └── store/
    │       ├── index.ts                 # Redux store configuration
    │       ├── authSlice.ts             # Session state, user profile, roles & token actions
    │       └── uiSlice.ts               # Sidebar collapse, mobile nav, BDT/USD currency & toasts
    ├── components/
    │   ├── charts/AnalyticsCharts.tsx   # Recharts BandTrend, SkillComparisonRadar & WeeklyActivity
    │   ├── common/                      # BrandLogo, Button, Card, Modal, EndpointStatusBanner, PageSkeletons, ToastContainer
    │   ├── exam/                        # ExamWorkspaceShell, AudioPlayer, AudioRecorder
    │   ├── forms/                       # FormFields, RichTextEditor (TipTap)
    │   ├── landing/                     # Hero3DStage, HeroExamWorkbench, ModuleExplorer, LandingVisualBento
    │   ├── questions/                   # DynamicQuestionBuilder, QuestionGroupRenderer (18 formats)
    │   ├── tables/DataTable.tsx         # Sortable, filterable, paginated table with skeleton state
    │   └── ui/                          # 21 shadcn/ui + Radix primitives
    ├── constants/
    │   ├── app.ts                       # APP_NAME, API_BASE_URL, QUESTION_TYPE_LABELS, disclaimers
    │   └── navigation.ts                # USER_NAV_GROUPS, ADMIN_NAV_GROUPS, SUPERADMIN_NAV_GROUPS
    ├── features/auth/AuthBootstrap.tsx  # Initial session hydration on mount
    ├── fixtures/publicDemoData.ts       # Unauthenticated /demo/* fixtures & sample previews
    ├── hooks/                           # useAudioRecorder, useCountdown, useToast
    ├── layouts/                         # PublicLayout, DashboardShell (scoped Suspense + prefetch)
    ├── pages/
    │   ├── public/                      # LandingPage, DemoPages, PricingAndLegalPages
    │   ├── auth/AuthPages.tsx           # Login, Register, Verify Email, OTP, Forgot/Reset Password
    │   ├── shared/AccountPages.tsx      # Profile, Avatar Upload, Password Change, Sessions, Delete Account
    │   ├── user/                        # Overview/Analytics/Results, TestLibrary/Exam, Writing/Speaking, LearningTools, Community/Subscription
    │   ├── admin/                       # AdminDashboard & Content, AdminUsersPage, AdminCurriculum & Ops
    │   └── superadmin/                  # SuperadminDashboard & Roles, SuperadminGovernance (Audit, Monitoring, Payments, Config)
    ├── routes/
    │   ├── AppRouter.tsx                # 3-portal Route tree with explicit keys
    │   ├── ProtectedRoute.tsx           # Auth & hierarchical role guards
    │   └── routeLoaders.ts              # Shared lazy loaders + idle/hover chunk prefetcher
    ├── services/api/                    # baseApi + 10 RTK Query slices (auth, users, roles, tests, writing, speaking, learning, dashboard, platformOps, system)
    ├── types/                           # api.types.ts, auth.types.ts, ielts.types.ts
    ├── utils/                           # apiError, format, rbac, sanitize (DOMPurify), scoring
    └── test/                            # 8 Vitest + MSW integration/UI test suites (32 tests)
```

---

## 7. API Layer Modules & Backend Pairing

| RTK Query Module (`src/services/api/`) | Connected Backend Routes (`/api/v1`) | Primary Feature Consumer |
| :--- | :--- | :--- |
| `authApi.ts` | `/auth/login`, `/register`, `/logout`, `/refresh-token`, `/me`, `/profile`, `/login-history`, `/change-password` | `AuthBootstrap`, `AuthPages`, `AccountPages` |
| `usersApi.ts` | `/users` (CRUD, role assignment, status toggle, soft delete) | `AdminUsersPage`, Admin & Superadmin Dashboards |
| `rolesApi.ts` | `/roles`, `/superadmin/permissions`, `/superadmin/permissions/:role` | `RolePermissionPage`, `AdminUsersPage` |
| `testsApi.ts` | `/tests`, `/categories`, `/question-types`, `/attempts/*`, `/results/*`, `/admin/tests/*`, `/admin/media/upload` | `TestLibraryPage`, `ExamSessionPage`, `AdminContentManagementPage`, `UserResultsPage` |
| `writingApi.ts` | `/writing/prompts`, `/writing/drafts`, `/writing/evaluate`, `/writing/rewrite`, `/writing/submissions`, `/admin/writing/*` | `UserWritingPage`, `AiRewriterPage`, `AdminWritingManagementPage` |
| `speakingApi.ts` | `/speaking/topics`, `/speaking/evaluate` (multipart), `/speaking/ai-examiner/turn`, `/speaking/attempts`, `/admin/speaking/topics` | `UserSpeakingPage`, `AdminSpeakingManagementPage` |
| `learningApi.ts` | `/study-plan/*`, `/library/lessons`, `/grammar/lessons`, `/vocabulary`, `/ai-tutor/*`, `/typing/sessions`, `/admin/library|grammar|vocabulary` | `LearningToolsPages`, `AdminCurriculumAndOpsPages` |
| `dashboardApi.ts` | `/dashboard/overview`, `/analytics/me`, `/admin/analytics/overview`, `/admin/reports`, `/admin/ai-evaluations`, `/superadmin/analytics` | `UserOverviewPage`, `UserAnalyticsPage`, `AdminDashboardPage`, `AdminOperationsHubPage`, `AdminAiEvaluationManagementPage` |
| `platformOpsApi.ts` | `/leaderboard`, `/achievements`, `/subscriptions/*`, `/notifications/*`, `/announcements`, `/admin/support/tickets`, `/superadmin/payments` | `CommunityAndAccountPages`, `PublicPricingPage`, `AdminCurriculumAndOpsPages`, `SuperadminGovernancePages` |
| `systemApi.ts` | `/health`, `/ready`, `/superadmin/audit-logs`, `/superadmin/activity-history`, `/superadmin/settings/platform|ai|security` | `SuperadminMonitoringAndAuditPage`, `SuperadminGovernanceSettingsPage`, `SuperadminIntegrationsPage` |

See [docs/API_CONTRACTS.md](./docs/API_CONTRACTS.md) for payload schemas and response envelopes.

---

## 8. Configuration & Local Development

### Prerequisites
- Node.js 20+
- npm 9+
- Running PostgreSQL + Express backend from `../Backend` (`http://localhost:3000`)

### Environment Variables
Copy `.env.example` to `.env.local` if you need to override defaults:

```bash
cp .env.example .env.local
```

- `VITE_BACKEND_ORIGIN=http://localhost:3000` — Vite dev proxy target for `/api`, `/uploads`, `/health`, `/ready`
- `VITE_API_BASE_URL=/api/v1` — RTK Query base URL (keep `/api/v1` for same-origin cookie auth in development)
- `VITE_ASSET_BASE_URL=` — Optional CDN or backend origin prefix for uploaded media assets
- `VITE_APP_NAME=ScholarBand IELTS` — Optional display title override

### Running Locally
1. Start PostgreSQL, run migrations/seeds, and boot the Backend in `../Backend`:
   ```bash
   cd ../Backend
   npm ci
   npm run prisma:generate
   npm run prisma:migrate
   npm run seed
   npm run dev
   ```
2. Start the Frontend dev server in `./Frontend`:
   ```bash
   cd ../Frontend
   npm install
   npm run dev
   ```
   Open `http://localhost:5173`. (Alternatively, run `npm run dev` from the repository root to start both services concurrently.)

---

## 9. Testing, Verification & Quality Gates

All test suites run deterministically via **Vitest** (`jsdom`) and **Mock Service Worker (MSW)** without mutating PostgreSQL:

| Test File (`src/test/`) | Coverage Focus |
| :--- | :--- |
| `utils.test.ts` | Band rounding, scoring math, RBAC hierarchy predicates, formatting utilities |
| `questionEngine.test.tsx` | `ExamWorkspaceShell` split pane, practice/exam modes, admin answer key preview |
| `adminBuilder.test.tsx` | `DynamicQuestionBuilder` authoring groups & live previews |
| `authAndRbacIntegration.test.tsx` | Login redirect, role guard blocking, 404 banner resilience, 401 refresh recovery |
| `workflowsE2E.test.tsx` | Landing workflows, Reading demo submission, Admin directory, Superadmin `/health` & `/ready` probes |
| `shadcnUi.test.tsx` | Radix Tabs, Sliders, Accordion, DataTable selection/sort, BrandLogo, Hero3DStage & 3D hero artwork |
| `sidebarNavigation.test.tsx` | State isolation & clean route resets across User & Admin sidebar navigation |
| `skeletonAndRichData.test.tsx` | Accessible `<Skeleton>` loaders under delayed MSW responses, Writing/Typing history, Admin AI/Reports & Superadmin Payments |

### Verification Commands

```bash
# TypeScript strict check
npm run typecheck

# ESLint checks across src/**/*.{ts,tsx}
npm run lint

# Vitest unit & MSW integration suite (8 files, 32 tests)
npm test

# Production TypeScript compile + Vite bundle
npm run build
```

Or run full monorepo verification from the repository root:

```bash
npm run check
```
