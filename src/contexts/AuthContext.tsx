"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { AuthContextType, User, LoginCredentials, SignupCredentials } from '@/types/auth.types';
import { apiClient } from '@/lib/api';
import { getDashboardRoute } from '@/lib/dashboard-route';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const isAuthenticated = !!user;

  // Restore the session from the HttpOnly cookies. /auth/me renews an
  // expired access token on its own (see apiClient.request).
  const extractUser = (payload: any): User | null => {
    if (!payload) return null;
    if (payload?.data?.user?.email) return payload.data.user as User;
    if (payload?.user?.email) return payload.user as User;
    if (payload?.data?.email && (payload?.data?.role || payload?.data?.id)) return payload.data as User;
    if (payload?.email && (payload?.role || payload?.id)) return payload as User;
    return null;
  };

  useEffect(() => {
    let cancelled = false;

    const initializeAuth = async () => {
      try {
        const response = await apiClient.getCurrentUser();
        const userData = extractUser(response as any);
        if (!cancelled && userData) {
          setUser(userData);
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
    const unsubscribe = apiClient.onSessionExpired(() => setUser(null));

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const login = async (credentials: LoginCredentials): Promise<void> => {
    try {
      setIsLoading(true);
      const response = await apiClient.login(credentials);
      
      let userData = extractUser(response as any);

      // Some backends set session cookies but return a payload shape we don't recognize.
      if (!userData) {
        try {
          const me = await apiClient.getCurrentUser();
          userData = extractUser(me as any);
        } catch {
          // ignore and throw a clear error below
        }
      }

      if (!userData) {
        console.error('Invalid login response structure:', response);
        throw new Error((response as any)?.message || 'Login failed - invalid response');
      }

      if (!userData.role) {
        console.error('User role is missing:', userData);
        throw new Error('User role is missing from backend response');
      }
      
      setUser(userData);
      const dashboardRoute = getDashboardRoute(userData.role);
      router.push(dashboardRoute);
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
      
      let userData = extractUser(response as any);
      if (!userData) {
        try {
          const me = await apiClient.getCurrentUser();
          userData = extractUser(me as any);
        } catch {
          // ignore and throw a clear error below
        }
      }

      if (!userData) {
        console.error('Invalid signup response structure:', response);
        throw new Error((response as any)?.message || 'Signup failed - invalid response');
      }

      if (!userData.role) {
        console.error('User role is missing:', userData);
        throw new Error('User role is missing from backend response');
      }
      
      setUser(userData);
      const dashboardRoute = getDashboardRoute(userData.role);
      router.push(dashboardRoute);
    } catch (error) {
      console.error('Signup error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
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
      const userData = extractUser(response as any);
      if (userData) {
        setUser(userData);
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
