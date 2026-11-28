import { baseApi } from './baseApi';
import type { IApiResponse } from '@/types/api.types';
import type { RoleInfo } from '@/types/auth.types';

export interface RolePermissionMatrix {
  role: string;
  permissions: string[];
}

export const rolesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getRoles: builder.query<IApiResponse<RoleInfo[]>, void>({
      query: () => '/roles',
      providesTags: ['Roles'],
    }),
    getRolePermissions: builder.query<IApiResponse<RolePermissionMatrix[]>, void>({
      query: () => '/superadmin/permissions',
      providesTags: ['Roles'],
    }),
    updateRolePermissions: builder.mutation<
      IApiResponse<RolePermissionMatrix>,
      RolePermissionMatrix
    >({
      query: (body) => ({
        url: `/superadmin/permissions/${body.role}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Roles'],
    }),
  }),
});

export const {
  useGetRolesQuery,
  useGetRolePermissionsQuery,
  useUpdateRolePermissionsMutation,
} = rolesApi;
