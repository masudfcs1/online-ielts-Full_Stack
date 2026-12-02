import { baseApi } from './baseApi';
import type { IApiResponse } from '@/types/api.types';
import type {
  AdminAiEvaluationsResponse,
  AdminAnalyticsOverview,
  UserDashboardSummary,
} from '@/types/ielts.types';

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUserDashboard: builder.query<IApiResponse<UserDashboardSummary>, void>({
      query: () => '/dashboard/overview',
      providesTags: ['Dashboard'],
    }),
    getUserAnalytics: builder.query<
      IApiResponse<UserDashboardSummary>,
      { range?: '7d' | '30d' | '90d' | 'all'; track?: 'ACADEMIC' | 'GENERAL_TRAINING' } | void
    >({
      query: (params) => ({
        url: '/analytics/me',
        params: params || undefined,
      }),
      providesTags: ['Dashboard'],
    }),
    getAdminDashboardAnalytics: builder.query<IApiResponse<AdminAnalyticsOverview>, void>({
      query: () => '/admin/analytics/overview',
      providesTags: ['AdminAnalytics'],
    }),
    getAdminReports: builder.query<IApiResponse<AdminAnalyticsOverview>, void>({
      query: () => '/admin/reports',
      providesTags: ['AdminAnalytics'],
    }),
    getAdminAiEvaluations: builder.query<IApiResponse<AdminAiEvaluationsResponse>, void>({
      query: () => '/admin/ai-evaluations',
      providesTags: ['AdminAnalytics'],
    }),
    getSuperadminAnalytics: builder.query<
      IApiResponse<AdminAnalyticsOverview & { revenueBdt30d: number; apiLatencyMs: number }>,
      void
    >({
      query: () => '/superadmin/analytics',
      providesTags: ['AdminAnalytics'],
    }),
  }),
});

export const {
  useGetUserDashboardQuery,
  useGetUserAnalyticsQuery,
  useGetAdminDashboardAnalyticsQuery,
  useGetAdminReportsQuery,
  useGetAdminAiEvaluationsQuery,
  useGetSuperadminAnalyticsQuery,
} = dashboardApi;
