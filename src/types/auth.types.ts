export enum UserRole {
  SUPER_ADMIN = "super_admin",
  ADMIN = "admin",
  HR_MANAGER = "hr_manager",
  EMPLOYEE = "employee",
}

export enum AccountStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  SUSPENDED = "suspended",
}

export interface User {
  id: string;
  user_id?: number;
  email: string;
  phone?: string;
  role: UserRole;
  organization_id?: number;
  account_status: AccountStatus;
  first_name?: string;
  last_name?: string;
}

export interface AuthResponse {
  // The session itself is set as HttpOnly cookies, never returned in the body
  data: {
    user: User;
  };
  status: number;
  message: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone?: string;
  organization_name?: string;
  /** Slug of a public plan chosen on the pricing page */
  plan_slug?: string;
  subdomain?: string;
  role?: UserRole;
}

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  signup: (credentials: SignupCredentials) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
  refreshUser: () => Promise<void>;
}

export interface ApiResponse<T = any> {
  data?: T;
  status: number;
  message: string;
}
