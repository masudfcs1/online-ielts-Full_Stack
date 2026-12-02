import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, CheckCircle2, KeyRound, ShieldCheck, Users } from 'lucide-react';
import { useGetUsersQuery } from '@/services/api/usersApi';
import { useGetRolesQuery, useGetRolePermissionsQuery, useUpdateRolePermissionsMutation } from '@/services/api/rolesApi';
import { useGetSuperadminAnalyticsQuery } from '@/services/api/dashboardApi';
import { useGetHealthQuery, useGetReadyQuery } from '@/services/api/systemApi';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  EndpointStatusBanner,
  StatsGridSkeleton,
} from '@/components/common';
import { Input } from '@/components/ui/input';
import { normalizeApiError } from '@/utils/apiError';
import { useToast } from '@/hooks/useToast';

export function SuperadminDashboardPage() {
  const { data: health, error: healthError, isLoading: loadingHealth } = useGetHealthQuery();
  const { data: ready, isLoading: loadingReady } = useGetReadyQuery();
  const { data: usersData, isLoading: loadingUsers } = useGetUsersQuery({ page: 1, limit: 5 });
  const {
    data: analyticsData,
    error: analyticsError,
    isLoading: loadingStats,
    isFetching: fetchingStats,
  } = useGetSuperadminAnalyticsQuery();

  const stats = analyticsData?.data;
  const showKpiSkeleton =
    (loadingHealth || loadingReady || loadingUsers || loadingStats || fetchingStats) &&
    !health &&
    !stats;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Superadmin Control Center</h1>
          <p className="text-sm text-slate-600">
            Platform-wide governance, admin provisioning, RBAC policies, system health, and global configuration.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/superadmin/admins">
            <Button variant="primary" leftIcon={<Users className="h-4 w-4" />}>
              Admin Management
            </Button>
          </Link>
          <Link to="/superadmin/monitoring">
            <Button variant="outline" leftIcon={<Activity className="h-4 w-4" />}>
              System Monitoring
            </Button>
          </Link>
        </div>
      </div>

      <EndpointStatusBanner
        endpoint="GET /health · GET /ready · GET /api/v1/users · GET /api/v1/superadmin/analytics"
        isLiveConnected={Boolean(health?.success)}
        error={healthError || analyticsError}
      />

      {showKpiSkeleton ? (
        <StatsGridSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">API Liveness (/health)</p>
                <p className="text-xl font-extrabold font-mono text-slate-900 mt-1">
                  {health?.status?.toUpperCase() || 'OFFLINE'}
                </p>
              </div>
              <Badge tone={health?.success ? 'mint' : 'red'}>
                {health?.success ? 'OK' : 'DOWN'}
              </Badge>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">PostgreSQL Readiness (/ready)</p>
                <p className="text-xl font-extrabold font-mono text-slate-900 mt-1">
                  {ready?.status?.toUpperCase() || 'UNKNOWN'}
                </p>
              </div>
              <Badge tone={ready?.success ? 'mint' : 'amber'}>
                {ready?.success ? 'READY' : 'CHECK'}
              </Badge>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-slate-500">Total Users (Live DB)</p>
              <p className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
                {usersData?.meta?.total ?? stats?.totalUsers ?? '—'}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-slate-500">30d Revenue (BDT)</p>
              <p className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
                {stats?.revenueBdt30d !== undefined ? `৳${stats.revenueBdt30d.toLocaleString()}` : '—'}
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

const DEFAULT_PERMISSION_MATRIX: Record<string, string[]> = {
  SUPER_ADMIN: ['* (Full Platform Governance, Admins, Roles, Billing, Security, Content)'],
  ADMIN: ['users:manage_lower', 'content:crud', 'tests:publish', 'ai_evals:review', 'support:manage'],
  MANAGER: ['users:read', 'content:draft', 'reports:read'],
  EMPLOYEE: ['grading:assist', 'support:reply'],
  USER: ['tests:attempt', 'writing:submit', 'speaking:submit', 'study_plan:manage', 'ai_tutor:use'],
};

export function RolePermissionPage() {
  const toast = useToast();
  const {
    data: rolesData,
    error: rolesError,
    isLoading: loadingRoles,
    refetch,
  } = useGetRolesQuery();
  const { data: permData, error: permError } = useGetRolePermissionsQuery();
  const [updatePermissions] = useUpdateRolePermissionsMutation();
  const [selectedRole, setSelectedRole] = useState('ADMIN');
  const [customPermission, setCustomPermission] = useState('');

  const roles = rolesData?.data || [];
  const matrix = permData?.data;

  const activePermissions =
    matrix?.find((m) => m.role === selectedRole)?.permissions ??
    DEFAULT_PERMISSION_MATRIX[selectedRole] ??
    [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Role &amp; Permission Management</h1>
        <p className="text-sm text-slate-600">
          Inspect live PostgreSQL hierarchy levels via <code className="font-mono">/api/v1/roles</code> and configure granular role permissions.
        </p>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/roles (live) · GET / PUT /api/v1/superadmin/permissions"
        isLiveConnected={Boolean(rolesData?.data)}
        error={rolesError || permError}
        onRetry={() => void refetch()}
      />

      {loadingRoles && roles.length === 0 ? (
        <StatsGridSkeleton count={5} colsClassName="grid-cols-1 md:grid-cols-5" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {(roles.length ? roles : Object.keys(DEFAULT_PERMISSION_MATRIX).map((name) => ({ name, label: name, description: '', level: 0 }))).map(
            (role) => (
              <Button
                key={role.name}
                type="button"
                variant="outline"
                onClick={() => setSelectedRole(role.name)}
                className={`h-auto rounded-xl p-4 flex flex-col items-stretch text-left whitespace-normal ${
                  selectedRole === role.name
                    ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                    : 'border-border bg-card hover:bg-muted/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <KeyRound className="h-4 w-4 text-primary" />
                  {role.level > 0 && <Badge tone="slate">Lvl {role.level}</Badge>}
                </div>
                <p className="font-bold text-sm text-foreground mt-2">{role.label}</p>
                <p className="text-[11px] font-mono text-muted-foreground">{role.name}</p>
              </Button>
            )
          )}
        </div>
      )}

      <Card>
        <CardHeader className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold text-foreground">Permissions for {selectedRole}</h2>
          </div>
          <Badge tone={matrix ? 'mint' : 'neutral'}>
            {matrix ? 'Synced with Server' : 'Backend Policy Reference'}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {activePermissions.map((perm) => (
              <Badge key={perm} tone="brand">
                <CheckCircle2 className="h-3 w-3" /> {perm}
              </Badge>
            ))}
          </div>

          <div className="flex gap-2 max-w-md pt-2 border-t border-border/70">
            <Input
              value={customPermission}
              onChange={(e) => setCustomPermission(e.target.value)}
              placeholder="e.g. reading:publish"
              className="flex-1 text-xs"
            />
            <Button
              size="sm"
              disabled={!customPermission.trim()}
              onClick={() => {
                void updatePermissions({
                  role: selectedRole,
                  permissions: [...activePermissions, customPermission.trim()],
                })
                  .unwrap()
                  .then(() => {
                    toast.success('Permissions updated');
                    setCustomPermission('');
                  })
                  .catch((err) => toast.error('Permission endpoint pending', normalizeApiError(err).message));
              }}
            >
              Assign Permission
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
