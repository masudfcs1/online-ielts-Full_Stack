import { baseApi } from './baseApi';
import { clearSession, markAuthInitialized, setCredentials, setUser } from '@/app/store/authSlice';
import type { IApiResponse } from '@/types/api.types';
import type {
  ChangePasswordRequest,
  LoginHistoryEntry,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  ResetPasswordRequest,
  SendOtpRequest,
  TokenChallengeResponse,
  UpdateProfileRequest,
  UserProfile,
  VerifyEmailRequest,
  VerifyOtpRequest,
} from '@/types/auth.types';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    register: builder.mutation<IApiResponse<RegisterResponse>, RegisterRequest>({
      query: (body) => ({
        url: '/auth/register',
        method: 'POST',
        body,
      }),
    }),
    login: builder.mutation<IApiResponse<LoginResponse>, LoginRequest>({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data.data?.user) {
            dispatch(
              setCredentials({
                user: data.data.user,
                accessToken: data.data.accessToken,
                refreshToken: data.data.refreshToken,
              })
            );
          }
        } catch {
          // handled by caller
        }
      },
      invalidatesTags: ['AuthProfile', 'LoginHistory'],
    }),
    logout: builder.mutation<IApiResponse<void>, { refreshToken?: string } | void>({
      query: (body) => ({
        url: '/auth/logout',
        method: 'POST',
        body: body ?? {},
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          dispatch(clearSession());
          dispatch(baseApi.util.resetApiState());
        }
      },
    }),
    getProfile: builder.query<IApiResponse<UserProfile>, void>({
      query: () => '/auth/me',
      providesTags: ['AuthProfile'],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data.data) {
            dispatch(setUser(data.data));
          } else {
            dispatch(markAuthInitialized());
          }
        } catch {
          dispatch(markAuthInitialized());
        }
      },
    }),
    updateProfile: builder.mutation<IApiResponse<UserProfile>, UpdateProfileRequest>({
      query: (body) => ({
        url: '/auth/profile',
        method: 'PATCH',
        body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data.data) dispatch(setUser(data.data));
        } catch {
          // handled by caller
        }
      },
      invalidatesTags: ['AuthProfile'],
    }),
    updateProfileImage: builder.mutation<IApiResponse<UserProfile>, File>({
      query: (file) => {
        const formData = new FormData();
        formData.append('avatar', file);
        return {
          url: '/auth/profile-image',
          method: 'PATCH',
          body: formData,
        };
      },
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data.data) dispatch(setUser(data.data));
        } catch {
          // handled by caller
        }
      },
      invalidatesTags: ['AuthProfile'],
    }),
    deleteProfileImage: builder.mutation<IApiResponse<void>, void>({
      query: () => ({
        url: '/auth/profile-image',
        method: 'DELETE',
      }),
      invalidatesTags: ['AuthProfile'],
    }),
    changePassword: builder.mutation<IApiResponse<void>, ChangePasswordRequest>({
      query: (body) => ({
        url: '/auth/change-password',
        method: 'POST',
        body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(clearSession());
        } catch {
          // handled by caller
        }
      },
    }),
    forgotPassword: builder.mutation<IApiResponse<TokenChallengeResponse | undefined>, { email: string }>({
      query: (body) => ({
        url: '/auth/forgot-password',
        method: 'POST',
        body,
      }),
    }),
    resetPassword: builder.mutation<IApiResponse<void>, ResetPasswordRequest>({
      query: (body) => ({
        url: '/auth/reset-password',
        method: 'POST',
        body,
      }),
    }),
    verifyEmail: builder.mutation<IApiResponse<void>, VerifyEmailRequest>({
      query: (body) => ({
        url: '/auth/verify-email',
        method: 'POST',
        body,
      }),
    }),
    resendVerification: builder.mutation<
      IApiResponse<TokenChallengeResponse | undefined>,
      { email: string }
    >({
      query: (body) => ({
        url: '/auth/resend-verification',
        method: 'POST',
        body,
      }),
    }),
    sendOtp: builder.mutation<IApiResponse<TokenChallengeResponse | undefined>, SendOtpRequest>({
      query: (body) => ({
        url: '/auth/send-otp',
        method: 'POST',
        body,
      }),
    }),
    verifyOtp: builder.mutation<IApiResponse<void>, VerifyOtpRequest>({
      query: (body) => ({
        url: '/auth/verify-otp',
        method: 'POST',
        body,
      }),
    }),
    deleteAccount: builder.mutation<IApiResponse<void>, { password: string }>({
      query: (body) => ({
        url: '/auth/delete-account',
        method: 'DELETE',
        body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(clearSession());
          dispatch(baseApi.util.resetApiState());
        } catch {
          // handled by caller
        }
      },
    }),
    getLoginHistory: builder.query<
      IApiResponse<LoginHistoryEntry[]>,
      { page?: number; limit?: number } | void
    >({
      query: (params) => ({
        url: '/auth/login-history',
        params: params || { page: 1, limit: 20 },
      }),
      providesTags: ['LoginHistory'],
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useLogoutMutation,
  useGetProfileQuery,
  useLazyGetProfileQuery,
  useUpdateProfileMutation,
  useUpdateProfileImageMutation,
  useDeleteProfileImageMutation,
  useChangePasswordMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useVerifyEmailMutation,
  useResendVerificationMutation,
  useSendOtpMutation,
  useVerifyOtpMutation,
  useDeleteAccountMutation,
  useGetLoginHistoryQuery,
} = authApi;
