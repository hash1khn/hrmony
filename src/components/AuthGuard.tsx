"use client";

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { getDashboardRoute } from '@/lib/dashboard-route';
import { isPathEnabled } from '@/lib/features';
import { UserRole } from '@/types/auth.types';

interface AuthGuardProps {
  children: React.ReactNode;
  requiredRole?: UserRole | UserRole[];
  redirectTo?: string;
}

/** Super admins can open every dashboard; everyone else needs one of the listed roles. */
function hasRequiredRole(role: UserRole, requiredRole?: UserRole | UserRole[]) {
  if (!requiredRole || role === UserRole.SUPER_ADMIN) return true;
  return Array.isArray(requiredRole) ? requiredRole.includes(role) : requiredRole === role;
}

export default function AuthGuard({ 
  children, 
  requiredRole, 
  redirectTo = '/login' 
}: AuthGuardProps) {
  const { isAuthenticated, user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const deniedHome =
    !isLoading && isAuthenticated && user && (!hasRequiredRole(user.role, requiredRole) || !isPathEnabled(user, pathname))
      ? getDashboardRoute(user.role)
      : null;

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.push(redirectTo);
    } else if (deniedHome) {
      // replace, so Back does not return to the page that was refused
      router.replace(deniedHome);
    }
  }, [isAuthenticated, isLoading, deniedHome, redirectTo, router]);

  // Stays on screen until the redirect lands, so a slow navigation is never a blank page
  if (deniedHome) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-2xl font-semibold">You do not have access to this page</h1>
        <p className="text-muted-foreground">Taking you to your dashboard.</p>
        <Button asChild>
          <Link href={deniedHome} replace>Go to my dashboard</Link>
        </Button>
      </main>
    );
  }

  if (isLoading || !isAuthenticated) {
    return (
      <div role="status" className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        <span className="sr-only">Loading</span>
      </div>
    );
  }

  return <>{children}</>;
}
