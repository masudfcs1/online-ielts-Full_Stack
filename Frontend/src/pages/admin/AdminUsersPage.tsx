import { useEffect, useState } from 'react';
import { Edit2, Eye, Plus, Shield, Trash2, UserCheck } from 'lucide-react';
import {
  useCreateUserMutation,
  useDeleteUserMutation,
  useGetUsersQuery,
  useUpdateUserMutation,
  useUpdateUserRoleMutation,
  useUpdateUserStatusMutation,
} from '@/services/api/usersApi';
import { useGetRolesQuery } from '@/services/api/rolesApi';
import { useAppSelector } from '@/app/hooks/redux';
import type { UserProfile, UserRole, UserStatus, UsersQueryParams } from '@/types/auth.types';
import {
  canChangeUserRoles,
  canDeleteUsers,
  canManageTargetUser,
  rolesCreatableBy,
} from '@/utils/rbac';
import { normalizeApiError } from '@/utils/apiError';
import { useToast } from '@/hooks/useToast';
import {
  Badge,
  Button,
  ConfirmDialog,
  EndpointStatusBanner,
  Modal,
} from '@/components/common';
import { SelectField, TextField, PasswordField } from '@/components/forms/FormFields';
import { DataTable, type DataTableColumn } from '@/components/tables/DataTable';
import { NativeSelect, NativeSelectOption } from '@/components/ui';

interface AdminUsersPageProps {
  title?: string;
  subtitle?: string;
  fixedRoleFilter?: UserRole;
}

export function AdminUsersPage({
  title = 'User Management',
  subtitle = 'Manage platform accounts with live PostgreSQL CRUD and backend role-hierarchy enforcement.',
  fixedRoleFilter,
}: AdminUsersPageProps) {
  const toast = useToast();
  const actor = useAppSelector((state) => state.auth.user);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>(fixedRoleFilter || '');
  const [statusFilter, setStatusFilter] = useState<Exclude<UserStatus, 'DELETED'> | ''>('');
  const [sortBy, setSortBy] = useState<UsersQueryParams['sortBy']>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    setPage(1);
    setSearch('');
    setRoleFilter(fixedRoleFilter || '');
    setStatusFilter('');
  }, [fixedRoleFilter]);

  const { data, currentData, error, isLoading, isFetching, refetch } = useGetUsersQuery({
    page,
    limit: 10,
    search: search || undefined,
    role: (fixedRoleFilter || roleFilter || undefined) as UserRole | undefined,
    status: statusFilter || undefined,
    sortBy,
    sortOrder,
  });
  const { data: rolesData } = useGetRolesQuery();

  const [createUser, { isLoading: creating }] = useCreateUserMutation();
  const [updateUser, { isLoading: updating }] = useUpdateUserMutation();
  const [updateStatus] = useUpdateUserStatusMutation();
  const [updateRole] = useUpdateUserRoleMutation();
  const [deleteUser, { isLoading: deleting }] = useDeleteUserMutation();

  const [createOpen, setCreateOpen] = useState(false);
  const [viewTarget, setViewTarget] = useState<UserProfile | null>(null);
  const [editTarget, setEditTarget] = useState<UserProfile | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserProfile | null>(null);

  const [formState, setFormState] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    role: (fixedRoleFilter || 'USER') as UserRole,
    status: 'ACTIVE' as Exclude<UserStatus, 'DELETED'>,
  });

  const [editState, setEditState] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
  });

  const creatableRoles = actor ? rolesCreatableBy(actor.role) : ['USER' as UserRole];

  const handleSort = (field: string) => {
    const allowed = ['name', 'email', 'role', 'status', 'createdAt', 'updatedAt'];
    if (!allowed.includes(field)) return;
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field as UsersQueryParams['sortBy']);
      setSortOrder('asc');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: formState.name || undefined,
        username: formState.username || undefined,
        email: formState.email,
        password: formState.password,
        phone: formState.phone || undefined,
        role: formState.role,
        status: formState.status,
      };
      const res = await createUser(payload).unwrap();
      toast.success('User created', res.message);
      setCreateOpen(false);
      setFormState({
        name: '',
        username: '',
        email: '',
        phone: '',
        password: '',
        role: fixedRoleFilter || 'USER',
        status: 'ACTIVE',
      });
    } catch (err) {
      toast.error('Failed to create user', normalizeApiError(err).message);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    try {
      const body = {
        ...(editState.name ? { name: editState.name } : {}),
        ...(editState.username ? { username: editState.username } : {}),
        ...(editState.email ? { email: editState.email } : {}),
        ...(editState.phone ? { phone: editState.phone } : {}),
      };
      const res = await updateUser({ id: editTarget.id, body }).unwrap();
      toast.success('User updated', res.message);
      setEditTarget(null);
    } catch (err) {
      toast.error('Update failed', normalizeApiError(err).message);
    }
  };

  const columns: DataTableColumn<UserProfile>[] = [
    {
      key: 'name',
      header: 'Member',
      sortable: true,
      render: (u) => (
        <div>
          <p className="font-semibold text-slate-900">{u.name || u.username || 'Unnamed'}</p>
          <p className="text-xs text-slate-500">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      sortable: true,
      render: (u) => <Badge tone={u.role === 'SUPER_ADMIN' ? 'slate' : 'brand'}>{u.role}</Badge>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (u) => (
        <Badge
          tone={
            u.status === 'ACTIVE' ? 'mint' : u.status === 'SUSPENDED' ? 'red' : 'amber'
          }
        >
          {u.status}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Joined',
      sortable: true,
      render: (u) => <span className="text-xs text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</span>,
    },
    {
      key: 'actions',
      header: 'Operations',
      render: (u) => {
        const manageable = actor ? canManageTargetUser(actor.id, actor.role, u.id, u.role) : false;
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              size="sm"
              variant="ghost"
              aria-label={`View ${u.email}`}
              onClick={() => setViewTarget(u)}
            >
              <Eye className="h-3.5 w-3.5" />
            </Button>

            {manageable && (
              <>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={`Edit ${u.email}`}
                  onClick={() => {
                    setEditTarget(u);
                    setEditState({
                      name: u.name || '',
                      username: u.username || '',
                      email: u.email,
                      phone: u.phone || '',
                    });
                  }}
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>

                <div className="w-28 shrink-0">
                  <NativeSelect
                    value={u.status}
                    aria-label={`Change status for ${u.email}`}
                    onChange={(e) => {
                      void updateStatus({
                        userId: u.id,
                        status: e.target.value as Exclude<UserStatus, 'DELETED'>,
                      })
                        .unwrap()
                        .then(() => toast.success('Status updated'))
                        .catch((err) => toast.error('Status update failed', normalizeApiError(err).message));
                    }}
                    className="h-8 text-xs"
                  >
                    <NativeSelectOption value="ACTIVE">ACTIVE</NativeSelectOption>
                    <NativeSelectOption value="INACTIVE">INACTIVE</NativeSelectOption>
                    <NativeSelectOption value="SUSPENDED">SUSPENDED</NativeSelectOption>
                    <NativeSelectOption value="PENDING">PENDING</NativeSelectOption>
                  </NativeSelect>
                </div>
              </>
            )}

            {manageable && actor && canChangeUserRoles(actor.role) && (
              <div className="w-32 shrink-0">
                <NativeSelect
                  value={u.role}
                  aria-label={`Change role for ${u.email}`}
                  onChange={(e) => {
                    void updateRole({ userId: u.id, role: e.target.value as UserRole })
                      .unwrap()
                      .then(() => toast.success('Role updated'))
                      .catch((err) => toast.error('Role change failed', normalizeApiError(err).message));
                  }}
                  className="h-8 border-primary/30 bg-primary/5 text-xs"
                >
                  {(rolesData?.data || []).map((r) => (
                    <NativeSelectOption key={r.name} value={r.name} disabled={r.name === 'SUPER_ADMIN'}>
                      {r.name}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>
            )}

            {manageable && actor && canDeleteUsers(actor.role) && (
              <Button
                size="sm"
                variant="ghost"
                aria-label={`Delete ${u.email}`}
                onClick={() => setDeleteTarget(u)}
              >
                <Trash2 className="h-3.5 w-3.5 text-red-600" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{title}</h1>
          <p className="text-sm text-slate-600">{subtitle}</p>
        </div>
        {creatableRoles.length > 0 && (
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setCreateOpen(true)}
          >
            Provision User
          </Button>
        )}
      </div>

      <EndpointStatusBanner
        endpoint="GET / POST / PATCH / DELETE /api/v1/users · GET /api/v1/roles"
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
      />

      <DataTable
        data={currentData?.data ?? (isFetching ? [] : data?.data || [])}
        columns={columns}
        rowKey={(u) => u.id}
        isLoading={isLoading || (isFetching && !currentData)}
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search by name, email, or username..."
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={handleSort}
        meta={data?.meta}
        onPageChange={setPage}
        filters={
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            {!fixedRoleFilter && (
              <div className="w-full sm:w-40">
                <NativeSelect
                  value={roleFilter}
                  onChange={(e) => {
                    setRoleFilter(e.target.value as UserRole | '');
                    setPage(1);
                  }}
                  aria-label="Filter by role"
                  className="text-xs"
                >
                  <NativeSelectOption value="">All Visible Roles</NativeSelectOption>
                  <NativeSelectOption value="USER">USER</NativeSelectOption>
                  <NativeSelectOption value="EMPLOYEE">EMPLOYEE</NativeSelectOption>
                  <NativeSelectOption value="MANAGER">MANAGER</NativeSelectOption>
                  <NativeSelectOption value="ADMIN">ADMIN</NativeSelectOption>
                  <NativeSelectOption value="SUPER_ADMIN">SUPER_ADMIN</NativeSelectOption>
                </NativeSelect>
              </div>
            )}
            <div className="w-full sm:w-36">
              <NativeSelect
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as Exclude<UserStatus, 'DELETED'> | '');
                  setPage(1);
                }}
                aria-label="Filter by status"
                className="text-xs"
              >
                <NativeSelectOption value="">All Statuses</NativeSelectOption>
                <NativeSelectOption value="ACTIVE">ACTIVE</NativeSelectOption>
                <NativeSelectOption value="PENDING">PENDING</NativeSelectOption>
                <NativeSelectOption value="INACTIVE">INACTIVE</NativeSelectOption>
                <NativeSelectOption value="SUSPENDED">SUSPENDED</NativeSelectOption>
              </NativeSelect>
            </div>
          </div>
        }
      />

      {/* Provision User Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Provision New User Account"
        description="Creates an account directly via POST /api/v1/users respecting role hierarchy."
      >
        <form onSubmit={(e) => void handleCreate(e)} className="space-y-3.5">
          <TextField
            label="Full Name"
            value={formState.name}
            onChange={(e) => setFormState({ ...formState, name: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextField
              label="Email"
              type="email"
              required
              value={formState.email}
              onChange={(e) => setFormState({ ...formState, email: e.target.value })}
            />
            <TextField
              label="Username"
              value={formState.username}
              onChange={(e) => setFormState({ ...formState, username: e.target.value })}
            />
          </div>
          <PasswordField
            label="Initial Password"
            required
            value={formState.password}
            onChange={(e) => setFormState({ ...formState, password: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <SelectField
              label="Role"
              value={formState.role}
              onChange={(e) => setFormState({ ...formState, role: e.target.value as UserRole })}
              options={creatableRoles.map((r) => ({ value: r, label: r }))}
            />
            <SelectField
              label="Initial Status"
              value={formState.status}
              onChange={(e) =>
                setFormState({
                  ...formState,
                  status: e.target.value as Exclude<UserStatus, 'DELETED'>,
                })
              }
              options={[
                { value: 'ACTIVE', label: 'ACTIVE' },
                { value: 'PENDING', label: 'PENDING' },
                { value: 'INACTIVE', label: 'INACTIVE' },
              ]}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={creating}>
              Create User
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={viewTarget?.name || viewTarget?.email || 'User Details'}
      >
        {viewTarget && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-brand-600" />
              <Badge tone="brand">{viewTarget.role}</Badge>
              <Badge tone="mint">{viewTarget.status}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div><span className="text-slate-500">ID / UUID</span><p className="font-mono font-semibold">{viewTarget.id} · {viewTarget.uuid}</p></div>
              <div><span className="text-slate-500">Email</span><p className="font-semibold">{viewTarget.email}</p></div>
              <div><span className="text-slate-500">Username</span><p className="font-semibold">{viewTarget.username || '—'}</p></div>
              <div><span className="text-slate-500">Login Count</span><p className="font-mono font-semibold">{viewTarget.loginCount}</p></div>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title={`Edit User — ${editTarget?.email}`}
      >
        <form onSubmit={(e) => void handleUpdate(e)} className="space-y-3.5">
          <TextField
            label="Full Name"
            value={editState.name}
            onChange={(e) => setEditState({ ...editState, name: e.target.value })}
          />
          <TextField
            label="Username"
            value={editState.username}
            onChange={(e) => setEditState({ ...editState, username: e.target.value })}
          />
          <TextField
            label="Email"
            type="email"
            value={editState.email}
            onChange={(e) => setEditState({ ...editState, email: e.target.value })}
          />
          <TextField
            label="Phone (E.164)"
            value={editState.phone}
            onChange={(e) => setEditState({ ...editState, phone: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={updating} leftIcon={<UserCheck className="h-4 w-4" />}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        isLoading={deleting}
        title="Delete User Account?"
        description={`Soft-delete ${deleteTarget?.email} and revoke all active sessions?`}
        confirmLabel="Delete User"
        onConfirm={() => {
          if (!deleteTarget) return;
          void deleteUser(deleteTarget.id)
            .unwrap()
            .then((res) => {
              toast.success('User deleted', res.message);
              setDeleteTarget(null);
            })
            .catch((err) => toast.error('Delete failed', normalizeApiError(err).message));
        }}
      />
    </div>
  );
}
