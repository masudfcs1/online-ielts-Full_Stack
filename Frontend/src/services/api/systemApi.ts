import { baseApi } from './baseApi';
import type { IApiResponse } from '@/types/api.types';
import type { AuditLogEntry } from '@/types/ielts.types';

export interface HealthProbeResponse {
  success: boolean;
  status: string;
  timestamp: string;
}

export interface PlatformSettingsPayload {
  brandName: string;
  supportEmail: string;
  defaultLanguage: 'en' | 'bn' | 'bilingual';
  allowPublicDemos: boolean;
  maintenanceMode: boolean;
  enableAiTutor: boolean;
  enableAiWriting: boolean;
  enableAiSpeaking: boolean;
  xpPerPracticeTest: number;
  xpPerMockTest: number;
  maxDailyFreeEvaluations: number;
}

export interface AiConfigurationPayload {
  provider: string;
  writingModel: string;
  speakingModel: string;
  tutorModel: string;
  temperature: number;
  bilingualNotesEnabled: boolean;
  strictCambridgeRubric: boolean;
}

export interface SecuritySettingsPayload {
  enforceEmailVerification: boolean;
  enableOtpLogin: boolean;
  sessionTimeoutMinutes: number;
  maxLoginAttempts: number;
  requireStrongPasswords: boolean;
}

export const systemApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getHealth: builder.query<HealthProbeResponse, void>({
      query: () => ({ url: '../../health' }),
      providesTags: ['SystemHealth'],
    }),
    getReady: builder.query<HealthProbeResponse, void>({
      query: () => ({ url: '../../ready' }),
      providesTags: ['SystemHealth'],
    }),
    getAuditLogs: builder.query<
      IApiResponse<AuditLogEntry[]>,
      { page?: number; limit?: number; search?: string; action?: string } | void
    >({
      query: (params) => ({
        url: '/superadmin/audit-logs',
        params: params || undefined,
      }),
      providesTags: ['AuditLogs'],
    }),
    getActivityHistory: builder.query<
      IApiResponse<AuditLogEntry[]>,
      { page?: number; limit?: number } | void
    >({
      query: (params) => ({
        url: '/superadmin/activity-history',
        params: params || undefined,
      }),
      providesTags: ['AuditLogs'],
    }),
    getPlatformSettings: builder.query<IApiResponse<PlatformSettingsPayload>, void>({
      query: () => '/superadmin/settings/platform',
      providesTags: ['PlatformConfig'],
    }),
    updatePlatformSettings: builder.mutation<
      IApiResponse<PlatformSettingsPayload>,
      Partial<PlatformSettingsPayload>
    >({
      query: (body) => ({
        url: '/superadmin/settings/platform',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['PlatformConfig'],
    }),
    getAiConfig: builder.query<IApiResponse<AiConfigurationPayload>, void>({
      query: () => '/superadmin/settings/ai',
      providesTags: ['PlatformConfig'],
    }),
    updateAiConfig: builder.mutation<
      IApiResponse<AiConfigurationPayload>,
      Partial<AiConfigurationPayload>
    >({
      query: (body) => ({
        url: '/superadmin/settings/ai',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['PlatformConfig'],
    }),
    getSecurityConfig: builder.query<IApiResponse<SecuritySettingsPayload>, void>({
      query: () => '/superadmin/settings/security',
      providesTags: ['PlatformConfig'],
    }),
    updateSecurityConfig: builder.mutation<
      IApiResponse<SecuritySettingsPayload>,
      Partial<SecuritySettingsPayload>
    >({
      query: (body) => ({
        url: '/superadmin/settings/security',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['PlatformConfig'],
    }),
  }),
});

export const {
  useGetHealthQuery,
  useGetReadyQuery,
  useGetAuditLogsQuery,
  useGetActivityHistoryQuery,
  useGetPlatformSettingsQuery,
  useUpdatePlatformSettingsMutation,
  useGetAiConfigQuery,
  useUpdateAiConfigMutation,
  useGetSecurityConfigQuery,
  useUpdateSecurityConfigMutation,
} = systemApi;
