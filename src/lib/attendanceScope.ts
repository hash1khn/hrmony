import { UserRole } from '@/types/auth.types';

export function isEmployeeUserRole(role: string | undefined | null): boolean {
  return (role || '').toLowerCase() === UserRole.EMPLOYEE;
}

export function formatAttendanceUserRole(role: string | undefined | null): string {
  if (!role) return '—';
  return role.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
