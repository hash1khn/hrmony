import {
  ApiResponse,
  AuthResponse,
  LoginCredentials,
  SignupCredentials,
  User,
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
  CalendarFeedItem,
} from "@/types/organization.types";
import {
  Plan,
  CreatePlanDto,
  UpdatePlanDto,
  PlanPaginatedResponse,
} from "@/types/plan.types";
import {
  LeaveType,
  CreateLeaveTypeDto,
  UpdateLeaveTypeDto,
  LeavePolicy,
  LeavePolicyWithType,
  CreateLeavePolicyDto,
  UpdateLeavePolicyDto,
  LeaveListQueryParams,
  LeaveListPaginationMeta,
} from "@/types/leave.types";
import {
  Employee,
  CreateEmployeeDto,
  UpdateEmployeeDto,
  EmployeeFilters,
} from "@/types/employee.types";
import {
  Ticket,
  CreateTicketDto,
  UpdateTicketDto,
  TicketQueryDto,
  PaginatedTicketResponse,
} from "@/types/ticket.types";
import {
  Attendance,
  MarkAttendanceDto,
  UpdateAttendanceDto,
  MyAttendanceQueryDto,
  AttendanceQueryDto,
  MyAttendanceResponse,
  PaginatedAttendanceResponse,
} from "@/types/attendance.types";
import {
  Payroll,
  PayrollWithDetails,
  PayrollRun,
  CreatePayrollDto,
  UpdatePayrollDto,
  PayrollQueryDto,
  PaginatedPayrollResponse,
  CreateRunDto,
  UpdateRunEmployeeDto,
  OrgPayrollSettings,
  Allowance,
  CreateAllowanceDto,
  EmployeeLoan,
  CreateLoanDto,
} from "@/types/payroll.types";
import {
  Job,
  CreateJobDto,
  UpdateJobDto,
  JobQueryDto,
  Candidate,
  CandidateQueryDto,
} from "@/types/job.types";
import {
  Announcement,
  CreateAnnouncementDto,
  UpdateAnnouncementDto,
  AnnouncementQuery,
  AnnouncementPaginatedResponse,
} from "@/types/announcement";
import {
  Notification,
  NotificationListResponse,
  UnreadCountResponse,
} from "@/types/notification.types";

/**
 * Access tokens live in memory only. The refresh token is an httpOnly cookie
 * managed by the browser; JavaScript never sees or stores it.
 */
let accessToken: string | null = null;
let tokenExpiresAt: number | null = null;

/** Refresh just before expiry so requests never race the server's clock. */
const ACCESS_TOKEN_EXPIRY_SKEW_MS = 60_000;

/** Public endpoints must never trigger the refresh interceptor. */
const NON_REFRESHABLE_ENDPOINTS = new Set([
  "/auth/login",
  "/auth/signup",
  "/auth/refresh",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/verify-token",
]);

type SessionListener = () => void;
const sessionListeners = new Set<SessionListener>();

/** Notify React (or any other consumer) when credentials are discarded. */
export function subscribeToSessionCleared(listener: SessionListener): () => void {
  sessionListeners.add(listener);
  return () => sessionListeners.delete(listener);
}

/**
 * One refresh at a time for the whole app. Two simultaneous refreshes with
 * the same token are treated as reuse by the backend and revoke the family.
 */
let refreshInFlight: Promise<boolean> | null = null;

interface TokenResponse {
  access_token: string;
  expires_in?: number;
}

function isNonRefreshableEndpoint(path: string): boolean {
  return NON_REFRESHABLE_ENDPOINTS.has(path.split("?")[0].toLowerCase());
}

/**
 * Resolves the API origin for `fetch`.
 * - If `NEXT_PUBLIC_API_URL` is set, it wins (direct to your API host).
 * - In the browser with no env: same-origin `/api/backend/...` (see `next.config.ts` rewrites → Nest).
 * - On the server with no env: `BACKEND_URL` or `http://127.0.0.1:8080` (SSR / scripts).
 */
function resolveApiBaseUrl(fixedFromEnv?: string | null): string {
  const trimmed = fixedFromEnv?.trim().replace(/\/$/, "");
  if (trimmed) return trimmed;
  if (typeof window !== "undefined") {
    return `${window.location.origin.replace(/\/$/, "")}/api/backend`;
  }
  const serverFallback =
    (typeof process !== "undefined" &&
      process.env.BACKEND_URL?.trim().replace(/\/$/, "")) ||
    "http://127.0.0.1:8080";
  return serverFallback;
}

/** Same base URL logic as `apiClient` (for raw `fetch` outside the client). */
export function getApiBaseUrl(): string {
  return resolveApiBaseUrl(process.env.NEXT_PUBLIC_API_URL?.trim() || undefined);
}

export class ApiClient {
  constructor(private readonly fixedBase?: string | null) {}

  private getBaseUrl(): string {
    return resolveApiBaseUrl(this.fixedBase ?? null);
  }

  private getToken(): string | null {
    return accessToken;
  }

  private setToken(token: string): void {
    accessToken = token;
  }

  /** Persist the access token returned by login/signup/refresh/change-password. */
  private storeTokenPair(tokens?: Partial<TokenResponse> | null): void {
    if (!tokens) return;
    if (tokens.access_token) this.setToken(tokens.access_token);
    if (
      typeof tokens.expires_in === "number" &&
      Number.isFinite(tokens.expires_in)
    ) {
      tokenExpiresAt = Date.now() + tokens.expires_in * 1000;
    }
  }

  private extractAccessToken(data: any): TokenResponse | null {
    // Backend responses are wrapped in `{ data, status, message }`.
    const payload = data?.data ?? data;
    if (payload?.access_token) return payload as TokenResponse;
    return null;
  }

  /** True while an access token is held in memory. */
  hasSession(): boolean {
    return accessToken !== null;
  }

  /** Current access token for the few raw-fetch call sites outside this client. */
  getAccessToken(): string | null {
    return accessToken;
  }

  /** Clear in-memory credentials and let subscribers (AuthContext) drop the user. */
  clearSession(): void {
    accessToken = null;
    tokenExpiresAt = null;
    sessionListeners.forEach((listener) => listener());
  }

  private redirectToLogin(): void {
    if (typeof window === "undefined") return;
    if (window.location.pathname === "/login") return;
    window.location.assign("/login");
  }

  private shouldRefreshProactively(): boolean {
    if (!accessToken) return false;
    return (
      tokenExpiresAt !== null &&
      tokenExpiresAt - Date.now() <= ACCESS_TOKEN_EXPIRY_SKEW_MS
    );
  }

  /**
   * Single-flight refresh. All callers share the same in-flight promise, so
   * N concurrent 401s produce exactly one POST /auth/refresh.
   */
  private refreshAccessToken(redirectOnFailure = true): Promise<boolean> {
    if (!refreshInFlight) {
      refreshInFlight = this.performRefresh(redirectOnFailure).finally(() => {
        refreshInFlight = null;
      });
    }
    return refreshInFlight;
  }

  /**
   * Direct fetch: intentionally bypasses `request()` to avoid recursion.
   * The httpOnly refresh cookie is sent by the browser; no token is read here.
   */
  private async performRefresh(redirectOnFailure: boolean): Promise<boolean> {
    try {
      const url = `${this.getBaseUrl().replace(/\/$/, "")}/auth/refresh`;
      const response = await fetch(url, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });

      const text = await response.text();
      const data = text ? JSON.parse(text) : {};
      if (!response.ok) {
        throw new Error(
          data?.message || `Refresh failed with status ${response.status}`
        );
      }

      const tokens = this.extractAccessToken(data);
      if (!tokens) {
        throw new Error("Refresh response did not include an access token");
      }

      this.storeTokenPair(tokens);
      return true;
    } catch (error) {
      // Expired, malformed, reused or revoked refresh cookies end the session.
      if (redirectOnFailure) {
        console.error("Refresh token exchange failed:", error);
      }
      this.clearSession();
      // Session restore runs on every page load, including public pages, so
      // route guards (AuthGuard) own the redirect in that case.
      if (redirectOnFailure) this.redirectToLogin();
      return false;
    }
  }

  private async parseResponse(response: Response): Promise<any> {
    const contentType = response.headers.get("content-type");
    const text = await response.text();
    if (!text) return {};
    if (!contentType || !contentType.includes("application/json")) {
      return { message: text };
    }
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(`Invalid JSON response: ${text.substring(0, 100)}`);
    }
  }

  private async send(
    url: string,
    options: RequestInit
  ): Promise<{ response: Response; data: any }> {
    const defaultHeaders: Record<string, string> = {
      "Content-Type": "application/json",
    };

    // Always read the current token: it may have been rotated by a refresh.
    const token = this.getToken();
    if (token) {
      defaultHeaders["Authorization"] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      ...options,
      // Required so the browser accepts Set-Cookie when the API is on a
      // different origin (NEXT_PUBLIC_API_URL), and harmless same-origin.
      credentials: "include",
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    const response = await fetch(url, config);
    return { response, data: await this.parseResponse(response) };
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    internal: { skipRefresh?: boolean } = {}
  ): Promise<ApiResponse<T>> {
    const base = this.getBaseUrl().replace(/\/$/, "");
    const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const url = `${base}${path}`;
    const skipRefresh =
      internal.skipRefresh === true || isNonRefreshableEndpoint(path);

    try {
      // Proactive rotation keeps short-lived tokens from expiring mid-request.
      if (!skipRefresh && this.shouldRefreshProactively()) {
        if (!(await this.refreshAccessToken())) {
          throw new Error("Session expired. Please sign in again.");
        }
      }

      let { response, data } = await this.send(url, options);

      if (response.status === 401 && !skipRefresh) {
        const refreshed = await this.refreshAccessToken();
        if (refreshed) {
          // Single retry with the rotated access token.
          ({ response, data } = await this.send(url, options));
        } else {
          throw new Error(
            data?.message || "Session expired. Please sign in again."
          );
        }
      }

      if (!response.ok) {
        if (Array.isArray(data?.message)) {
          throw new Error(data.message.join(", "));
        }
        if (data?.statusCode && data?.message) {
          throw new Error(data.message);
        }
        throw new Error(
          data?.message || data?.error || `HTTP error! status: ${response.status}`
        );
      }

      return data;
    } catch (error) {
      // Never log Authorization headers or token bodies.
      console.error("API request failed:", endpoint, error);

      if (error instanceof TypeError && error.message === "Failed to fetch") {
        const hint = base.includes("/api/backend")
          ? " Ensure the Nest API is running and matches BACKEND_URL in next.config, or set NEXT_PUBLIC_API_URL to your API base."
          : " Ensure the API is reachable and CORS allows this origin, or set NEXT_PUBLIC_API_URL.";
        throw new Error(`Cannot reach API at ${base}.${hint} Request: ${url}`);
      }

      throw error;
    }
  }

  // Auth endpoints
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await this.request<AuthResponse["data"]>("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });

    this.clearSession();
    this.storeTokenPair(response.data);

    return response as AuthResponse;
  }

  async signup(credentials: SignupCredentials): Promise<AuthResponse> {
    const response = await this.request<AuthResponse["data"]>("/auth/signup", {
      method: "POST",
      body: JSON.stringify(credentials),
    });

    this.clearSession();
    this.storeTokenPair(response.data);

    return response as AuthResponse;
  }

  /**
   * Establish a session on app mount. There is no access token after a page
   * reload, so the httpOnly cookie is exchanged for a fresh one.
   */
  async restoreSession(): Promise<User | null> {
    const verify = async (token: string): Promise<User | null> => {
      const response = await this.request<User>(
        "/auth/verify-token",
        { method: "POST", body: JSON.stringify({ token }) },
        { skipRefresh: true }
      );
      return response.data ?? null;
    };

    if (accessToken && !this.shouldRefreshProactively()) {
      try {
        const user = await verify(accessToken);
        if (user) return user;
      } catch {
        // Stale in-memory token: fall through to the refresh cookie.
      }
    }

    if (!(await this.refreshAccessToken(false))) return null;

    try {
      return await verify(accessToken as string);
    } catch (error) {
      console.error("Session restore failed after refresh:", error);
      this.clearSession();
      this.redirectToLogin();
      return null;
    }
  }

  async logout(): Promise<void> {
    // A 401 here triggers the same single-flight refresh as any other
    // protected request, so an expired access token can still revoke the
    // refresh-token family server-side.
    try {
      await this.request<null>("/auth/logout", { method: "POST" });
    } catch (error) {
      console.error("Server-side logout failed:", error);
    }

    // Always discard in-memory credentials, even if the backend call failed.
    this.clearSession();
  }

  async forgotPassword(email: string): Promise<ApiResponse<null>> {
    return this.request<null>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(token: string, password: string): Promise<ApiResponse<null>> {
    const response = await this.request<null>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    });

    // Password reset revokes every session on the backend.
    this.clearSession();
    return response;
  }

  async changePassword(
    currentPassword: string,
    newPassword: string,
  ): Promise<ApiResponse<TokenResponse>> {
    const response = await this.request<TokenResponse>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({
        current_password: currentPassword,
        new_password: newPassword,
      }),
    });

    // All previous sessions are revoked; keep this one alive with the new token.
    this.storeTokenPair(response.data);

    return response;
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

  // Plans API methods (super admin)
  async getPlans(query?: {
    page?: number;
    limit?: number;
    search?: string;
    is_active?: boolean;
  }): Promise<ApiResponse<PlanPaginatedResponse>> {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", String(query.page));
    if (query?.limit) params.append("limit", String(query.limit));
    if (query?.search) params.append("search", query.search);
    if (query?.is_active !== undefined)
      params.append("is_active", String(query.is_active));
    const qs = params.toString();
    return this.request<PlanPaginatedResponse>(
      `/plans/search${qs ? `?${qs}` : ""}`,
      { method: "GET" }
    );
  }

  async createPlan(data: CreatePlanDto): Promise<ApiResponse<Plan>> {
    return this.request<Plan>("/plans/create", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updatePlan(id: number, data: UpdatePlanDto): Promise<ApiResponse<Plan>> {
    return this.request<Plan>(`/plans/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deletePlan(id: number): Promise<ApiResponse<{ id: number }>> {
    return this.request<{ id: number }>(`/plans/delete/${id}`, {
      method: "DELETE",
    });
  }

  async reorderPlans(ids: number[]): Promise<ApiResponse<{ ids: number[] }>> {
    return this.request<{ ids: number[] }>("/plans/reorder", {
      method: "PUT",
      body: JSON.stringify({ ids }),
    });
  }

  // Super admin: all organizations
  async searchOrganizations(query?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<ApiResponse<{ items: Organization[]; pagination: PlanPaginatedResponse["pagination"] }>> {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", String(query.page));
    if (query?.limit) params.append("limit", String(query.limit));
    if (query?.search) params.append("search", query.search);
    const qs = params.toString();
    return this.request(`/organization/search${qs ? `?${qs}` : ""}`, {
      method: "GET",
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

  /** List leave applications (HR/Admin see org; managers see team per backend rules). */
  async getLeaves(
    params?: LeaveListQueryParams
  ): Promise<
    ApiResponse<{ items: unknown[]; pagination: LeaveListPaginationMeta }>
  > {
    const searchParams = new URLSearchParams();
    if (params?.employee_id != null)
      searchParams.set("employee_id", String(params.employee_id));
    if (params?.department_id != null)
      searchParams.set("department_id", String(params.department_id));
    if (params?.leave_type_id != null)
      searchParams.set("leave_type_id", String(params.leave_type_id));
    if (params?.status) searchParams.set("status", params.status);
    if (params?.from) searchParams.set("from", params.from);
    if (params?.to) searchParams.set("to", params.to);
    if (params?.page != null) searchParams.set("page", String(params.page));
    if (params?.limit != null) searchParams.set("limit", String(params.limit));
    const q = searchParams.toString();
    return this.request<{ items: unknown[]; pagination: LeaveListPaginationMeta }>(
      `/leaves${q ? `?${q}` : ""}`,
      { method: "GET" }
    );
  }

  async approveLeave(
    id: number,
    body: {
      status: "approved" | "rejected";
      comments?: string;
    }
  ): Promise<ApiResponse<unknown>> {
    return this.request<unknown>(`/leaves/${id}/approve`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  }

  async applyLeave(data: {
    leave_type_id: number;
    start_date: string;
    end_date: string;
    reason?: string;
    /** HR/Admin only — target user id (same as employees.user_id) */
    employee_id?: number;
  }): Promise<ApiResponse<any>> {
    return this.request<any>("/leaves/apply", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getMyLeaves(params?: {
    status?: string;
    from?: string;
    to?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<any>> {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.from) qs.set("from", params.from);
    if (params?.to) qs.set("to", params.to);
    if (params?.page != null) qs.set("page", String(params.page));
    if (params?.limit != null) qs.set("limit", String(params.limit));
    const q = qs.toString();
    return this.request<any>(`/leaves/my${q ? `?${q}` : ""}`, { method: "GET" });
  }

  async cancelLeave(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/leaves/${id}`, { method: "DELETE" });
  }

  async updateProfile(data: {
    first_name?: string;
    last_name?: string;
    phone?: string;
    date_of_birth?: string;
    image_url?: string;
  }): Promise<ApiResponse<any>> {
    return this.request<any>("/user/update-profile", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  /** Update pending leave (dates, type, reason). Resets approval workflow on the server. */
  async updatePendingLeave(
    id: number,
    body: {
      start_date: string;
      end_date: string;
      leave_type_id: number;
      reason?: string;
    }
  ): Promise<ApiResponse<unknown>> {
    return this.request<unknown>(`/leaves/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  }

  // Employee API methods - Base URL: /api/employee
  async getMyEmployee(): Promise<ApiResponse<any>> {
    return this.request<any>("/employee/me", { method: "GET" });
  }

  async createEmployee(
    data: any
  ): Promise<ApiResponse<any>> {
    return this.request<any>("/employee/create", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async bulkCreateEmployees(data: {
    employees: Record<string, unknown>[];
  }): Promise<ApiResponse<any>> {
    return this.request<any>("/employee/bulk-create", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // Penalty API methods
  async createPenalty(data: any): Promise<ApiResponse<any>> {
    return this.request<any>("/organization/penalty/create", {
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
    if (params?.limit) {
      const safeLimit = Math.min(Math.max(params.limit, 1), 100);
      queryParams.append("limit", safeLimit.toString());
    }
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
    return this.request<any>(`/employee/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async getPenalties(includeInactive: boolean = false): Promise<ApiResponse<any[]>> {
    const endpoint = `/organization/penalty/all${includeInactive ? '?includeInactive=true' : ''}`;
    return this.request<any[]>(endpoint, { method: "GET" });
  }

  async getPenaltyById(id: number): Promise<ApiResponse<any>> {
    return this.request<any>(`/organization/penalty/one/${id}`, {
      method: "GET",
    });
  }

  async updatePenalty(id: number, data: any): Promise<ApiResponse<any>> {
    return this.request<any>(`/organization/penalty/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteEmployee(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/employee/delete/${id}`, { method: "DELETE" });
  }

  async getEmployeesByDepartment(
    departmentId: number,
    params?: { page?: number; limit?: number }
  ): Promise<ApiResponse<{ items: any[]; pagination: any }>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.limit) queryParams.append("limit", params.limit.toString());

    const endpoint = `/employee/department/${departmentId}${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
    return this.request<{ items: any[]; pagination: any }>(endpoint, { method: "GET" });
  }

  async getEmployeesByManager(
    managerId: number,
    params?: { page?: number; limit?: number }
  ): Promise<ApiResponse<{ items: any[]; pagination: any }>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.limit) queryParams.append("limit", params.limit.toString());

    const endpoint = `/employee/manager/${managerId}${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
    return this.request<{ items: any[]; pagination: any }>(endpoint, { method: "GET" });
  }

  async getMyTeam(
    params?: { page?: number; limit?: number }
  ): Promise<ApiResponse<{ items: any[]; pagination: any }>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.limit) queryParams.append("limit", params.limit.toString());

    const endpoint = `/employee/my-team${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
    return this.request<{ items: any[]; pagination: any }>(endpoint, { method: "GET" });
  }

  async getMyTeamAttendance(): Promise<ApiResponse<{ members: any[] }>> {
    return this.request<{ members: any[] }>("/attendance/my-team", { method: "GET" });
  }

  async deletePenalty(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/organization/penalty/delete/${id}`, {
      method: "DELETE",
    });
  }

  // Tax Slab API methods
  async createTaxSlab(data: any): Promise<ApiResponse<any>> {
    return this.request<any>("/organization/tax-slab/create", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getTaxSlabs(): Promise<ApiResponse<any[]>> {
    return this.request<any[]>("/organization/tax-slab/all", {
      method: "GET",
    });
  }

  async getTaxSlabById(id: number): Promise<ApiResponse<any>> {
    return this.request<any>(`/organization/tax-slab/one/${id}`, {
      method: "GET",
    });
  }

  async updateTaxSlab(id: number, data: any): Promise<ApiResponse<any>> {
    return this.request<any>(`/organization/tax-slab/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteTaxSlab(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/organization/tax-slab/delete/${id}`, {
      method: "DELETE",
    });
  }

  // Shift API methods
  async createShift(data: any): Promise<ApiResponse<any>> {
    return this.request<any>("/shift/create", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getShifts(query?: any): Promise<ApiResponse<any[]>> {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.search) params.append("search", query.search);
    if (query?.name) params.append("name", query.name);

    const endpoint = `/shift/search${params.toString() ? `?${params.toString()}` : ""}`;
    return this.request<any[]>(endpoint, { method: "GET" });
  }

  async getShiftById(id: number): Promise<ApiResponse<any>> {
    return this.request<any>(`/shift/one/${id}`, {
      method: "GET",
    });
  }

  async updateShift(id: number, data: any): Promise<ApiResponse<any>> {
    return this.request<any>(`/shift/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteShift(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/shift/delete/${id}`, {
      method: "DELETE",
    });
  }

  // Shift Assignment API methods
  async assignEmployeeToShift(data: {
    employee_id: number;
    shift_id: number;
    effective_from: string;
    effective_to?: string;
  }): Promise<ApiResponse<any>> {
    return this.request<any>("/shift/assign", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getShiftAssignments(query?: {
    page?: number;
    limit?: number;
    employee_id?: number;
  }): Promise<ApiResponse<any>> {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.employee_id) params.append("employee_id", query.employee_id.toString());

    const endpoint = `/shift/assignments${params.toString() ? `?${params.toString()}` : ""}`;
    return this.request<any>(endpoint, { method: "GET" });
  }

  async updateShiftAssignment(
    id: number,
    data: {
      shift_id?: number;
      effective_from?: string;
      effective_to?: string;
    }
  ): Promise<ApiResponse<any>> {
    return this.request<any>(`/shift/assign/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteShiftAssignment(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/shift/assign/${id}`, {
      method: "DELETE",
    });
  }

  // Shift Schedule Override API methods
  async createShiftSchedule(data: {
    employee_id: number;
    shift_id: number;
    date: string;
  }): Promise<ApiResponse<any>> {
    return this.request<any>("/shift/schedule", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getShiftSchedules(query?: {
    page?: number;
    limit?: number;
    employee_id?: number;
    from?: string;
    to?: string;
  }): Promise<ApiResponse<any>> {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.employee_id) params.append("employee_id", query.employee_id.toString());
    if (query?.from) params.append("from", query.from);
    if (query?.to) params.append("to", query.to);

    const endpoint = `/shift/schedule${params.toString() ? `?${params.toString()}` : ""}`;
    return this.request<any>(endpoint, { method: "GET" });
  }

  async updateShiftSchedule(id: number, data: {
    shift_id?: number;
    date?: string;
  }): Promise<ApiResponse<any>> {
    return this.request<any>(`/shift/schedule/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteShiftSchedule(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/shift/schedule/${id}`, {
      method: "DELETE",
    });
  }

  // Helper function to transform backend ticket data to frontend format
  private transformTicket(ticket: any): Ticket {
    const transformed: any = {
      ...ticket,
      assigned_user: null,
    };

    // Transform assigned_user from backend structure to frontend structure
    if (ticket.users_tickets_assigned_toTousers) {
      const assigned = ticket.users_tickets_assigned_toTousers;
      transformed.assigned_user = {
        id: assigned.id,
        name: `${assigned.first_name || ''} ${assigned.last_name || ''}`.trim() || 'Unknown',
        email: assigned.email || '', // Email may not be available from backend
      };
    }

    // Remove backend-specific fields
    delete transformed.users_tickets_assigned_toTousers;
    delete transformed.users_tickets_resolved_byTousers;
    delete transformed.employees;

    return transformed as Ticket;
  }

  // Ticket API methods
  async createTicket(
    data: CreateTicketDto
  ): Promise<ApiResponse<Ticket>> {
    const response = await this.request<any>("/ticket/create", {
      method: "POST",
      body: JSON.stringify(data),
    });
    
    // Transform the created ticket
    if (response.data) {
      response.data = this.transformTicket(response.data);
    }
    
    return response as ApiResponse<Ticket>;
  }

  async getMyTickets(
    query?: TicketQueryDto
  ): Promise<ApiResponse<PaginatedTicketResponse>> {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.status) params.append("status", query.status);
    if (query?.priority) params.append("priority", query.priority);
    if (query?.category) params.append("category", query.category);
    if (query?.search) params.append("search", query.search);
    if (query?.created_from) params.append("created_from", query.created_from);
    if (query?.created_to) params.append("created_to", query.created_to);

    const endpoint = `/ticket/my-tickets${
      params.toString() ? `?${params.toString()}` : ""
    }`;
    
    const response = await this.request<any>(endpoint, { method: "GET" });
    
    // Transform backend response structure to match frontend expectations
    // Backend returns: { data: { items: [], pagination: { page, limit, total, pages, hasNext, hasPrev } } }
    // Frontend expects: { data: { items: [], meta: { page, limit, total, totalPages } } }
    if (response && response.data) {
      const items = response.data.items || [];
      const pagination = response.data.pagination || {};
      
      // Transform all ticket items
      const transformedItems = items.map((ticket: any) =>
        this.transformTicket(ticket)
      );
      
      // Transform pagination to meta
      const meta = {
        total: pagination.total || 0,
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        totalPages: pagination.pages || 0,
      };
      
      return {
        ...response,
        data: {
          items: transformedItems,
          meta: meta,
        },
      } as ApiResponse<PaginatedTicketResponse>;
    }
    
    // Fallback: return empty structure if response is malformed
    return {
      ...response,
      data: {
        items: [],
        meta: {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
        },
      },
    } as ApiResponse<PaginatedTicketResponse>;
  }

  async getTicketById(id: number): Promise<ApiResponse<Ticket>> {
    const response = await this.request<any>(`/ticket/one/${id}`, { method: "GET" });
    
    // Transform the ticket data
    if (response.data) {
      response.data = this.transformTicket(response.data);
    }
    
    return response as ApiResponse<Ticket>;
  }

  async updateTicket(
    id: number,
    data: UpdateTicketDto
  ): Promise<ApiResponse<Ticket>> {
    const response = await this.request<any>(`/ticket/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
    
    // Transform the updated ticket
    if (response.data) {
      response.data = this.transformTicket(response.data);
    }
    
    return response as ApiResponse<Ticket>;
  }

  // Search all tickets (for HR Manager and Admin)
  async searchTickets(
    query?: TicketQueryDto
  ): Promise<ApiResponse<PaginatedTicketResponse>> {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", Math.min(query.limit, 100).toString());
    if (query?.status) params.append("status", query.status);
    if (query?.priority) params.append("priority", query.priority);
    if (query?.category) params.append("category", query.category);
    if (query?.search) params.append("search", query.search);
    if (query?.assigned_to) params.append("assigned_to", query.assigned_to.toString());
    if (query?.employee_id) params.append("employee_id", query.employee_id.toString());
    if (query?.created_from) params.append("created_from", query.created_from);
    if (query?.created_to) params.append("created_to", query.created_to);

    const endpoint = `/ticket/search${
      params.toString() ? `?${params.toString()}` : ""
    }`;
    
    const response = await this.request<any>(endpoint, { method: "GET" });
    
    // Transform backend response structure
    if (response && response.data) {
      const items = response.data.items || [];
      const pagination = response.data.pagination || {};
      
      const transformedItems = items.map((ticket: any) =>
        this.transformTicket(ticket)
      );
      
      const meta = {
        total: pagination.total || 0,
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        totalPages: pagination.pages || 0,
      };
      
      return {
        ...response,
        data: {
          items: transformedItems,
          meta: meta,
        },
      } as ApiResponse<PaginatedTicketResponse>;
    }
    
    return {
      ...response,
      data: {
        items: [],
        meta: {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
        },
      },
    } as ApiResponse<PaginatedTicketResponse>;
  }

  // Get assigned tickets (for HR Manager and Admin)
  async getMyAssignedTickets(
    query?: TicketQueryDto
  ): Promise<ApiResponse<PaginatedTicketResponse>> {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.status) params.append("status", query.status);
    if (query?.priority) params.append("priority", query.priority);
    if (query?.category) params.append("category", query.category);
    if (query?.search) params.append("search", query.search);

    const endpoint = `/ticket/my-assigned${
      params.toString() ? `?${params.toString()}` : ""
    }`;
    
    const response = await this.request<any>(endpoint, { method: "GET" });
    
    if (response && response.data) {
      const items = response.data.items || [];
      const pagination = response.data.pagination || {};
      
      const transformedItems = items.map((ticket: any) =>
        this.transformTicket(ticket)
      );
      
      const meta = {
        total: pagination.total || 0,
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        totalPages: pagination.pages || 0,
      };
      
      return {
        ...response,
        data: {
          items: transformedItems,
          meta: meta,
        },
      } as ApiResponse<PaginatedTicketResponse>;
    }
    
    return {
      ...response,
      data: {
        items: [],
        meta: {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
        },
      },
    } as ApiResponse<PaginatedTicketResponse>;
  }

  // Assign ticket to a user (HR Manager and Admin only)
  async assignTicket(
    id: number,
    assignedTo: number
  ): Promise<ApiResponse<Ticket>> {
    const response = await this.request<any>(`/ticket/assign/${id}`, {
      method: "PUT",
      body: JSON.stringify({ assigned_to: assignedTo }),
    });
    
    if (response.data) {
      response.data = this.transformTicket(response.data);
    }
    
    return response as ApiResponse<Ticket>;
  }

  // Update ticket status (HR Manager and Admin only)
  async updateTicketStatus(
    id: number,
    status: string
  ): Promise<ApiResponse<Ticket>> {
    const response = await this.request<any>(`/ticket/status/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
    
    if (response.data) {
      response.data = this.transformTicket(response.data);
    }
    
    return response as ApiResponse<Ticket>;
  }

  // Resolve ticket (HR Manager and Admin only)
  async resolveTicket(
    id: number,
    resolution: string
  ): Promise<ApiResponse<Ticket>> {
    const response = await this.request<any>(`/ticket/resolve/${id}`, {
      method: "PUT",
      body: JSON.stringify({ resolution }),
    });
    
    if (response.data) {
      response.data = this.transformTicket(response.data);
    }
    
    return response as ApiResponse<Ticket>;
  }

  // Delete ticket (HR Manager and Admin only)
  async deleteTicket(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/ticket/delete/${id}`, { method: "DELETE" });
  }

  // Attendance API methods
  async markAttendance(
    data: MarkAttendanceDto
  ): Promise<ApiResponse<Attendance>> {
    return this.request<Attendance>("/attendance/mark", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateAttendance(
    id: number,
    data: UpdateAttendanceDto
  ): Promise<ApiResponse<Attendance>> {
    return this.request<Attendance>(`/attendance/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async getMyAttendance(
    query?: MyAttendanceQueryDto
  ): Promise<ApiResponse<MyAttendanceResponse>> {
    const params = new URLSearchParams();
    if (query?.view) params.append("view", query.view);
    if (query?.date) params.append("date", query.date);
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());

    const endpoint = `/attendance/my${
      params.toString() ? `?${params.toString()}` : ""
    }`;
    return this.request<MyAttendanceResponse>(endpoint, { method: "GET" });
  }

  async getAttendances(
    query?: AttendanceQueryDto
  ): Promise<ApiResponse<PaginatedAttendanceResponse>> {
    const params = new URLSearchParams();
    if (query?.employee_id)
      params.append("employee_id", query.employee_id.toString());
    if (query?.department_id)
      params.append("department_id", query.department_id.toString());
    if (query?.shift_id) params.append("shift_id", query.shift_id.toString());
    if (query?.status) params.append("status", query.status);
    if (query?.from) params.append("from", query.from);
    if (query?.to) params.append("to", query.to);
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());

    const endpoint = `/attendance${
      params.toString() ? `?${params.toString()}` : ""
    }`;
    return this.request<PaginatedAttendanceResponse>(endpoint, {
      method: "GET",
    });
  }

  // Payroll API methods
  async createPayroll(
    data: CreatePayrollDto
  ): Promise<ApiResponse<Payroll>> {
    return this.request<Payroll>("/payroll/create", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getPayrolls(
    query?: PayrollQueryDto
  ): Promise<ApiResponse<PaginatedPayrollResponse>> {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.status) params.append("status", query.status);
    if (query?.employee_id)
      params.append("employee_id", query.employee_id.toString());
    if (query?.department_id)
      params.append("department_id", query.department_id.toString());
    if (query?.period_start) params.append("period_start", query.period_start);
    if (query?.period_end) params.append("period_end", query.period_end);

    const endpoint = `/payroll/search${
      params.toString() ? `?${params.toString()}` : ""
    }`;
    return this.request<PaginatedPayrollResponse>(endpoint, { method: "GET" });
  }

  async getPayrollById(id: number): Promise<ApiResponse<PayrollWithDetails>> {
    return this.request<PayrollWithDetails>(`/payroll/one/${id}`, { method: "GET" });
  }

  async updatePayroll(
    id: number,
    data: UpdatePayrollDto
  ): Promise<ApiResponse<Payroll>> {
    return this.request<Payroll>(`/payroll/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deletePayroll(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/payroll/delete/${id}`, { method: "DELETE" });
  }

  async getMyPayrolls(
    query?: PayrollQueryDto
  ): Promise<ApiResponse<PaginatedPayrollResponse>> {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.status) params.append("status", query.status);
    if (query?.period_start) params.append("period_start", query.period_start);
    if (query?.period_end) params.append("period_end", query.period_end);

    const endpoint = `/payroll/my${
      params.toString() ? `?${params.toString()}` : ""
    }`;
    return this.request<PaginatedPayrollResponse>(endpoint, { method: "GET" });
  }

  async getMyPayrollById(id: number): Promise<ApiResponse<PayrollWithDetails>> {
    return this.request<PayrollWithDetails>(`/payroll/my/${id}`, { method: "GET" });
  }

  // Payroll Runs API methods
  async createPayrollRun(data: CreateRunDto): Promise<ApiResponse<PayrollRun>> {
    return this.request<PayrollRun>("/payroll/runs", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getPayrollRuns(query?: { page?: number; limit?: number; status?: string }): Promise<ApiResponse<any>> {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.status) params.append("status", query.status);
    const endpoint = `/payroll/runs${params.toString() ? `?${params.toString()}` : ""}`;
    return this.request<any>(endpoint, { method: "GET" });
  }

  async getPayrollRunById(runId: number): Promise<ApiResponse<PayrollRun>> {
    return this.request<PayrollRun>(`/payroll/runs/${runId}`, { method: "GET" });
  }

  async getRunEmployee(runId: number, employeeId: number): Promise<ApiResponse<any>> {
    return this.request<any>(`/payroll/runs/${runId}/employees/${employeeId}`, { method: "GET" });
  }

  async updateRunEmployee(runId: number, employeeId: number, data: UpdateRunEmployeeDto): Promise<ApiResponse<any>> {
    return this.request<any>(`/payroll/runs/${runId}/employees/${employeeId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async submitRunForReview(runId: number): Promise<ApiResponse<PayrollRun>> {
    return this.request<PayrollRun>(`/payroll/runs/${runId}/submit-review`, { method: "POST" });
  }

  async releaseRun(runId: number): Promise<ApiResponse<PayrollRun>> {
    return this.request<PayrollRun>(`/payroll/runs/${runId}/release`, { method: "POST" });
  }

  async cancelRun(runId: number): Promise<ApiResponse<PayrollRun>> {
    return this.request<PayrollRun>(`/payroll/runs/${runId}/cancel`, { method: "POST" });
  }

  async markRunPaid(runId: number): Promise<ApiResponse<PayrollRun>> {
    return this.request<PayrollRun>(`/payroll/runs/${runId}/mark-paid`, { method: "POST" });
  }

  // ── Payroll Settings ────────────────────────────────────────────────────
  async getPayrollSettings(): Promise<ApiResponse<OrgPayrollSettings>> {
    return this.request<OrgPayrollSettings>(`/organization/payroll-settings`, { method: "GET" });
  }

  async upsertPayrollSettings(data: Partial<OrgPayrollSettings>): Promise<ApiResponse<OrgPayrollSettings>> {
    return this.request<OrgPayrollSettings>(`/organization/payroll-settings`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  // ── Allowances ───────────────────────────────────────────────────────────
  async getOrgAllowances(): Promise<ApiResponse<Allowance[]>> {
    return this.request<Allowance[]>(`/payroll/allowances`, { method: "GET" });
  }

  async createAllowance(data: CreateAllowanceDto): Promise<ApiResponse<Allowance>> {
    return this.request<Allowance>(`/payroll/allowances`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateAllowance(id: number, data: Partial<CreateAllowanceDto>): Promise<ApiResponse<Allowance>> {
    return this.request<Allowance>(`/payroll/allowances/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async deleteAllowance(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/payroll/allowances/${id}`, { method: "DELETE" });
  }

  // ── Loans ────────────────────────────────────────────────────────────────
  async getLoans(query?: { employee_id?: number; status?: string }): Promise<ApiResponse<any>> {
    const params = new URLSearchParams();
    if (query?.employee_id) params.append("employee_id", String(query.employee_id));
    if (query?.status) params.append("status", query.status);
    const qs = params.toString();
    return this.request<any>(`/payroll/loans${qs ? `?${qs}` : ""}`, { method: "GET" });
  }

  async createLoan(data: CreateLoanDto): Promise<ApiResponse<EmployeeLoan>> {
    return this.request<EmployeeLoan>(`/payroll/loans`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateLoan(id: number, data: { monthly_deduction?: number; notes?: string }): Promise<ApiResponse<any>> {
    return this.request<any>(`/payroll/loans/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async cancelLoan(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/payroll/loans/${id}/cancel`, { method: "POST" });
  }

  // ── Employee Package ─────────────────────────────────────────────────────
  async getEmployeePackage(employeeId: number): Promise<ApiResponse<any>> {
    return this.request<any>(`/payroll/employee-package/${employeeId}`, { method: "GET" });
  }

  async upsertEmployeePackage(employeeId: number, data: Record<string, number>): Promise<ApiResponse<any>> {
    return this.request<any>(`/payroll/employee-package/${employeeId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  // ── Employee Allowance Assignments ────────────────────────────────────────
  async assignAllowance(data: { employee_id: number; allowance_id: number; custom_amount?: number }): Promise<ApiResponse<any>> {
    return this.request<any>(`/payroll/allowances/assign`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getEmployeeAllowances(employeeId: number): Promise<ApiResponse<any[]>> {
    return this.request<any[]>(`/payroll/allowances/employee/${employeeId}`, { method: "GET" });
  }

  async revokeEmployeeAllowance(assignmentId: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/payroll/allowances/assignment/${assignmentId}`, { method: "DELETE" });
  }

  // ── Bonuses ───────────────────────────────────────────────────────────────
  async createBonus(data: { employee_id: number; bonus_type?: string; amount: number; year: number; month?: number; notes?: string }): Promise<ApiResponse<any>> {
    return this.request<any>(`/payroll/bonus`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getEmployeeBonuses(employeeId: number, year?: number, month?: number): Promise<ApiResponse<any[]>> {
    const params = new URLSearchParams();
    if (year) params.append("year", String(year));
    if (month) params.append("month", String(month));
    const qs = params.toString();
    return this.request<any[]>(`/payroll/bonus/${employeeId}${qs ? `?${qs}` : ""}`, { method: "GET" });
  }

  async deleteBonus(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/payroll/bonus/${id}`, { method: "DELETE" });
  }

  // ── Calculate Payroll ─────────────────────────────────────────────────────
  async calculatePayroll(data: { employee_id: number; year: number; month: number }): Promise<ApiResponse<any>> {
    return this.request<any>(`/payroll/calculate`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // ── Holidays ──────────────────────────────────────────────────────────────
  async createHoliday(data: { name: string; date: string; description?: string; is_recurring?: boolean }): Promise<ApiResponse<any>> {
    return this.request<any>(`/organization/holiday/create`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getHolidays(query?: { page?: number; limit?: number; year?: number; month?: number; search?: string }): Promise<ApiResponse<any>> {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", String(query.page));
    if (query?.limit) params.append("limit", String(query.limit));
    if (query?.year) params.append("year", String(query.year));
    if (query?.month) params.append("month", String(query.month));
    if (query?.search) params.append("search", query.search);
    const qs = params.toString();
    return this.request<any>(`/organization/holiday/search${qs ? `?${qs}` : ""}`, { method: "GET" });
  }

  async updateHoliday(id: number, data: { name?: string; date?: string; description?: string; is_recurring?: boolean }): Promise<ApiResponse<any>> {
    return this.request<any>(`/organization/holiday/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteHoliday(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/organization/holiday/delete/${id}`, { method: "DELETE" });
  }

  // ── Leave Balance ────────────────────────────────────────────────────────
  async getLeaveBalances(query?: {
    employee_id?: number;
    leave_type_id?: number;
    year?: number;
  }): Promise<ApiResponse<any[]>> {
    const params = new URLSearchParams();
    if (query?.employee_id != null) params.append("employee_id", String(query.employee_id));
    if (query?.leave_type_id != null) params.append("leave_type_id", String(query.leave_type_id));
    if (query?.year != null) params.append("year", String(query.year));
    const qs = params.toString();
    return this.request<any[]>(`/leaves/balance${qs ? `?${qs}` : ""}`, { method: "GET" });
  }

  /** Manual leave balance adjustment (HR/Admin). */
  async updateLeaveBalance(data: {
    leave_type_id: number;
    employee_id?: number;
    year?: number;
    total_allocated?: number;
    carried_forward?: number;
  }): Promise<ApiResponse<any>> {
    return this.request<any>(`/leaves/balance`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  // ── Leave Report ────────────────────────────────────────────
  async getLeaveReport(query?: {
    year?: number;
    month?: number;
    department_id?: number;
    employee_id?: number;
    leave_type_id?: number;
    /** YYYY-MM-DD — takes precedence over year/month when both from and to are set */
    from?: string;
    to?: string;
  }): Promise<ApiResponse<any>> {
    const params = new URLSearchParams();
    const hasExplicitRange =
      query?.from &&
      query?.to &&
      typeof query.from === "string" &&
      typeof query.to === "string";
    if (hasExplicitRange) {
      params.append("from", query!.from!);
      params.append("to", query!.to!);
    } else {
      const year = query?.year ?? new Date().getFullYear();
      const month = query?.month;
      if (month) {
        const from = `${year}-${String(month).padStart(2, "0")}-01`;
        const lastDay = new Date(year, month, 0).getDate();
        const to = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
        params.append("from", from);
        params.append("to", to);
      } else {
        params.append("from", `${year}-01-01`);
        params.append("to", `${year}-12-31`);
      }
    }
    if (query?.department_id != null)
      params.append("department_id", String(query.department_id));
    if (query?.employee_id != null)
      params.append("employee_id", String(query.employee_id));
    if (query?.leave_type_id != null)
      params.append("leave_type_id", String(query.leave_type_id));
    const qs = params.toString();
    return this.request<any>(`/leaves/report${qs ? `?${qs}` : ""}`, { method: "GET" });
  }

  // ── Jobs ─────────────────────────────────────────────────────────────────────────
  async createJob(data: CreateJobDto): Promise<ApiResponse<Job>> {
    return this.request<Job>("/jobs/create", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getJobs(query?: JobQueryDto): Promise<ApiResponse<Job[]>> {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", String(query.page));
    if (query?.limit) params.append("limit", String(query.limit));
    if (query?.search) params.append("search", query.search);
    if (query?.status) params.append("status", query.status);
    if (query?.department_id) params.append("department_id", String(query.department_id));
    const qs = params.toString();
    return this.request<Job[]>(`/jobs/search${qs ? `?${qs}` : ""}`, { method: "GET" });
  }

  async getJobById(id: number): Promise<ApiResponse<Job>> {
    return this.request<Job>(`/jobs/one/${id}`, { method: "GET" });
  }

  async updateJob(id: number, data: UpdateJobDto): Promise<ApiResponse<Job>> {
    return this.request<Job>(`/jobs/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteJob(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/jobs/delete/${id}`, { method: "DELETE" });
  }

  // ── Resume Screening ──────────────────────────────────────────────────
  async uploadResumes(jobId: number, files: File[]): Promise<ApiResponse<any>> {
    const token = this.getToken();
    const formData = new FormData();
    files.forEach((f) => formData.append("resume_files", f));
    const response = await fetch(`${this.getBaseUrl()}/jobs/${jobId}/resumes/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }
    return data;
  }

  async getCandidates(jobId: number, query?: CandidateQueryDto): Promise<ApiResponse<Candidate[]>> {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", String(query.page));
    if (query?.limit) params.append("limit", String(query.limit));
    if (query?.status) params.append("status", query.status);
    if (query?.min_score) params.append("min_score", String(query.min_score));
    const qs = params.toString();
    return this.request<Candidate[]>(`/jobs/${jobId}/candidates${qs ? `?${qs}` : ""}`, { method: "GET" });
  }

  async updateCandidateStatus(jobId: number, applicationId: number, status: string): Promise<ApiResponse<any>> {
    return this.request<any>(`/jobs/${jobId}/candidates/${applicationId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  }

  async retryScreening(jobId: number, applicationIds: number[]): Promise<ApiResponse<any>> {
    return this.request<any>(`/jobs/${jobId}/resumes/retry`, {
      method: "POST",
      body: JSON.stringify({ application_ids: applicationIds }),
    });
  }

  async getCalendarStatus(): Promise<{ connected: boolean; provider: string | null }> {
    const res = await this.request<{ connected: boolean; provider: string | null }>("/calendar/status", { method: "GET" });
    return (res as any).data ?? res;
  }

  async disconnectCalendar(): Promise<void> {
    await this.request<void>("/calendar/disconnect", { method: "DELETE" });
  }

  getCalendarConnectUrl(provider: 'google'): string {
    return `${this.getBaseUrl()}/calendar/connect/${provider}`;
  }

  // ── Announcements ─────────────────────────────────────────────────────────────
  async createAnnouncement(
    data: CreateAnnouncementDto
  ): Promise<ApiResponse<Announcement>> {
    return this.request<Announcement>('/announcement/create', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async searchAnnouncements(
    query?: AnnouncementQuery
  ): Promise<ApiResponse<AnnouncementPaginatedResponse>> {
    const params = new URLSearchParams();
    if (query?.page) params.append('page', String(query.page));
    if (query?.limit) params.append('limit', String(query.limit));
    if (query?.search) params.append('search', query.search);
    const qs = params.toString();
    return this.request<AnnouncementPaginatedResponse>(
      `/announcement/search${qs ? `?${qs}` : ''}`,
      { method: 'GET' }
    );
  }

  async getAnnouncementById(id: number): Promise<ApiResponse<Announcement>> {
    return this.request<Announcement>(`/announcement/one/${id}`, {
      method: 'GET',
    });
  }

  async updateAnnouncement(
    id: number,
    data: UpdateAnnouncementDto
  ): Promise<ApiResponse<Announcement>> {
    return this.request<Announcement>(`/announcement/update/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteAnnouncement(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/announcement/delete/${id}`, {
      method: 'DELETE',
    });
  }

  // ── Notifications ─────────────────────────────────────────────────────────

  async getNotifications(params?: { page?: number; limit?: number }): Promise<ApiResponse<NotificationListResponse>> {
    const qs = params
      ? `?${new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])).toString()}`
      : '';
    return this.request<NotificationListResponse>(`/notifications${qs}`, { method: 'GET' });
  }

  async getUnreadCount(): Promise<ApiResponse<UnreadCountResponse>> {
    return this.request<UnreadCountResponse>('/notifications/unread-count', { method: 'GET' });
  }

  async markNotificationRead(id: number): Promise<ApiResponse<{ id: number }>> {
    return this.request<{ id: number }>(`/notifications/${id}/read`, { method: 'PATCH' });
  }

  async markAllNotificationsRead(): Promise<ApiResponse<object>> {
    return this.request<object>('/notifications/read-all', { method: 'PATCH' });
  }

  // ── Calendar Feed ────────────────────────────────────────────────────────────

  async getCalendarFeed(params: {
    from: string;
    to: string;
    include?: Array<'holidays' | 'events' | 'birthdays'>;
  }): Promise<ApiResponse<CalendarFeedItem[]>> {
    const qs = new URLSearchParams({ from: params.from, to: params.to });
    if (params.include) params.include.forEach((v) => qs.append('include', v));
    return this.request<CalendarFeedItem[]>(`/organization/calendar/feed?${qs}`, { method: 'GET' });
  }

  // ── Org Calendar Events ───────────────────────────────────────────────────────

  async createOrgEvent(data: {
    title: string;
    description?: string;
    start_date: string;
    end_date?: string;
    all_day?: boolean;
  }): Promise<ApiResponse<any>> {
    return this.request<any>('/organization/event/create', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getOrgEvents(): Promise<ApiResponse<any[]>> {
    return this.request<any[]>('/organization/event/search', { method: 'GET' });
  }

  async updateOrgEvent(id: number, data: {
    title?: string;
    description?: string;
    start_date?: string;
    end_date?: string;
    all_day?: boolean;
  }): Promise<ApiResponse<any>> {
    return this.request<any>(`/organization/event/update/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteOrgEvent(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/organization/event/delete/${id}`, { method: 'DELETE' });
  }
}

export const apiClient = new ApiClient(
  process.env.NEXT_PUBLIC_API_URL?.trim() || undefined
);
