"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { AuthContextType, User, LoginCredentials, SignupCredentials } from '@/types/auth.types';
import { apiClient } from '@/lib/api';
import { getDashboardRoute } from '@/lib/dashboard-route';
import { useAppDispatch } from '@/store/hooks';
import { clearRunsList, resetRunsQuery } from '@/store/slices/payrollSlice';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const dispatch = useAppDispatch();

  const isAuthenticated = !!user;

  const resetRunsState = useCallback(() => {
    dispatch(resetRunsQuery());
    dispatch(clearRunsList());
  }, [dispatch]);

  // Restore the session from the HttpOnly cookies. /auth/me renews an
  // expired access token on its own (see apiClient.request).
  useEffect(() => {
    let cancelled = false;

    const initializeAuth = async () => {
      try {
        const response = await apiClient.getCurrentUser();
        if (!cancelled && response.data) {
          setUser(response.data);
        }
      } catch {
        // No session (or it could not be renewed): stay signed out
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    initializeAuth();

    // Session could not be renewed mid-use: sign out locally. AuthGuard then
    // sends protected pages to /login.
    const unsubscribe = apiClient.onSessionExpired(() => {
      setUser(null);
      resetRunsState();
    });

    // A module was switched off after sign-in: reload the enabled features so
    // its pages and widgets hide (AuthGuard leaves a page that is now off).
    let featuresReload: Promise<void> | null = null;
    const unsubscribeFeatures = apiClient.onFeatureDisabled(() => {
      featuresReload ??= apiClient
        .getCurrentUser()
        .then((response) => {
          const features = response.data?.features;
          if (!cancelled && features) {
            setUser((prev) => (prev ? { ...prev, features } : prev));
          }
        })
        .catch(() => undefined)
        .finally(() => {
          featuresReload = null;
        });
    });

    return () => {
      cancelled = true;
      unsubscribe();
      unsubscribeFeatures();
    };
  }, [resetRunsState]);

  const login = async (credentials: LoginCredentials): Promise<void> => {
    try {
      setIsLoading(true);
      const response = await apiClient.login(credentials);
      
      
      if (response.data && response.data.user) {
        const userData = response.data.user;
        
        if (!userData.role) {
          console.error('User role is missing:', userData);
          throw new Error('User role is missing from backend response');
        }
        
        setUser(userData);
        const dashboardRoute = getDashboardRoute(userData.role);
        router.push(dashboardRoute);
      } else {
        console.error('Invalid response structure:', response);
        throw new Error(response.message || 'Login failed - invalid response');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (credentials: SignupCredentials): Promise<void> => {
    try {
      setIsLoading(true);
      const response = await apiClient.signup(credentials);
      
      
      if (response.data && response.data.user) {
        const userData = response.data.user;
        
        if (!userData.role) {
          console.error('User role is missing:', userData);
          throw new Error('User role is missing from backend response');
        }
        
        setUser(userData);
        const dashboardRoute = getDashboardRoute(userData.role);
        router.push(dashboardRoute);
      } else {
        console.error('Invalid response structure:', response);
        throw new Error(response.message || 'Signup failed - invalid response');
      }
    } catch (error) {
      console.error('Signup error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Drops everything the service worker cached, so the next person on a shared
   * device cannot read this user's pages offline. Best effort: never blocks logout.
   */
  const clearCacheStorage = (): void => {
    if (typeof window === 'undefined' || !('caches' in window)) return;
    caches
      .keys()
      .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
      .catch(() => undefined);
  };

  const logout = async (): Promise<void> => {
    try {
      // Revokes the session and clears the cookies server-side
      await apiClient.logout();
    } catch (error) {
      console.error('Logout error:', error);
      // Continue with logout even if backend call fails
    } finally {
      // Clear local state
      setUser(null);
      resetRunsState();
      clearCacheStorage();
      router.push('/login');
    }
  };

  const updateUser = (updatedUser: User): void => {
    setUser(updatedUser);
  };

  // Method to refresh user data from backend
  const refreshUser = async (): Promise<void> => {
    try {
      const response = await apiClient.get('/user/profile');
      if (response.data) {
        setUser((prev) => ({ ...(response.data as User), features: prev?.features }));
      }
    } catch (error) {
      console.error('Failed to refresh user data:', error);
      // If refresh fails, user might be logged out
      logout();
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    signup,
    logout,
    updateUser,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
