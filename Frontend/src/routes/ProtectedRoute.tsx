import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks/redux';
import { PageLoader } from '@/components/common';
import type { UserRole } from '@/types/auth.types';
import { getHomeRouteForRole } from '@/utils/format';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const location = useLocation();
  const { user, isInitialized } = useAppSelector((state) => state.auth);

  if (!isInitialized) {
    return <PageLoader label="Verifying authenticated session..." />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getHomeRouteForRole(user.role)} replace />;
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { user, isInitialized } = useAppSelector((state) => state.auth);

  if (!isInitialized) {
    return <PageLoader label="Checking session..." />;
  }

  if (user) {
    return <Navigate to={getHomeRouteForRole(user.role)} replace />;
  }

  return <Outlet />;
}
