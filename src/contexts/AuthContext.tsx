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

  // Check for existing token on mount and validate it
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        try {
          // Validate token with backend
          const response = await apiClient.post('/auth/verify-token', { token });
          if (response.data) {
            setUser(response.data as User);
          } else {
            // Token is invalid, remove it
            localStorage.removeItem('auth_token');
          }
        } catch (error) {
          console.error('Token validation failed:', error);
          // Token is invalid or expired, remove it
          localStorage.removeItem('auth_token');
        }
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (credentials: LoginCredentials): Promise<void> => {
    try {
      setIsLoading(true);
      const response = await apiClient.login(credentials);
      
      console.log('Login response:', response); // Debug log
      
      if (response.data && response.data.user) {
        const userData = response.data.user;
        console.log('User data from backend:', userData); // Debug log
        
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
      
      console.log('Signup response:', response); // Debug log
      
      if (response.data && response.data.user) {
        const userData = response.data.user;
        console.log('User data from backend:', userData); // Debug log
        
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
      // Call backend logout endpoint if user is authenticated
      if (user) {
        await apiClient.logout();
      }
    } catch (error) {
      console.error('Logout error:', error);
      // Continue with logout even if backend call fails
    } finally {
      // Clear local state (token is removed by apiClient.logout())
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
      const response = await apiClient.get('/auth/profile');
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
