import { UserRole } from '@/types/auth.types';

export function getDashboardRoute(role: UserRole): string {
  switch (role) {
    case UserRole.SUPER_ADMIN:
      return '/superadmin';
    case UserRole.ADMIN:
      return '/admin';
    case UserRole.HR_MANAGER:
      return '/hr-manager';
    case UserRole.EMPLOYEE:
      return '/employee';
    default:
      return '/admin';
  }
}
