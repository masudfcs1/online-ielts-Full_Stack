import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { setupServer } from 'msw/node';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import { baseApi } from '@/services/api/baseApi';
import authReducer, { setCredentials } from '@/app/store/authSlice';
import uiReducer from '@/app/store/uiSlice';
import {
  CardGridSkeleton,
  DashboardSkeleton,
  ExamWorkspaceSkeleton,
  SplitStudioSkeleton,
} from '@/components/common';
import { UserOverviewPage } from '@/pages/user/UserDashboardPages';
import { TestLibraryPage } from '@/pages/user/TestLibraryAndExamPages';
import { UserWritingPage } from '@/pages/user/WritingAndSpeakingPages';
import { TypingPracticePage } from '@/pages/user/LearningToolsPages';
import {
  AdminAiEvaluationManagementPage,
  AdminOperationsHubPage,
} from '@/pages/admin/AdminCurriculumAndOpsPages';
import { SuperadminPricingAndPaymentsPage } from '@/pages/superadmin/SuperadminGovernancePages';
import {
  DEMO_READING_TEST,
  DEMO_WRITING_PROMPTS,
  SAMPLE_DASHBOARD_SUMMARY,
} from '@/fixtures/publicDemoData';
import type { UserProfile } from '@/types/auth.types';

const mockUser: UserProfile = {
  id: 1,
  uuid: 'user-uuid-1',
  name: 'Tariq Ahmed',
  username: 'tariq_ielts',
  email: 'tariq@example.com',
  phone: null,
  avatar: null,
  role: 'SUPER_ADMIN',
  status: 'ACTIVE',
  provider: 'LOCAL',
  isVerified: true,
  lastLogin: null,
  loginCount: 3,
  createdAt: '2026-11-01T00:00:00.000Z',
  updatedAt: '2026-11-01T00:00:00.000Z',
};

const server = setupServer(
  http.get('*/api/v1/dashboard/overview', async () => {
    await delay(120);
    return HttpResponse.json({
      success: true,
      data: SAMPLE_DASHBOARD_SUMMARY,
    });
  }),
  http.get('*/api/v1/tests', async () => {
    await delay(120);
    return HttpResponse.json({
      success: true,
      data: [DEMO_READING_TEST],
    });
  }),
  http.get('*/api/v1/writing/prompts', () => {
    return HttpResponse.json({
      success: true,
      data: DEMO_WRITING_PROMPTS,
    });
  }),
  http.get('*/api/v1/writing/submissions', () => {
    return HttpResponse.json({
      success: true,
      data: [
        {
          id: 'sub-1',
          promptId: DEMO_WRITING_PROMPTS[0].id,
          promptTitle: DEMO_WRITING_PROMPTS[0].title,
          taskType: 'TASK_2',
          track: 'ACADEMIC',
          contentHtml: '<p>Public rail investment dramatically transforms urban air quality.</p>',
          plainText: 'Public rail investment dramatically transforms urban air quality.',
          wordCount: 8,
          status: 'EVALUATED',
          durationSeconds: 180,
          createdAt: '2026-11-28T10:00:00.000Z',
          updatedAt: '2026-11-28T10:05:00.000Z',
        },
      ],
    });
  }),
  http.get('*/api/v1/typing/sessions', () => {
    return HttpResponse.json({
      success: true,
      data: [
        {
          id: 'typ-1',
          promptTitle: 'IELTS Typing Prompt #1',
          wpm: 72,
          accuracyPercent: 98,
          durationSeconds: 45,
          wordCount: 54,
          createdAt: '2026-11-29T09:00:00.000Z',
        },
      ],
    });
  }),
  http.get('*/api/v1/admin/ai-evaluations', () => {
    return HttpResponse.json({
      success: true,
      data: {
        summary: {
          totalEvaluations: 14,
          writingEvaluations: 9,
          speakingEvaluations: 5,
          averageEstimatedBand: 7.4,
          completedCount: 14,
        },
        evaluations: [
          {
            id: 'eval-1',
            userName: 'Nadia Islam',
            userEmail: 'nadia@example.com',
            module: 'WRITING',
            overallEstimatedBand: 7.5,
            status: 'COMPLETED',
            provider: 'gemini',
            model: 'gemini-2.5-pro',
            createdAt: '2026-11-29T12:00:00.000Z',
          },
        ],
      },
    });
  }),
  http.get('*/api/v1/admin/reports', () => {
    return HttpResponse.json({
      success: true,
      data: {
        totalUsers: 48,
        activeUsers: 44,
        newRegistrations30d: 12,
        totalAttempts: 120,
        completedMockTests: 19,
        readingAttempts: 65,
        listeningAttempts: 55,
        writingSubmissions: 31,
        speakingSubmissions: 22,
        publishedTests: 16,
        activeSubscriptions: 9,
      },
    });
  }),
  http.get('*/api/v1/superadmin/payments', () => {
    return HttpResponse.json({
      success: true,
      data: {
        summary: {
          totalTransactions: 1,
          paidCount: 1,
          totalRevenueBdt: 1790,
          gateways: [{ provider: 'bKash', status: 'CONFIGURED', currency: 'BDT' }],
        },
        transactions: [
          {
            id: 'pay-1',
            reference: 'BKASH-TX-9981',
            userName: 'Nadia Islam',
            userEmail: 'nadia@example.com',
            planCode: 'PREMIUM',
            planName: '3-Month Band Boost Pro',
            amount: 1790,
            currency: 'BDT',
            provider: 'bKash',
            status: 'COMPLETED',
            createdAt: '2026-11-29T14:00:00.000Z',
          },
        ],
      },
    });
  })
);

beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function createStore() {
  const store = configureStore({
    reducer: {
      auth: authReducer,
      ui: uiReducer,
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (getDefault) => getDefault().concat(baseApi.middleware),
  });
  store.dispatch(setCredentials({ user: mockUser }));
  return store;
}

describe('Universal shadcn skeletons and enriched API views', () => {
  it('renders accessible PageSkeletons presets', () => {
    render(
      <div>
        <DashboardSkeleton />
        <CardGridSkeleton count={2} />
        <ExamWorkspaceSkeleton />
        <SplitStudioSkeleton />
      </div>
    );

    expect(screen.getByRole('status', { name: 'Loading dashboard overview' })).toHaveAttribute(
      'aria-busy',
      'true'
    );
    expect(screen.getByRole('status', { name: 'Loading cards' })).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Loading exam workspace' })).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Loading studio' })).toBeInTheDocument();
  });

  it('shows DashboardSkeleton before resolving UserOverviewPage data', async () => {
    const store = createStore();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <UserOverviewPage />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByRole('status', { name: 'Loading dashboard overview' })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Weekly XP Goal')).toBeInTheDocument();
      expect(screen.getByText('Weak Question Type Diagnostics')).toBeInTheDocument();
    });
  });

  it('shows CardGridSkeleton before resolving TestLibraryPage data', async () => {
    const store = createStore();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <TestLibraryPage
            title="Practice Tests"
            subtitle="All modules"
          />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByRole('status', { name: 'Loading cards' })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(DEMO_READING_TEST.title)).toBeInTheDocument();
    });
  });

  it('renders Writing submissions and loads draft into editor studio', async () => {
    const user = userEvent.setup();
    const store = createStore();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <UserWritingPage />
        </MemoryRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/My Writing Submissions & Saved Drafts/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Load into Studio' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Load into Studio' }));
    await waitFor(() => {
      expect(screen.getByText(/8 \/ 250\+ words/i)).toBeInTheDocument();
    });
  });

  it('renders TypingPracticePage session history and personal best stats', async () => {
    const store = createStore();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <TypingPracticePage />
        </MemoryRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('IELTS Typing Prompt #1')).toBeInTheDocument();
      expect(screen.getByText('72 WPM')).toBeInTheDocument();
    });
  });

  it('renders live Admin AI Evaluations, Admin Reports, and Superadmin Payments views', async () => {
    const store = createStore();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <AdminAiEvaluationManagementPage />
          <AdminOperationsHubPage section="reports" />
          <SuperadminPricingAndPaymentsPage mode="payments" />
        </MemoryRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('7.4')).toBeInTheDocument();
      expect(screen.getByText('gemini · gemini-2.5-pro')).toBeInTheDocument();
      expect(screen.getByText('48')).toBeInTheDocument();
      expect(screen.getByText('BKASH-TX-9981')).toBeInTheDocument();
    });
  });
});
