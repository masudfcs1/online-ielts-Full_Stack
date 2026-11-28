import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Camera, KeyRound, Laptop, ShieldAlert, Trash2, UploadCloud } from 'lucide-react';
import {
  useChangePasswordMutation,
  useDeleteAccountMutation,
  useDeleteProfileImageMutation,
  useGetLoginHistoryQuery,
  useGetProfileQuery,
  useUpdateProfileImageMutation,
  useUpdateProfileMutation,
} from '@/services/api/authApi';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  ConfirmDialog,
  EndpointStatusBanner,
  Modal,
} from '@/components/common';
import { PasswordField, TextField } from '@/components/forms/FormFields';
import { DataTable, type DataTableColumn } from '@/components/tables/DataTable';
import type { LoginHistoryEntry } from '@/types/auth.types';
import { normalizeApiError } from '@/utils/apiError';
import { resolveAssetUrl } from '@/utils/format';
import { useToast } from '@/hooks/useToast';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  username: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_]{3,50}$/, '3–50 alphanumeric/underscore characters')
    .optional()
    .or(z.literal('')),
  phone: z
    .string()
    .trim()
    .regex(/^\+[1-9]\d{7,14}$/, 'Use E.164 format e.g. +8801712345678')
    .optional()
    .or(z.literal('')),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'Min 8 characters')
      .max(72)
      .regex(/[A-Z]/, 'Include uppercase letter')
      .regex(/[a-z]/, 'Include lowercase letter')
      .regex(/[0-9]/, 'Include number')
      .regex(/[^A-Za-z0-9]/, 'Include special character'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export function ProfilePage() {
  const toast = useToast();
  const { data, error, isLoading, refetch } = useGetProfileQuery();
  const [updateProfile, { isLoading: saving }] = useUpdateProfileMutation();
  const [uploadAvatar, { isLoading: uploading }] = useUpdateProfileImageMutation();
  const [deleteAvatar, { isLoading: deletingAvatar }] = useDeleteProfileImageMutation();

  const user = data?.data;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name || '',
        username: user.username || '',
        phone: user.phone || '',
      });
    }
  }, [user, reset]);

  const onSubmit = async (values: z.infer<typeof profileSchema>) => {
    try {
      const payload = {
        name: values.name,
        ...(values.username ? { username: values.username } : {}),
        ...(values.phone ? { phone: values.phone } : {}),
      };
      const res = await updateProfile(payload).unwrap();
      toast.success('Profile updated', res.message);
    } catch (err) {
      toast.error('Failed to update profile', normalizeApiError(err).message);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const res = await uploadAvatar(file).unwrap();
      toast.success('Avatar uploaded', res.message);
    } catch (err) {
      toast.error('Upload failed', normalizeApiError(err).message);
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      await deleteAvatar().unwrap();
      toast.success('Profile image removed');
    } catch (err) {
      toast.error('Failed to remove avatar', normalizeApiError(err).message);
    }
  };

  const avatarSrc = resolveAssetUrl(user?.avatar);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Profile</h1>
        <p className="text-sm text-slate-600">
          Manage your identity details and avatar image synced with PostgreSQL.
        </p>
      </div>

      <EndpointStatusBanner
        endpoint="GET / PATCH /api/v1/auth/me · /auth/profile · /auth/profile-image"
        isLiveConnected={Boolean(user)}
        error={error}
        onRetry={() => void refetch()}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-4">
          <CardHeader>
            <h2 className="text-sm font-bold text-slate-900">Profile Photo</h2>
          </CardHeader>
          <CardContent className="flex flex-col items-center text-center gap-4">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={user?.name || 'User avatar'}
                className="h-28 w-28 rounded-full object-cover border-2 border-slate-200 shadow-sm"
              />
            ) : (
              <div className="h-28 w-28 rounded-full bg-brand-600 text-white text-3xl font-extrabold flex items-center justify-center">
                {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
              </div>
            )}

            <div className="space-y-1">
              <p className="font-bold text-slate-900">{user?.name || 'Unnamed User'}</p>
              <p className="text-xs text-slate-500">{user?.email}</p>
              <div className="flex justify-center gap-1.5 pt-1">
                <Badge tone="brand">{user?.role}</Badge>
                <Badge tone={user?.status === 'ACTIVE' ? 'mint' : 'amber'}>{user?.status}</Badge>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 cursor-pointer hover:bg-slate-50">
                {uploading ? (
                  <UploadCloud className="h-3.5 w-3.5 animate-bounce text-brand-600" />
                ) : (
                  <Camera className="h-3.5 w-3.5 text-brand-600" />
                )}
                {uploading ? 'Uploading...' : 'Upload Image'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  className="sr-only"
                  disabled={uploading}
                  onChange={(e) => void handleFileChange(e)}
                />
              </label>

              {user?.avatar && (
                <Button
                  size="sm"
                  variant="outline"
                  isLoading={deletingAvatar}
                  leftIcon={<Trash2 className="h-3.5 w-3.5 text-red-600" />}
                  onClick={() => void handleRemoveAvatar()}
                >
                  Remove
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-8">
          <CardHeader>
            <h2 className="text-sm font-bold text-slate-900">Account Details</h2>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-sm text-slate-500">Loading profile...</p>
            ) : (
              <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField
                    label="Full Name"
                    error={errors.name?.message}
                    {...register('name')}
                  />
                  <TextField
                    label="Username"
                    error={errors.username?.message}
                    {...register('username')}
                  />
                  <TextField label="Email (Immutable)" value={user?.email || ''} disabled />
                  <TextField
                    label="Phone (E.164)"
                    placeholder="+8801712345678"
                    error={errors.phone?.message}
                    {...register('phone')}
                  />
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
                  <span>
                    Login Count: <strong className="text-slate-800">{user?.loginCount ?? 0}</strong>
                  </span>
                  <Button type="submit" isLoading={saving}>
                    Save Profile Changes
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function AccountSettingsPage() {
  const toast = useToast();
  const [changePassword, { isLoading: changing }] = useChangePasswordMutation();
  const [deleteAccount, { isLoading: deleting }] = useDeleteAccountMutation();
  const [historyPage, setHistoryPage] = useState(1);
  const { data: historyData, isLoading: loadingHistory, error: historyError } =
    useGetLoginHistoryQuery({ page: historyPage, limit: 10 });

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
  });

  const handlePasswordChange = async (values: z.infer<typeof passwordSchema>) => {
    try {
      const res = await changePassword(values).unwrap();
      toast.success('Password updated', `${res.message}. Please sign in again.`);
      reset();
    } catch (err) {
      toast.error('Password change failed', normalizeApiError(err).message);
    }
  };

  const handleConfirmDelete = async () => {
    try {
      const res = await deleteAccount({ password: deletePassword }).unwrap();
      toast.success('Account deleted', res.message);
      setConfirmOpen(false);
      setDeleteModalOpen(false);
    } catch (err) {
      toast.error('Account deletion failed', normalizeApiError(err).message);
    }
  };

  const historyColumns: DataTableColumn<LoginHistoryEntry>[] = [
    {
      key: 'device',
      header: 'Device & Browser',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Laptop className="h-4 w-4 text-slate-400" />
          <div>
            <p className="font-medium text-slate-900">
              {row.browser || 'Browser'} on {row.os || 'OS'}
            </p>
            <p className="text-xs text-slate-500">{row.device || 'Desktop'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'ipAddress',
      header: 'IP Address',
      render: (row) => <span className="font-mono text-xs">{row.ipAddress || '—'}</span>,
    },
    {
      key: 'successful',
      header: 'Outcome',
      render: (row) => (
        <Badge tone={row.successful ? 'mint' : 'red'}>
          {row.successful ? 'Success' : row.message || 'Failed'}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Timestamp',
      render: (row) => (
        <span className="text-xs text-slate-500">
          {new Date(row.createdAt).toLocaleString()}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Account Settings &amp; Security</h1>
        <p className="text-sm text-slate-600">
          Change your password, inspect authentication history, or manage account deletion.
        </p>
      </div>

      <EndpointStatusBanner
        endpoint="POST /api/v1/auth/change-password · GET /auth/login-history · DELETE /auth/delete-account"
        isLiveConnected={!historyError}
        error={historyError}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5">
          <CardHeader className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-brand-600" />
            <h2 className="text-sm font-bold text-slate-900">Change Password</h2>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => void handleSubmit(handlePasswordChange)(e)}
              className="space-y-3.5"
            >
              <PasswordField
                label="Current Password"
                error={errors.currentPassword?.message}
                {...register('currentPassword')}
              />
              <PasswordField
                label="New Password"
                error={errors.newPassword?.message}
                {...register('newPassword')}
              />
              <PasswordField
                label="Confirm New Password"
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />
              <Button type="submit" isLoading={changing} className="w-full">
                Update Password &amp; Revoke Sessions
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7 border-red-200/80">
          <CardHeader className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-red-600" />
            <h2 className="text-sm font-bold text-slate-900">Danger Zone — Delete Account</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed">
              Deleting your account revokes all refresh tokens, invalidates one-time challenges,
              removes uploaded profile media, and releases your email and username per backend
              compliance rules.
            </p>
            <Button
              variant="danger"
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={() => setDeleteModalOpen(true)}
            >
              Delete My Account
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">Recent Login History</h2>
        <DataTable
          data={historyData?.data || []}
          columns={historyColumns}
          rowKey={(r) => r.id}
          isLoading={loadingHistory}
          meta={{
            page: historyPage,
            limit: 10,
            total: historyData?.data?.length || 0,
            totalPages: 1,
            hasNext: (historyData?.data?.length || 0) >= 10,
            hasPrev: historyPage > 1,
          }}
          onPageChange={setHistoryPage}
          emptyTitle="No login history recorded"
          emptyDescription="Sign-in attempts will appear here once authenticated."
        />
      </div>

      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Verify Password to Delete Account"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={!deletePassword}
              onClick={() => setConfirmOpen(true)}
            >
              Continue
            </Button>
          </>
        }
      >
        <PasswordField
          label="Enter Current Password"
          value={deletePassword}
          onChange={(e) => setDeletePassword(e.target.value)}
        />
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => void handleConfirmDelete()}
        isLoading={deleting}
        title="Permanently Delete Account?"
        description="This action cannot be undone. All sessions and personal profile data will be removed."
        confirmLabel="Permanently Delete"
      />
    </div>
  );
}
