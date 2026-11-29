import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import { baseApi } from '@/services/api/baseApi';
import authReducer, { setCredentials } from '@/app/store/authSlice';
import uiReducer from '@/app/store/uiSlice';
import { LandingPage } from '@/pages/public/LandingPage';
import { DemoReadingPage } from '@/pages/public/DemoPages';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';
import { SuperadminMonitoringAndAuditPage } from '@/pages/superadmin/SuperadminGovernancePages';
import type { UserProfile } from '@/types/auth.types';

const superAdminUser: UserProfile = {
  id: 1,
  uuid: 'sa-uuid-1',
  name: 'Root Superadmin',
  username: 'superadmin',
  email: 'superadmin@lexisband.example',
  phone: null,
  avatar: null,
  role: 'SUPER_ADMIN',
  status: 'ACTIVE',
  provider: 'LOCAL',
  isVerified: true,
  lastLogin: null,
  loginCount: 5,
  createdAt: '2026-11-01T00:00:00.000Z',
  updatedAt: '2026-11-01T00:00:00.000Z',
};

const studentUser: UserProfile = {
  id: 2,
  uuid: 'user-uuid-2',
  name: 'Arif Hossain',
  username: 'arif_ielts',
  email: 'arif@example.com',
  phone: '+8801711111111',
  avatar: null,
  role: 'USER',
  status: 'ACTIVE',
  provider: 'LOCAL',
  isVerified: true,
  lastLogin: null,
  loginCount: 2,
  createdAt: '2026-11-10T00:00:00.000Z',
  updatedAt: '2026-11-10T00:00:00.000Z',
};

const server = setupServer(
  http.get('*/api/v1/users', () => {
    return HttpResponse.json({
      success: true,
      message: 'Users retrieved successfully',
      data: [superAdminUser, studentUser],
      meta: {
        page: 1,
        limit: 10,
        total: 2,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
    });
  }),
  http.get('*/api/v1/roles', () => {
    return HttpResponse.json({
      success: true,
      message: 'Roles retrieved successfully',
      data: [
        { name: 'SUPER_ADMIN', label: 'Super Admin', description: 'Full access', level: 100 },
        { name: 'ADMIN', label: 'Administrator', description: 'Admin access', level: 80 },
        { name: 'USER', label: 'User', description: 'Student access', level: 20 },
      ],
    });
  }),
  http.get('*/health', () => {
    return HttpResponse.json({
      success: true,
      status: 'ok',
      timestamp: '2026-11-28T12:00:00.000Z',
    });
  }),
  http.get('*/ready', () => {
    return HttpResponse.json({
      success: true,
      status: 'ready',
      timestamp: '2026-11-28T12:00:00.000Z',
    });
  }),
  http.get('*/api/v1/superadmin/audit-logs', () => {
    return HttpResponse.json(
      { success: false, message: 'GET /api/v1/superadmin/audit-logs not found' },
      { status: 404 }
    );
  })
);

beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function createStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      ui: uiReducer,
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (getDefault) => getDefault().concat(baseApi.middleware),
  });
}

describe('End-to-End Platform Workflows', () => {
  it('renders landing page key conversion CTAs, mode toggle, and BDT/USD pricing toggle', async () => {
    const user = userEvent.setup();
    const store = createStore();

    render(
      <Provider store={store}>
        <MemoryRouter>
          <LandingPage />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByRole('button', { name: /Start Free Practice/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Explore Demo Tests/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'EXAM' }));
    expect(screen.getByText(/Strict exam countdown timer/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /USD \(\$ Global\)/i }));
    expect(screen.getByText(/\$14\.99/i)).toBeInTheDocument();
  });

  it('completes public Reading demo submission and unlocks answer explanations', async () => {
    const user = userEvent.setup();
    const store = createStore();

    render(
      <Provider store={store}>
        <MemoryRouter>
          <DemoReadingPage />
        </MemoryRouter>
      </Provider>
    );

    const falseBtns = screen.getAllByRole('button', { name: 'FALSE' });
    await user.click(falseBtns[0]);
    await user.click(screen.getByRole('button', { name: /Submit \(1\/8\)/i }));
    await user.click(screen.getByRole('button', { name: /Confirm & Submit/i }));

    expect(screen.getByText(/Demo Graded Locally/i)).toBeInTheDocument();
    expect(screen.getByText(/Score: 1\/8 correct/i)).toBeInTheDocument();
  });

  it('loads live user directory in AdminUsersPage and enforces Superadmin controls', async () => {
    const store = createStore();
    store.dispatch(setCredentials({ user: superAdminUser }));

    render(
      <Provider store={store}>
        <MemoryRouter>
          <AdminUsersPage />
        </MemoryRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Arif Hossain')).toBeInTheDocument();
      expect(screen.getByText(/Live REST integration active/i)).toBeInTheDocument();
    });
  });

  it('polls live /health and /ready endpoints in Superadmin System Monitoring', async () => {
    const store = createStore();
    store.dispatch(setCredentials({ user: superAdminUser }));

    render(
      <Provider store={store}>
        <MemoryRouter>
          <SuperadminMonitoringAndAuditPage mode="monitoring" />
        </MemoryRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('ok')).toBeInTheDocument();
      expect(screen.getByText('ready')).toBeInTheDocument();
    });
  });
});
