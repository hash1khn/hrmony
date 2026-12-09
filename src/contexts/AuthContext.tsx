"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { AuthContextType, User, LoginCredentials, SignupCredentials } from '@/types/auth.types';
import { apiClient, subscribeToSessionCleared } from '@/lib/api';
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

  // Keep React state in sync when the API client discards credentials
  // (expired access token, rejected refresh, logout, password reset).
  useEffect(() => {
    return subscribeToSessionCleared(() => setUser(null));
  }, []);

  // Establish a session on mount via the httpOnly refresh cookie. A failed
  // restore stays silent here; AuthGuard redirects on protected pages.
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const restoredUser = await apiClient.restoreSession();
        setUser(restoredUser);
      } catch (error) {
        console.error('Session restore failed:', error);
        apiClient.clearSession();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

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

  const logout = async (): Promise<void> => {
    try {
      // Always call logout: it revokes the refresh family server-side and
      // clears local tokens even if React state has not caught up yet.
      await apiClient.logout();
    } catch (error) {
      console.error('Logout error:', error);
      // Continue with logout even if backend call fails
    } finally {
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
