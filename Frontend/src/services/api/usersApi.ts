import { baseApi } from './baseApi';
import type { IApiResponse } from '@/types/api.types';
import type {
  CreateUserRequest,
  UpdateUserRequest,
  UserProfile,
  UserRole,
  UserStatus,
  UsersQueryParams,
} from '@/types/auth.types';

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query<IApiResponse<UserProfile[]>, UsersQueryParams | void>({
      query: (params) => ({
        url: '/users',
        params: params || undefined,
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map((u) => ({ type: 'Users' as const, id: u.id })),
              { type: 'Users', id: 'LIST' },
            ]
          : [{ type: 'Users', id: 'LIST' }],
    }),
    getUserById: builder.query<IApiResponse<UserProfile>, number>({
      query: (id) => `/users/${id}`,
      providesTags: (_result, _err, id) => [{ type: 'Users', id }],
    }),
    createUser: builder.mutation<IApiResponse<UserProfile>, CreateUserRequest>({
      query: (body) => ({
        url: '/users',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Users', id: 'LIST' }],
    }),
    updateUser: builder.mutation<IApiResponse<UserProfile>, { id: number; body: UpdateUserRequest }>({
      query: ({ id, body }) => ({
        url: `/users/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'Users', id },
        { type: 'Users', id: 'LIST' },
      ],
    }),
    updateUserStatus: builder.mutation<
      IApiResponse<UserProfile>,
      { userId: number; status: Exclude<UserStatus, 'DELETED'> }
    >({
      query: (body) => ({
        url: '/users/status',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_res, _err, { userId }) => [
        { type: 'Users', id: userId },
        { type: 'Users', id: 'LIST' },
      ],
    }),
    updateUserRole: builder.mutation<IApiResponse<UserProfile>, { userId: number; role: UserRole }>({
      query: (body) => ({
        url: '/users/role',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_res, _err, { userId }) => [
        { type: 'Users', id: userId },
        { type: 'Users', id: 'LIST' },
      ],
    }),
    deleteUser: builder.mutation<IApiResponse<void>, number>({
      query: (id) => ({
        url: `/users/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Users', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useUpdateUserStatusMutation,
  useUpdateUserRoleMutation,
  useDeleteUserMutation,
} = usersApi;
