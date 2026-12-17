import { useAuth as useAuthContext } from "@/contexts/AuthContext";
import { UserRole } from "@/types/auth.types";

export const useAuth = useAuthContext;

// Custom hook for login with error handling
export function useLogin() {
  const { login, isLoading } = useAuth();

  const handleLogin = async (credentials: {
    email: string;
    password: string;
  }) => {
    try {
      await login(credentials);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Login failed",
      };
    }
  };

  return { login: handleLogin, isLoading };
}

// Custom hook for signup with error handling
export function useSignup() {
  const { signup, isLoading } = useAuth();

  const handleSignup = async (credentials: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    phone?: string;
    organization_name?: string;
    plan_slug?: string;
    subdomain?: string;
    role?: UserRole;
  }) => {
    try {
      await signup(credentials);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Signup failed",
      };
    }
  };

  return { signup: handleSignup, isLoading };
}
// ✅ Custom hook for logout with error handling
export function useLogout() {
  const { logout, isLoading } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Logout failed",
      };
    }
  };

  return { logout: handleLogout, isLoading };
}
