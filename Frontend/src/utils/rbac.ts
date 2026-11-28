import type { UserRole } from '@/types/auth.types';

export const ROLE_LEVEL: Record<UserRole, number> = {
  SUPER_ADMIN: 100,
  ADMIN: 80,
  MANAGER: 60,
  EMPLOYEE: 40,
  USER: 20,
};

export function hasRoleAtLeast(role: UserRole | undefined | null, minimum: UserRole): boolean {
  if (!role) return false;
  return ROLE_LEVEL[role] >= ROLE_LEVEL[minimum];
}

export function canAccessUserPanel(role?: UserRole | null): boolean {
  return Boolean(role);
}

export function canAccessAdminPanel(role?: UserRole | null): boolean {
  return role === 'SUPER_ADMIN' || role === 'ADMIN' || role === 'MANAGER';
}

export function canAccessSuperadminPanel(role?: UserRole | null): boolean {
  return role === 'SUPER_ADMIN';
}

export function rolesCreatableBy(actorRole: UserRole): UserRole[] {
  return (Object.keys(ROLE_LEVEL) as UserRole[]).filter(
    (candidate) => candidate !== 'SUPER_ADMIN' && ROLE_LEVEL[candidate] < ROLE_LEVEL[actorRole]
  );
}

export function canManageTargetUser(
  actorId: number,
  actorRole: UserRole,
  targetId: number,
  targetRole: UserRole
): boolean {
  if (actorId === targetId) return false;
  if (targetRole === 'SUPER_ADMIN') return false;
  return ROLE_LEVEL[targetRole] < ROLE_LEVEL[actorRole];
}

export function canDeleteUsers(actorRole: UserRole): boolean {
  return actorRole === 'SUPER_ADMIN';
}

export function canChangeUserRoles(actorRole: UserRole): boolean {
  return actorRole === 'SUPER_ADMIN';
}
