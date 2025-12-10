import {
  ApiResponse,
  AuthResponse,
  LoginCredentials,
  SignupCredentials,
} from "@/types/auth.types";
import {
  Department,
  CreateDepartmentDto,
  UpdateDepartmentDto,
  DepartmentQueryDto,
  DepartmentResponse,
  DepartmentListResponse,
  DepartmentEmployee,
  DepartmentJob,
} from "@/types/department.types";
import {
  Organization,
  UpdateOrganizationDto,
} from "@/types/organization.types";
import {
  LeaveType,
  CreateLeaveTypeDto,
  UpdateLeaveTypeDto,
  LeavePolicy,
  LeavePolicyWithType,
  CreateLeavePolicyDto,
  UpdateLeavePolicyDto,
} from "@/types/leave.types";
import {
  Employee,
  CreateEmployeeDto,
  UpdateEmployeeDto,
  EmployeeFilters,
} from "@/types/employee.types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;

    const defaultHeaders: Record<string, string> = {
      "Content-Type": "application/json",
    };

    // Add authorization header if token exists
    const token = this.getToken();
    if (token) {
      defaultHeaders["Authorization"] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    try {
      console.log('API Request:', { 
        url, 
        method: config.method, 
        headers: config.headers,
        body: config.body 
      });
      
      const response = await fetch(url, config);
      
      // Check if response has content before trying to parse JSON
      const contentType = response.headers.get('content-type');
      let data;
      
      if (contentType && contentType.includes('application/json')) {
        const text = await response.text();
        try {
          data = text ? JSON.parse(text) : {};
        } catch (parseError) {
          console.error('Failed to parse JSON response:', text);
          throw new Error(`Invalid JSON response: ${text.substring(0, 100)}`);
        }
      } else {
        const text = await response.text();
        data = text ? { message: text } : {};
      }

      console.log('API Response:', { 
        status: response.status, 
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        data 
      });

      if (!response.ok) {
        // Handle 401 Unauthorized - token is invalid or expired
        if (response.status === 401) {
          this.removeToken();
          // You might want to redirect to login here, but we'll let the AuthContext handle it
        }

        // Handle validation errors (array of messages)
        if (Array.isArray(data.message)) {
          throw new Error(data.message.join(', '));
        }

        // Handle NestJS error format
        if (data.statusCode && data.message) {
          throw new Error(Array.isArray(data.message) ? data.message.join(', ') : data.message);
        }

        throw new Error(
          data.message || data.error || `HTTP error! status: ${response.status}`
        );
      }

      return data;
    } catch (error) {
      console.error("API request failed:", error);
      console.error("Request URL:", url);
      console.error("Request config:", config);

      // Provide more specific error messages
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        throw new Error(
          `Cannot connect to backend server. Please check if the backend is running on ${this.baseURL}`
        );
      }

      throw error;
    }
  }

  private getToken(): string | null {
    if (typeof window !== "undefined") {
      return localStorage.getItem("auth_token");
    }
    return null;
  }

  private setToken(token: string): void {
    if (typeof window !== "undefined") {
      localStorage.setItem("auth_token", token);
    }
  }

  private removeToken(): void {
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token");
    }
  }

  // Auth endpoints
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await this.request<AuthResponse["data"]>("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });

    if (response.data?.access_token) {
      this.setToken(response.data.access_token);
    }

    return response as AuthResponse;
  }

  async signup(credentials: SignupCredentials): Promise<AuthResponse> {
    const response = await this.request<AuthResponse["data"]>("/auth/signup", {
      method: "POST",
      body: JSON.stringify(credentials),
    });

    if (response.data?.access_token) {
      this.setToken(response.data.access_token);
    }

    return response as AuthResponse;
  }

  async logout(): Promise<void> {
    console.log("Logging out...");

    // Remove token after the request (whether successful or not)
    this.removeToken();
  }

  // Generic methods for other API calls
  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: "GET" });
  }

  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: "DELETE" });
  }

  // Department API methods
  async createDepartment(
    data: CreateDepartmentDto
  ): Promise<ApiResponse<Department>> {
    return this.request<Department>("/department/create", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getDepartments(
    query?: DepartmentQueryDto
  ): Promise<ApiResponse<Department[]>> {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.search) params.append("search", query.search);

    const endpoint = `/department/search${
      params.toString() ? `?${params.toString()}` : ""
    }`;
    return this.request<Department[]>(endpoint, { method: "GET" });
  }

  async getDepartmentById(id: number): Promise<ApiResponse<Department>> {
    return this.request<Department>(`/department/one/${id}`, { method: "GET" });
  }

  async updateDepartment(
    id: number,
    data: UpdateDepartmentDto
  ): Promise<ApiResponse<Department>> {
    return this.request<Department>(`/department/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteDepartment(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/department/delete/${id}`, { method: "DELETE" });
  }

  async getDepartmentEmployees(
    id: number
  ): Promise<ApiResponse<DepartmentEmployee[]>> {
    return this.request<DepartmentEmployee[]>(`/department/employees/${id}`, {
      method: "GET",
    });
  }

  async getDepartmentJobs(id: number): Promise<ApiResponse<DepartmentJob[]>> {
    return this.request<DepartmentJob[]>(`/department/jobs/${id}`, {
      method: "GET",
    });
  }

  // Organization API methods
  async getOrganization(): Promise<ApiResponse<Organization>> {
    return this.request<Organization>("/organization/my-organization", {
      method: "GET",
    });
  }

  async updateOrganization(
    id: number,
    data: UpdateOrganizationDto
  ): Promise<ApiResponse<Organization>> {
    return this.request<Organization>(`/organization/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  // Leave Type API methods
  async createLeaveType(
    data: CreateLeaveTypeDto
  ): Promise<ApiResponse<LeaveType>> {
    return this.request<LeaveType>("/organization/leave-type/create", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getLeaveTypes(): Promise<ApiResponse<LeaveType[]>> {
    return this.request<LeaveType[]>("/organization/leave-type/all", {
      method: "GET",
    });
  }

  async getLeaveTypeById(id: number): Promise<ApiResponse<LeaveType>> {
    return this.request<LeaveType>(`/organization/leave-type/one/${id}`, {
      method: "GET",
    });
  }

  async updateLeaveType(
    id: number,
    data: UpdateLeaveTypeDto
  ): Promise<ApiResponse<LeaveType>> {
    return this.request<LeaveType>(`/organization/leave-type/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteLeaveType(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/organization/leave-type/delete/${id}`, {
      method: "DELETE",
    });
  }

  // Leave Policy API methods
  async createLeavePolicy(
    data: CreateLeavePolicyDto
  ): Promise<ApiResponse<LeavePolicyWithType>> {
    return this.request<LeavePolicyWithType>(
      "/organization/leave-policy/create",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  }

  async getLeavePolicies(): Promise<ApiResponse<LeavePolicyWithType[]>> {
    return this.request<LeavePolicyWithType[]>(
      "/organization/leave-policy/all",
      {
        method: "GET",
      }
    );
  }

  async getLeavePolicyById(
    id: number
  ): Promise<ApiResponse<LeavePolicyWithType>> {
    return this.request<LeavePolicyWithType>(
      `/organization/leave-policy/one/${id}`,
      {
        method: "GET",
      }
    );
  }

  async updateLeavePolicy(
    id: number,
    data: UpdateLeavePolicyDto
  ): Promise<ApiResponse<LeavePolicyWithType>> {
    return this.request<LeavePolicyWithType>(
      `/organization/leave-policy/update/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      }
    );
  }

  async deleteLeavePolicy(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/organization/leave-policy/delete/${id}`, {
      method: "DELETE",
    });
  }

  // Employee API methods - Base URL: /api/employee
  async createEmployee(
    data: any
  ): Promise<ApiResponse<any>> {
    return this.request<any>("/api/employee/create", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async searchEmployees(
    params?: {
      page?: number;
      limit?: number;
      search?: string;
      department_id?: number;
      employment_status?: string;
      manager_id?: number;
      position?: string;
      hire_date_from?: string;
      hire_date_to?: string;
      role?: string;
    }
  ): Promise<ApiResponse<{ items: any[]; pagination: any }>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.limit) queryParams.append("limit", params.limit.toString());
    if (params?.search) queryParams.append("search", params.search);
    if (params?.department_id) queryParams.append("department_id", params.department_id.toString());
    if (params?.employment_status) queryParams.append("employment_status", params.employment_status);
    if (params?.manager_id) queryParams.append("manager_id", params.manager_id.toString());
    if (params?.position) queryParams.append("position", params.position);
    if (params?.hire_date_from) queryParams.append("hire_date_from", params.hire_date_from);
    if (params?.hire_date_to) queryParams.append("hire_date_to", params.hire_date_to);
    if (params?.role) queryParams.append("role", params.role);

    const endpoint = `/employee/search${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
    return this.request<{ items: any[]; pagination: any }>(endpoint, { method: "GET" });
  }

  async getEmployeeById(id: number): Promise<ApiResponse<any>> {
    return this.request<any>(`/employee/one/${id}`, { method: "GET" });
  }

  async updateEmployee(
    id: number,
    data: UpdateEmployeeDto
  ): Promise<ApiResponse<any>> {
    return this.request<any>(`/api/employee/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteEmployee(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/api/employee/delete/${id}`, { method: "DELETE" });
  }

  async getEmployeesByDepartment(
    departmentId: number,
    params?: { page?: number; limit?: number }
  ): Promise<ApiResponse<{ items: any[]; pagination: any }>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.limit) queryParams.append("limit", params.limit.toString());

    const endpoint = `/api/employee/department/${departmentId}${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
    return this.request<{ items: any[]; pagination: any }>(endpoint, { method: "GET" });
  }

  async getEmployeesByManager(
    managerId: number,
    params?: { page?: number; limit?: number }
  ): Promise<ApiResponse<{ items: any[]; pagination: any }>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.limit) queryParams.append("limit", params.limit.toString());

    const endpoint = `/api/employee/manager/${managerId}${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
    return this.request<{ items: any[]; pagination: any }>(endpoint, { method: "GET" });
  }

  async getMyTeam(
    params?: { page?: number; limit?: number }
  ): Promise<ApiResponse<{ items: any[]; pagination: any }>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.limit) queryParams.append("limit", params.limit.toString());

    const endpoint = `/api/employee/my-team${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
    return this.request<{ items: any[]; pagination: any }>(endpoint, { method: "GET" });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
