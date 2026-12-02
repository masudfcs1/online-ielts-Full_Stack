import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import authReducer, { setCredentials } from '@/app/store/authSlice';
import uiReducer from '@/app/store/uiSlice';
import { baseApi } from '@/services/api/baseApi';
import { DashboardShell } from '@/layouts/DashboardShell';
import { ADMIN_NAV_GROUPS, USER_NAV_GROUPS } from '@/constants/navigation';
import { TestLibraryPage } from '@/pages/user/TestLibraryAndExamPages';
import { AdminContentManagementPage } from '@/pages/admin/AdminDashboardAndContentPages';
import { AdminOperationsHubPage } from '@/pages/admin/AdminCurriculumAndOpsPages';
import { DEMO_LISTENING_TEST, DEMO_READING_TEST } from '@/fixtures/publicDemoData';
import type { UserProfile } from '@/types/auth.types';

const adminUser: UserProfile = {
  id: 1,
  uuid: 'admin-uuid-1',
  name: 'Nadia Rahman',
  username: 'nadia_admin',
  email: 'nadia@scholarband.example',
  phone: null,
  avatar: null,
  role: 'ADMIN',
  status: 'ACTIVE',
  provider: 'LOCAL',
  isVerified: true,
  lastLogin: null,
  loginCount: 4,
  createdAt: '2026-11-01T00:00:00.000Z',
  updatedAt: '2026-11-01T00:00:00.000Z',
};

const server = setupServer(
  http.get('*/api/v1/tests', ({ request }) => {
    const url = new URL(request.url);
    const skill = url.searchParams.get('skill');
    const tests =
      skill === 'LISTENING'
        ? [DEMO_LISTENING_TEST]
        : skill === 'READING'
          ? [DEMO_READING_TEST]
          : [DEMO_READING_TEST, DEMO_LISTENING_TEST];
    return HttpResponse.json({
      success: true,
      data: tests,
    });
  }),
  http.get('*/api/v1/categories', () => {
    return HttpResponse.json({ success: true, data: [] });
  }),
  http.get('*/api/v1/admin/reports', () => {
    return HttpResponse.json({
      success: true,
      data: {
        totalUsers: 20,
        activeUsers: 18,
        newRegistrations30d: 4,
        totalAttempts: 35,
        completedMockTests: 6,
        readingAttempts: 20,
        listeningAttempts: 15,
        writingSubmissions: 10,
        speakingSubmissions: 8,
        publishedTests: 12,
        activeSubscriptions: 5,
      },
    });
  }),
  http.get('*/api/v1/admin/support/tickets', () => {
    return HttpResponse.json({
      success: true,
      data: [
        {
          id: 't-1',
          subject: 'Audio replay clarification',
          category: 'Exam',
          message: 'How does replay limit work?',
          status: 'OPEN',
          priority: 'HIGH',
          userEmail: 'student@example.com',
          createdAt: '2026-11-28T10:00:00.000Z',
          updatedAt: '2026-11-28T10:00:00.000Z',
        },
      ],
    });
  }),
  http.get('*/api/v1/announcements', () => {
    return HttpResponse.json({
      success: true,
      data: [
        {
          id: 'ann-1',
          title: 'Mock Exam Window Open',
          message: 'Weekly Band 8 mock exam live now.',
          audience: 'ALL',
          severity: 'INFO',
          isActive: true,
          startsAt: '2026-11-28T10:00:00.000Z',
          createdAt: '2026-11-28T10:00:00.000Z',
        },
      ],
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
  store.dispatch(setCredentials({ user: adminUser }));
  return store;
}

describe('Sidebar Navigation State Isolation & Route Switching', () => {
  it('switches immediately between Reading and Listening sidebar routes without keeping stale filter state', async () => {
    const user = userEvent.setup();
    const store = createStore();

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/app/reading']}>
          <Routes>
            <Route
              path="/app"
              element={
                <DashboardShell
                  panelTitle="Student Portal"
                  panelTone="brand"
                  navGroups={USER_NAV_GROUPS}
                  profilePath="/app/profile"
                />
              }
            >
              <Route
                path="reading"
                element={
                  <TestLibraryPage
                    key="user-reading"
                    title="IELTS Reading"
                    subtitle="Reading practice"
                    defaultSkill="READING"
                  />
                }
              />
              <Route
                path="listening"
                element={
                  <TestLibraryPage
                    key="user-listening"
                    title="IELTS Listening"
                    subtitle="Listening practice"
                    defaultSkill="LISTENING"
                  />
                }
              />
            </Route>
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(DEMO_READING_TEST.title)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('link', { name: 'Listening' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'IELTS Listening' })).toBeInTheDocument();
      expect(screen.getByText(DEMO_LISTENING_TEST.title)).toBeInTheDocument();
    });
  });

  it('switches cleanly between Admin Question Builder, Reading Management, Reports, and Support', async () => {
    const user = userEvent.setup();
    const store = createStore();

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/admin/questions']}>
          <Routes>
            <Route
              path="/admin"
              element={
                <DashboardShell
                  panelTitle="Admin Content & Ops"
                  panelTone="mint"
                  navGroups={ADMIN_NAV_GROUPS}
                  profilePath="/admin/profile"
                />
              }
            >
              <Route
                path="questions"
                element={
                  <AdminContentManagementPage
                    key="admin-questions"
                    title="Dynamic Question Management"
                    subtitle="Builder"
                    openBuilderInitially
                  />
                }
              />
              <Route
                path="reading"
                element={
                  <AdminContentManagementPage
                    key="admin-reading"
                    title="Reading Management"
                    subtitle="Reading tests"
                    filterSkill="READING"
                  />
                }
              />
              <Route
                path="reports"
                element={<AdminOperationsHubPage key="admin-reports" section="reports" />}
              />
              <Route
                path="support"
                element={<AdminOperationsHubPage key="admin-support" section="support" />}
              />
            </Route>
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Dynamic Question Management' })
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole('link', { name: 'Reading Management' }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Reading Management' })).toBeInTheDocument();
      expect(screen.getByText(DEMO_READING_TEST.title)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('link', { name: 'Reports & Analytics' }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Admin Reports & Analytics' })
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole('link', { name: 'Support Management' }));
    await waitFor(() => {
      expect(screen.getByText('Audio replay clarification')).toBeInTheDocument();
    });
  });
});
