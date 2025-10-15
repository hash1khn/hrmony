"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { AuthContextType, User, LoginCredentials, SignupCredentials, UserRole } from '@/types/auth.types';
import { apiClient } from '@/lib/api';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const isAuthenticated = !!user;

  // Get dashboard route based on user role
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
        return '/admin';
    }
  };

  // Check for existing token on mount
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      // You could add a token validation endpoint here
      // For now, we'll assume the token is valid if it exists
      // In a real app, you'd validate it with the backend
      setIsLoading(false);
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (credentials: LoginCredentials): Promise<void> => {
    try {
      setIsLoading(true);
      const response = await apiClient.login(credentials);
      
      if (response.success && response.data) {
        setUser(response.data.user);
        const dashboardRoute = getDashboardRoute(response.data.user.role);
        router.push(dashboardRoute);
      } else {
        throw new Error(response.message || 'Login failed');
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
      
      if (response.success && response.data) {
        setUser(response.data.user);
        const dashboardRoute = getDashboardRoute(response.data.user.role);
        router.push(dashboardRoute);
      } else {
        throw new Error(response.message || 'Signup failed');
      }
    } catch (error) {
      console.error('Signup error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = (): void => {
    setUser(null);
    apiClient.logout();
    router.push('/login');
  };

  const updateUser = (updatedUser: User): void => {
    setUser(updatedUser);
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    signup,
    logout,
    updateUser,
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
