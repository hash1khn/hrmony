"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { AuthContextType, User, LoginCredentials, SignupCredentials } from '@/types/auth.types';
import { apiClient } from '@/lib/api';
import { getDashboardRoute } from '@/lib/dashboard-route';
import { rememberSession, shouldRestoreSession } from '@/lib/session-hint';
import { useAppDispatch } from '@/store/hooks';
import { resetSession } from '@/store';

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

  const clearSessionData = useCallback(() => {
    dispatch(resetSession());
  }, [dispatch]);

  // Restore the session from the HttpOnly cookies. /auth/me renews an
  // expired access token on its own (see apiClient.request).
  useEffect(() => {
    let cancelled = false;

    const initializeAuth = async () => {
      try {
        if (!shouldRestoreSession(window.location.pathname)) return;
        const response = await apiClient.getCurrentUser();
        if (!cancelled && response.data) {
          setUser(response.data);
          rememberSession(true);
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
      rememberSession(false);
      clearSessionData();
    });

    let featuresReload: Promise<void> | null = null;
    const unsubscribeFeatures = apiClient.onFeatureDisabled(() => {
      featuresReload ??= apiClient
        .getCurrentUser()
        .then((response) => {
          const features = response.data?.features;
          if (!cancelled && features) {
            setUser((prev) => (prev && prev.features?.join() !== features.join() ? { ...prev, features } : prev));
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
  }, [clearSessionData]);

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
        rememberSession(true);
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

  /**
   * Creates the account without signing in. Every new organization starts as
   * pending and the API refuses its users until a super admin approves it.
   */
  const signup = async (credentials: SignupCredentials): Promise<void> => {
    try {
      setIsLoading(true);
      await apiClient.signup(credentials);
      // The API still sets session cookies on signup. They are useless until
      // approval and would make every later page load fail with a 401.
      await apiClient.logout();
      rememberSession(false);
      setUser(null);
      clearSessionData();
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
      rememberSession(false);
      setUser(null);
      clearSessionData();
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
        setUser(response.data as User);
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
