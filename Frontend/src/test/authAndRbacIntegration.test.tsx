import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { baseApi } from '@/services/api/baseApi';
import authReducer, { setCredentials } from '@/app/store/authSlice';
import uiReducer from '@/app/store/uiSlice';
import { LoginPage } from '@/pages/auth/AuthPages';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { TestLibraryPage } from '@/pages/user/TestLibraryAndExamPages';
import type { UserProfile } from '@/types/auth.types';

const mockUser: UserProfile = {
  id: 7,
  uuid: 'user-uuid-7',
  name: 'Nadia Islam',
  username: 'nadia_7',
  email: 'nadia@example.com',
  phone: '+8801712345678',
  avatar: null,
  role: 'USER',
  status: 'ACTIVE',
  provider: 'LOCAL',
  isVerified: true,
  lastLogin: null,
  loginCount: 1,
  createdAt: '2026-11-01T00:00:00.000Z',
  updatedAt: '2026-11-01T00:00:00.000Z',
};

let refreshAttempted = false;

const server = setupServer(
  http.post('*/api/v1/auth/login', async () => {
    return HttpResponse.json({
      success: true,
      message: 'Login successful',
      data: { user: mockUser },
    });
  }),
  http.post('*/api/v1/auth/refresh-token', async () => {
    refreshAttempted = true;
    return HttpResponse.json({
      success: true,
      message: 'Token refreshed',
      data: {},
    });
  }),
  http.get('*/api/v1/tests', async () => {
    return HttpResponse.json(
      { success: false, message: 'GET /api/v1/tests not found' },
      { status: 404 }
    );
  })
);

beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }));
afterEach(() => {
  server.resetHandlers();
  refreshAttempted = false;
});
afterAll(() => server.close());

function createTestStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      ui: uiReducer,
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (getDefault) => getDefault().concat(baseApi.middleware),
  });
}

describe('Auth, RBAC Guards & Honest Missing Endpoint Behavior', () => {
  it('logs in via POST /api/v1/auth/login and redirects USER to /app', async () => {
    const user = userEvent.setup();
    const store = createTestStore();

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/app" element={<div>Student Workspace Landed</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    await user.type(screen.getByLabelText(/Email Address/i), 'nadia@example.com');
    await user.type(screen.getByPlaceholderText(/Enter your password/i), 'Strong!Pass1');
    await user.click(screen.getByRole('button', { name: /Sign In/i }));

    await waitFor(() => {
      expect(screen.getByText('Student Workspace Landed')).toBeInTheDocument();
    });
    expect(store.getState().auth.user?.email).toBe('nadia@example.com');
  });

  it('blocks USER role from accessing /admin and /superadmin routes', () => {
    const store = createTestStore();
    store.dispatch(setCredentials({ user: mockUser }));

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/superadmin']}>
          <Routes>
            <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
              <Route path="/superadmin" element={<div>Secret Superadmin</div>} />
            </Route>
            <Route path="/app" element={<div>Redirected Home</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(screen.queryByText('Secret Superadmin')).not.toBeInTheDocument();
    expect(screen.getByText('Redirected Home')).toBeInTheDocument();
  });

  it('transparently reports 404 missing backend endpoint and allows sample fixture toggle', async () => {
    const user = userEvent.setup();
    const store = createTestStore();
    store.dispatch(setCredentials({ user: mockUser }));

    render(
      <Provider store={store}>
        <MemoryRouter>
          <TestLibraryPage title="Practice Tests" subtitle="Browse tests" />
        </MemoryRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Backend Endpoint Pending Implementation/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Preview Sample Fixture/i }));
    expect(screen.getByText(/Urban Microclimates/i)).toBeInTheDocument();
  });

  it('retries failed 401 request after refreshing session via /auth/refresh-token', async () => {
    let calls = 0;
    server.use(
      http.get('*/api/v1/tests', () => {
        calls += 1;
        if (calls === 1) {
          return HttpResponse.json({ success: false, message: 'Token expired' }, { status: 401 });
        }
        return HttpResponse.json({ success: true, message: 'OK', data: [] });
      })
    );

    const store = createTestStore();
    store.dispatch(setCredentials({ user: mockUser }));

    render(
      <Provider store={store}>
        <MemoryRouter>
          <TestLibraryPage title="Practice Tests" subtitle="Browse tests" />
        </MemoryRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(refreshAttempted).toBe(true);
      expect(calls).toBe(2);
    });
  });
});
