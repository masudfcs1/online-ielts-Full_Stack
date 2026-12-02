import { baseApi } from './baseApi';
import type { IApiResponse } from '@/types/api.types';
import type {
  AchievementBadge,
  AnnouncementItem,
  LeaderboardEntry,
  PaymentTransaction,
  PlatformNotification,
  SubscriptionPlan,
  SuperadminPaymentsResponse,
  SupportTicket,
  UserSubscription,
} from '@/types/ielts.types';

export const platformOpsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Gamification
    getLeaderboard: builder.query<
      IApiResponse<LeaderboardEntry[]>,
      { scope?: 'weekly' | 'global'; league?: string } | void
    >({
      query: (params) => ({
        url: '/leaderboard',
        params: params || undefined,
      }),
      providesTags: ['Leaderboard'],
    }),
    getAchievements: builder.query<IApiResponse<AchievementBadge[]>, void>({
      query: () => '/achievements',
      providesTags: ['Achievements'],
    }),

    // Subscriptions & Payments
    getSubscriptionPlans: builder.query<IApiResponse<SubscriptionPlan[]>, void>({
      query: () => '/subscriptions/plans',
      providesTags: ['Subscriptions'],
    }),
    getCurrentSubscription: builder.query<IApiResponse<UserSubscription>, void>({
      query: () => '/subscriptions/me',
      providesTags: ['Subscriptions'],
    }),
    getPaymentHistory: builder.query<IApiResponse<PaymentTransaction[]>, void>({
      query: () => '/subscriptions/payments',
      providesTags: ['Subscriptions'],
    }),
    initiateSubscriptionUpgrade: builder.mutation<
      IApiResponse<{ checkoutUrl?: string; transactionId: string; status: string }>,
      { planId: string; paymentProvider: 'bkash' | 'nagad' | 'card' | 'paddle'; currency: 'BDT' | 'USD' }
    >({
      query: (body) => ({
        url: '/subscriptions/checkout',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Subscriptions'],
    }),
    saveSubscriptionPlan: builder.mutation<IApiResponse<SubscriptionPlan>, Partial<SubscriptionPlan>>({
      query: (body) => ({
        url: body.id ? `/superadmin/plans/${body.id}` : '/superadmin/plans',
        method: body.id ? 'PATCH' : 'POST',
        body,
      }),
      invalidatesTags: ['Subscriptions'],
    }),

    // Notifications, Announcements & Support
    getNotifications: builder.query<IApiResponse<PlatformNotification[]>, void>({
      query: () => '/notifications',
      providesTags: ['Notifications'],
    }),
    markNotificationRead: builder.mutation<IApiResponse<void>, string>({
      query: (id) => ({
        url: `/notifications/${id}/read`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Notifications'],
    }),
    getAnnouncements: builder.query<IApiResponse<AnnouncementItem[]>, void>({
      query: () => '/announcements',
      providesTags: ['Announcements'],
    }),
    createAnnouncement: builder.mutation<IApiResponse<AnnouncementItem>, Partial<AnnouncementItem>>({
      query: (body) => ({
        url: '/admin/announcements',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Announcements'],
    }),
    getSupportTickets: builder.query<IApiResponse<SupportTicket[]>, void>({
      query: () => '/admin/support/tickets',
      providesTags: ['SupportTickets'],
    }),
    updateSupportTicket: builder.mutation<
      IApiResponse<SupportTicket>,
      { id: string; status: SupportTicket['status'] }
    >({
      query: ({ id, status }) => ({
        url: `/admin/support/tickets/${id}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['SupportTickets'],
    }),
    getSuperadminPayments: builder.query<IApiResponse<SuperadminPaymentsResponse>, void>({
      query: () => '/superadmin/payments',
      providesTags: ['Subscriptions'],
    }),
  }),
});

export const {
  useGetLeaderboardQuery,
  useGetAchievementsQuery,
  useGetSubscriptionPlansQuery,
  useGetCurrentSubscriptionQuery,
  useGetPaymentHistoryQuery,
  useInitiateSubscriptionUpgradeMutation,
  useSaveSubscriptionPlanMutation,
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useGetAnnouncementsQuery,
  useCreateAnnouncementMutation,
  useGetSupportTicketsQuery,
  useUpdateSupportTicketMutation,
  useGetSuperadminPaymentsQuery,
} = platformOpsApi;
