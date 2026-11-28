import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { API_BASE_URL } from '@/constants/app';
import { clearSession, setTokens } from '@/app/store/authSlice';
import type { IApiResponse } from '@/types/api.types';

interface AuthSliceAccess {
  auth?: {
    accessToken: string | null;
    refreshToken: string | null;
  };
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as AuthSliceAccess;
    const token = state.auth?.accessToken;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    const requestId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `req-${Date.now()}`;
    headers.set('X-Request-Id', requestId);
    return headers;
  },
});

let refreshInFlight: Promise<boolean> | null = null;

const AUTH_NO_REFRESH_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh-token',
  '/auth/verify-email',
  '/auth/reset-password',
  '/auth/verify-otp',
];

const isAuthNoRefreshRequest = (args: string | FetchArgs): boolean => {
  const url = typeof args === 'string' ? args : args.url;
  return AUTH_NO_REFRESH_PATHS.some((path) => url.startsWith(path));
};

export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status === 401 && !isAuthNoRefreshRequest(args)) {
    if (!refreshInFlight) {
      refreshInFlight = (async () => {
        const state = api.getState() as AuthSliceAccess;
        const refreshToken = state.auth?.refreshToken;
        const refreshResult = await rawBaseQuery(
          {
            url: '/auth/refresh-token',
            method: 'POST',
            body: refreshToken ? { refreshToken } : {},
          },
          api,
          extraOptions
        );

        if (refreshResult.data) {
          const payload = refreshResult.data as IApiResponse<{
            accessToken?: string;
            refreshToken?: string;
          }>;
          if (payload.data?.accessToken || payload.data?.refreshToken) {
            api.dispatch(setTokens(payload.data));
          }
          return true;
        }
        api.dispatch(clearSession());
        return false;
      })().finally(() => {
        refreshInFlight = null;
      });
    }

    const refreshed = await refreshInFlight;
    if (refreshed) {
      result = await rawBaseQuery(args, api, extraOptions);
    }
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'AuthProfile',
    'LoginHistory',
    'Users',
    'Roles',
    'SystemHealth',
    'Dashboard',
    'Tests',
    'TestDetail',
    'Questions',
    'Categories',
    'Attempts',
    'Results',
    'Writing',
    'Speaking',
    'StudyPlan',
    'Library',
    'Grammar',
    'Vocabulary',
    'AiTutor',
    'Typing',
    'Leaderboard',
    'Achievements',
    'Subscriptions',
    'Notifications',
    'Announcements',
    'SupportTickets',
    'AdminAnalytics',
    'AuditLogs',
    'PlatformConfig',
  ],
  endpoints: () => ({}),
});
