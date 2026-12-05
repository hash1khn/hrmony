"use client";

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/types/auth.types';
import { featureForPath, isFeatureEnabled } from '@/lib/features';
import { getDashboardRoute as dashboardFor } from '@/lib/dashboard-route';

interface AuthGuardProps {
  children: React.ReactNode;
  requiredRole?: UserRole | UserRole[];
  redirectTo?: string;
}

export default function AuthGuard({ 
  children, 
  requiredRole, 
  redirectTo = '/login' 
}: AuthGuardProps) {
  const { isAuthenticated, user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const feature = featureForPath(pathname);
  const blocked = !!user && !!feature && !isFeatureEnabled(user, feature);

  useEffect(() => {
    if (!isLoading) {
      // Redirect to login if not authenticated
      if (!isAuthenticated) {
        router.push(redirectTo);
        return;
      }

      if (user && blocked) {
        router.replace(dashboardFor(user.role));
        return;
      }

      // Check role-based access if required role is specified
      if (requiredRole && user) {
        // Super admin can access any dashboard
        if (user.role === UserRole.SUPER_ADMIN) {
          return; // Allow access
        }
        
        // Check if user role matches required role(s)
        const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
        const hasAccess = allowedRoles.includes(user.role);
        
        if (!hasAccess) {
          // Redirect to appropriate dashboard based on user role
          const getDashboardRoute = (role: UserRole): string => {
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
                return '/employee';
            }
          };
          
          router.push(getDashboardRoute(user.role));
          return;
        }
      }
    }
  }, [isAuthenticated, user, isLoading, blocked, requiredRole, redirectTo, router]);

  // Show loading state while checking authentication
  if (isLoading || blocked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Don't render children if not authenticated or role doesn't match
  if (!isAuthenticated) {
    return null;
  }
  
  if (requiredRole && user) {
    // Super admin can access anything
    if (user.role === UserRole.SUPER_ADMIN) {
      return <>{children}</>;
    }
    
    // Check if user role matches required role(s)
    const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    const hasAccess = allowedRoles.includes(user.role);
    
    if (!hasAccess) {
      return null;
    }
  }

  return <>{children}</>;
}
