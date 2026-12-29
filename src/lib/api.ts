import type { UpdateProfileBody } from "@/lib/profileEditForm";
import {
  ApiResponse,
  AuthResponse,
  FeatureKey,
  LoginCredentials,
  OrganizationFeatureState,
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
  OrganizationDetails,
  OrganizationStatus,
  OrganizationSubscription,
  ChangeOrganizationStatusDto,
  UpsertOrganizationSubscriptionDto,
  UpdateOrganizationDto,
  CalendarFeedItem,
  Holiday,
  CreateHolidayDto,
  UpdateHolidayDto,
  CreateOrgEventDto,
  UpdateOrgEventDto,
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
  LeaveReportQuery,
} from "@/types/leave.types";
import {
  Employee,
  CreateEmployeeDto,
  ProbationDefault,
  UpdateEmployeeDto,
  EmployeeFilters,
  EmployeeBankDetails,
  SaveBankDetailsDto,
  EmployeeDocument,
  EmployeeDocumentPage,
} from "@/types/employee.types";
import {
  Ticket,
  CreateTicketDto,
  UpdateTicketDto,
  TicketQueryDto,
  PaginatedTicketResponse,
  TicketComment,
  PaginatedTicketComments,
  TicketAnswer,
  TicketQuestion,
  TicketQuestionInput,
} from "@/types/ticket.types";
import {
  Attendance,
  MarkAttendanceDto,
  UpdateAttendanceDto,
  MyAttendanceQueryDto,
  AttendanceQueryDto,
  MyAttendanceResponse,
  PaginatedAttendanceResponse,
  DecideOvertimeDto,
  OvertimeStatus,
} from "@/types/attendance.types";
import {
  Payroll,
  PayrollWithDetails,
  PayrollRun,
  PayrollRunResult,
  RevertibleRunStatus,
  CreatePayrollDto,
  UpdatePayrollDto,
  PayrollQueryDto,
  PaginatedPayrollResponse,
  PayrollRunsQuery,
  PayrollPagination,
  CreateRunDto,
  UpdateRunEmployeeDto,
  OrgPayrollSettings,
  Allowance,
  AllowanceList,
  UpdateAllowanceDto,
  SalaryStructure,
  SalaryStructureList,
  SaveSalaryStructureDto,
  EmployeeSalaryStructure,
  CreateAllowanceDto,
  EmployeeLoan,
  CreateLoanDto,
  PenaltyAssignment,
  PenaltyAssignmentList,
  AssignPenaltyDto,
  ContributionRate,
  SaveContributionRateDto,
  CreateBonusDto,
} from "@/types/payroll.types";
import type { RunExportKind } from "@/lib/payroll-exports";
import type { TaxSlabTemplate } from "@/store/slices/organizationSlice";
import {
  Job,
  CreateJobDto,
  UpdateJobDto,
  JobQueryDto,
  Candidate,
  CandidateQueryDto,
  ApplicationStatusHistoryEntry,
  ApplicationNote,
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
  NotificationPreference,
  NotificationPreferencesResponse,
  UnreadCountResponse,
} from "@/types/notification.types";
import type { LeaveHalfDaySession } from "@/lib/leaveHalfDay";
import type { ApprovalPage, ApprovalType } from "@/types/approval.types";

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

/** Auth calls whose 401 means "wrong credentials", not "access token expired" */
const NO_REFRESH_PATHS = new Set([
  "/auth/login",
  "/auth/signup",
  "/auth/refresh",
  "/auth/logout",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/verify-token",
]);

export type LeaveOverride = {
  id: number;
  employee_id: number;
  leave_type_id: number;
  annual_allowance: number | null;
  is_eligible: boolean;
  updated_at: string;
};

interface RawTicketComment {
  id: number;
  body: string;
  created_at: string;
  author: { first_name: string | null; last_name: string | null } | null;
}

/** A non-2xx API response; status is the HTTP status code. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const FEATURE_DISABLED_MESSAGE = /^Feature ".+" is not enabled for your organization$/;

const FEATURE_DISABLED_NOTICE = "This module is turned off for your organization.";

const isFeatureDisabled = (status: number, message: unknown) =>
  status === 403 && typeof message === "string" && FEATURE_DISABLED_MESSAGE.test(message);

export class ApiClient {
  constructor(private readonly fixedBase?: string | null) {}

  private featureDisabledListeners = new Set<() => void>();

  onFeatureDisabled(listener: () => void): () => void {
    this.featureDisabledListeners.add(listener);
    return () => {
      this.featureDisabledListeners.delete(listener);
    };
  }

  private featureDisabled(): ApiError {
    this.featureDisabledListeners.forEach((listener) => listener());
    return new ApiError(FEATURE_DISABLED_NOTICE, 403);
  }

  private getBaseUrl(): string {
    return resolveApiBaseUrl(this.fixedBase ?? null);
  }

  /** One refresh at a time; concurrent 401s wait on the same promise */
  private refreshInFlight: Promise<boolean> | null = null;
  private sessionExpiredListeners = new Set<() => void>();

  /**
   * Called when the session can no longer be renewed (refresh failed after a
   * 401). Returns an unsubscribe function.
   */
  onSessionExpired(listener: () => void): () => void {
    this.sessionExpiredListeners.add(listener);
    return () => {
      this.sessionExpiredListeners.delete(listener);
    };
  }

  /**
   * Renew the access cookie using the HttpOnly refresh cookie. Concurrent
   * callers share one request. Resolves to false when the session is gone.
   */
  refreshSession(): Promise<boolean> {
    if (!this.refreshInFlight) {
      this.refreshInFlight = (async () => {
        try {
          const base = this.getBaseUrl().replace(/\/$/, "");
          const res = await fetch(`${base}/auth/refresh`, {
            method: "POST",
            credentials: "include",
          });
          return res.ok;
        } catch {
          return false;
        }
      })().finally(() => {
        this.refreshInFlight = null;
      });
    }
    return this.refreshInFlight;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    isRetry = false
  ): Promise<ApiResponse<T>> {
    const base = this.getBaseUrl().replace(/\/$/, "");
    const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const url = `${base}${path}`;

    // Let the browser set the multipart boundary for FormData bodies
    const isFormData =
      typeof FormData !== "undefined" && options.body instanceof FormData;
    const defaultHeaders: Record<string, string> = isFormData
      ? {}
      : { "Content-Type": "application/json" };

    const config: RequestInit = {
      ...options,
      // Session lives in HttpOnly cookies; never in JS-readable storage
      credentials: "include",
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);

      // Access token expired: renew it once, then replay the request
      if (
        response.status === 401 &&
        !isRetry &&
        !NO_REFRESH_PATHS.has(path.split("?")[0])
      ) {
        if (await this.refreshSession()) {
          return this.request<T>(endpoint, options, true);
        }
        this.sessionExpiredListeners.forEach((listener) => listener());
      }

      // Check if response has content before trying to parse JSON
      const contentType = response.headers.get('content-type');
      let data;

      if (contentType && contentType.includes('application/json')) {
        const text = await response.text();
        try {
          data = text ? JSON.parse(text) : {};
        } catch {
          throw new Error(`Invalid JSON response (status ${response.status})`);
        }
      } else {
        const text = await response.text();
        data = text ? { message: text } : {};
      }

      if (!response.ok) {
        if (isFeatureDisabled(response.status, data.message)) {
          throw this.featureDisabled();
        }

        // Handle validation errors (array of messages)
        if (Array.isArray(data.message)) {
          throw new ApiError(data.message.join(', '), response.status);
        }

        // Handle NestJS error format
        if (data.statusCode && data.message) {
          throw new ApiError(
            Array.isArray(data.message) ? data.message.join(', ') : data.message,
            response.status
          );
        }

        throw new ApiError(
          data.message || data.error || `HTTP error! status: ${response.status}`,
          response.status
        );
      }

      return data;
    } catch (error) {
      // Never log headers or bodies: they can carry passwords and personal data
      console.error(
        `API request failed: ${config.method ?? "GET"} ${path}`,
        error instanceof Error ? error.message : error
      );

      // Provide more specific error messages
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        const base = this.getBaseUrl();
        const hint =
          base.includes("/api/backend")
            ? " Ensure the Nest API is running and matches BACKEND_URL in next.config (default http://127.0.0.1:8080), or set NEXT_PUBLIC_API_URL to your API base."
            : " Ensure the API is reachable and CORS allows this origin, or set NEXT_PUBLIC_API_URL.";
        throw new Error(
          `Cannot reach API at ${base}.${hint} Request: ${url}`
        );
      }

      throw error;
    }
  }

  // Auth endpoints. The backend sets and clears the session cookies.
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    return (await this.request<AuthResponse["data"]>("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    })) as AuthResponse;
  }

  async signup(credentials: SignupCredentials): Promise<AuthResponse> {
    return (await this.request<AuthResponse["data"]>("/auth/signup", {
      method: "POST",
      body: JSON.stringify(credentials),
    })) as AuthResponse;
  }

  /** The signed-in user, or an error when there is no valid session */
  async getCurrentUser(): Promise<ApiResponse<User>> {
    return this.request<User>("/auth/me", { method: "GET" });
  }

  async logout(): Promise<void> {
    // Revokes this session's refresh token and clears the cookies (best effort)
    try {
      await this.request<null>("/auth/logout", { method: "POST" });
    } catch {
      // Already signed out or offline; local sign-out still proceeds
    }
  }

  async forgotPassword(email: string): Promise<ApiResponse<null>> {
    return this.request<null>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(token: string, password: string): Promise<ApiResponse<null>> {
    return this.request<null>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    });
  }

  /** Signs out every other session; the backend issues new cookies for this one */
  async changePassword(
    currentPassword: string,
    newPassword: string,
  ): Promise<ApiResponse<null>> {
    return this.request<null>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({
        current_password: currentPassword,
        new_password: newPassword,
      }),
    });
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
    status?: OrganizationStatus;
    plan_id?: number;
  }): Promise<ApiResponse<{ items: Organization[]; pagination: PlanPaginatedResponse["pagination"] }>> {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", String(query.page));
    if (query?.limit) params.append("limit", String(query.limit));
    if (query?.search) params.append("search", query.search);
    if (query?.status) params.append("status", query.status);
    if (query?.plan_id) params.append("plan_id", String(query.plan_id));
    const qs = params.toString();
    return this.request(`/organization/search${qs ? `?${qs}` : ""}`, {
      method: "GET",
    });
  }

  async getOrganizationDetails(id: number): Promise<ApiResponse<OrganizationDetails>> {
    return this.request<OrganizationDetails>(`/organization/management/${id}`, {
      method: "GET",
    });
  }

  async changeOrganizationStatus(
    id: number,
    data: ChangeOrganizationStatusDto
  ): Promise<ApiResponse<{ id: number; status: OrganizationStatus }>> {
    return this.request(`/organization/management/${id}/status`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async upsertOrganizationSubscription(
    id: number,
    data: UpsertOrganizationSubscriptionDto
  ): Promise<ApiResponse<OrganizationSubscription>> {
    return this.request<OrganizationSubscription>(`/organization/management/${id}/subscription`, {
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

  async getApprovals<D>(
    type: ApprovalType,
    page: number,
    limit: number
  ): Promise<ApiResponse<ApprovalPage<D>>> {
    const q = new URLSearchParams({ type, page: String(page), limit: String(limit) });
    return this.request<ApprovalPage<D>>(`/approvals?${q.toString()}`, { method: "GET" });
  }

  async applyLeave(data: {
    leave_type_id: number;
    start_date: string;
    end_date: string;
    reason?: string;
    /** HR/Admin only — target user id (same as employees.user_id) */
    employee_id?: number;
    half_day_session?: LeaveHalfDaySession;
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

  async updateProfile(data: UpdateProfileBody): Promise<ApiResponse<any>> {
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
      work_model?: string;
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
    if (params?.work_model) queryParams.append("work_model", params.work_model);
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

  async getEmployeeBankDetails(id: number): Promise<ApiResponse<EmployeeBankDetails | null>> {
    return this.request<EmployeeBankDetails | null>(`/employee/bank-details/${id}`, { method: "GET" });
  }

  async saveEmployeeBankDetails(
    id: number,
    data: SaveBankDetailsDto
  ): Promise<ApiResponse<EmployeeBankDetails>> {
    return this.request<EmployeeBankDetails>(`/employee/bank-details/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async getEmployeeDocuments(id: number): Promise<ApiResponse<EmployeeDocumentPage>> {
    return this.request<EmployeeDocumentPage>(`/employee/documents/${id}?page=1&limit=50`, { method: "GET" });
  }

  async uploadEmployeeDocument(id: number, docType: string, file: File): Promise<ApiResponse<EmployeeDocument>> {
    const formData = new FormData();
    formData.append("doc_type", docType);
    formData.append("file", file);
    return this.request<EmployeeDocument>(`/employee/documents/${id}`, { method: "POST", body: formData });
  }

  async getEmployeeDocumentDownloadUrl(
    id: number,
    documentId: number
  ): Promise<ApiResponse<{ url: string; expires_in: number }>> {
    return this.request<{ url: string; expires_in: number }>(`/employee/documents/${id}/${documentId}/download`, {
      method: "GET",
    });
  }

  async deleteEmployeeDocument(id: number, documentId: number): Promise<ApiResponse<{ id: number }>> {
    return this.request<{ id: number }>(`/employee/documents/${id}/${documentId}`, { method: "DELETE" });
  }

  async startProbation(
    id: number,
    data: { start_date: string; duration_months: number }
  ): Promise<ApiResponse<unknown>> {
    return this.request<unknown>(`/employee/probation/start/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async extendProbation(
    id: number,
    data: { extension_months: number; current_duration_months: number }
  ): Promise<ApiResponse<unknown>> {
    return this.request<unknown>(`/employee/probation/extend/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async confirmProbation(id: number): Promise<ApiResponse<unknown>> {
    return this.request<unknown>(`/employee/probation/confirm/${id}`, {
      method: "PUT",
    });
  }

  async getProbationDefault(): Promise<ApiResponse<ProbationDefault>> {
    return this.request<ProbationDefault>("/employee/probation/default", { method: "GET" });
  }

  async setProbationDefault(default_duration_months: number | null): Promise<ApiResponse<ProbationDefault>> {
    return this.request<ProbationDefault>("/employee/probation/default", {
      method: "PUT",
      body: JSON.stringify({ default_duration_months }),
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

  async getTaxSlabTemplates(): Promise<ApiResponse<TaxSlabTemplate[]>> {
    return this.request<TaxSlabTemplate[]>("/organization/tax-slab/templates", { method: "GET" });
  }

  async applyTaxSlabTemplate(template: string): Promise<ApiResponse<any[]>> {
    return this.request<any[]>("/organization/tax-slab/apply-template", {
      method: "POST",
      body: JSON.stringify({ template }),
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
        name: this.fullName(assigned) ?? 'Unknown',
        email: assigned.email || '', // Email may not be available from backend
      };
    }

    // Status history (TICKET-03): flatten who made each change
    if (Array.isArray(ticket.ticket_status_history)) {
      transformed.status_history = ticket.ticket_status_history.map((h: any) => ({
        id: h.id,
        from_status: h.from_status ?? null,
        to_status: h.to_status,
        note: h.note ?? null,
        created_at: h.created_at,
        changed_by_name: this.fullName(h.changed_by_user),
      }));
    }

    if (Array.isArray(ticket.ticket_answers)) {
      transformed.answers = ticket.ticket_answers as TicketAnswer[];
    }

    // Remove backend-specific fields
    delete transformed.ticket_answers;
    delete transformed.ticket_status_history;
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
    status: string,
    note?: string
  ): Promise<ApiResponse<Ticket>> {
    const response = await this.request<any>(`/ticket/status/${id}`, {
      method: "PUT",
      body: JSON.stringify(note?.trim() ? { status, note: note.trim() } : { status }),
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

  async getTicketQuestions(category: string): Promise<ApiResponse<TicketQuestion[]>> {
    return this.request<TicketQuestion[]>(
      `/ticket/questions?category=${encodeURIComponent(category)}`
    );
  }

  async createTicketQuestion(input: TicketQuestionInput): Promise<ApiResponse<TicketQuestion>> {
    return this.request<TicketQuestion>("/ticket/questions", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  async updateTicketQuestion(
    id: number,
    input: Omit<TicketQuestionInput, 'category'>
  ): Promise<ApiResponse<TicketQuestion>> {
    return this.request<TicketQuestion>(`/ticket/questions/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  }

  async deleteTicketQuestion(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/ticket/questions/${id}`, { method: "DELETE" });
  }

  private fullName(
    user: { first_name?: string | null; last_name?: string | null } | null | undefined
  ): string | null {
    if (!user) return null;
    return `${user.first_name || ''} ${user.last_name || ''}`.trim() || null;
  }

  private transformTicketComment(c: RawTicketComment): TicketComment {
    return {
      id: c.id,
      body: c.body,
      created_at: c.created_at,
      author_name: c.author ? this.fullName(c.author) ?? 'Unknown' : null,
    };
  }

  async getTicketComments(
    ticketId: number,
    page: number,
    limit: number
  ): Promise<PaginatedTicketComments> {
    const response = await this.request<{
      items?: RawTicketComment[];
      pagination?: { total?: number };
    }>(`/ticket/comments/${ticketId}?page=${page}&limit=${limit}`);
    return {
      items: (response.data?.items ?? []).map((c) => this.transformTicketComment(c)),
      total: response.data?.pagination?.total ?? 0,
    };
  }

  async addTicketComment(ticketId: number, body: string): Promise<TicketComment> {
    const response = await this.request<RawTicketComment>(`/ticket/comments/${ticketId}`, {
      method: "POST",
      body: JSON.stringify({ body }),
    });
    return this.transformTicketComment(response.data as RawTicketComment);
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
    if (query?.overtime_status)
      params.append("overtime_status", query.overtime_status);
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

  async decideOvertime(
    id: number,
    data: DecideOvertimeDto
  ): Promise<
    ApiResponse<{ id: number; overtime_minutes: number; overtime_status: OvertimeStatus }>
  > {
    return this.request(`/attendance/${id}/overtime`, {
      method: "PATCH",
      body: JSON.stringify(data),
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
  async createPayrollRun(data: CreateRunDto): Promise<ApiResponse<PayrollRunResult>> {
    return this.request<PayrollRunResult>("/payroll/runs", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getPayrollRuns(query?: Partial<PayrollRunsQuery>): Promise<ApiResponse<{ items: PayrollRun[]; pagination?: PayrollPagination } | PayrollRun[]>> {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.status) params.append("status", query.status);
    if (query?.year) params.append("year", query.year.toString());
    if (query?.sort_by) params.append("sort_by", query.sort_by);
    if (query?.sort_order) params.append("sort_order", query.sort_order);
    const endpoint = `/payroll/runs${params.toString() ? `?${params.toString()}` : ""}`;
    return this.request<{ items: PayrollRun[]; pagination?: PayrollPagination } | PayrollRun[]>(endpoint, { method: "GET" });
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

  async retryFailedEmployees(runId: number): Promise<ApiResponse<PayrollRunResult>> {
    return this.request<PayrollRunResult>(`/payroll/runs/${runId}/retry-failed`, { method: "POST" });
  }

  async submitRunForReview(runId: number): Promise<ApiResponse<PayrollRun>> {
    return this.request<PayrollRun>(`/payroll/runs/${runId}/submit-review`, { method: "POST" });
  }

  async releaseRun(runId: number, comments?: string): Promise<ApiResponse<PayrollRun>> {
    const trimmed = comments?.trim();
    return this.request<PayrollRun>(`/payroll/runs/${runId}/release`, {
      method: "POST",
      ...(trimmed ? { body: JSON.stringify({ comments: trimmed }) } : {}),
    });
  }

  async cancelRun(runId: number): Promise<ApiResponse<PayrollRun>> {
    return this.request<PayrollRun>(`/payroll/runs/${runId}/cancel`, { method: "POST" });
  }

  async markRunPaid(runId: number): Promise<ApiResponse<PayrollRun>> {
    return this.request<PayrollRun>(`/payroll/runs/${runId}/mark-paid`, { method: "POST" });
  }

  async revertRun(runId: number, reason: string, fromStatus: RevertibleRunStatus): Promise<ApiResponse<PayrollRun>> {
    return this.request<PayrollRun>(`/payroll/runs/${runId}/revert`, { method: "POST", body: JSON.stringify({ reason, from_status: fromStatus }) });
  }

  async rejectRun(runId: number, reason: string): Promise<ApiResponse<PayrollRun>> {
    return this.request<PayrollRun>(`/payroll/runs/${runId}/reject`, { method: "POST", body: JSON.stringify({ reason }) });
  }

  // ── EOBI and social security rates ──────────────────────────────────────
  async getContributionRates(): Promise<ApiResponse<ContributionRate[]>> {
    return this.request<ContributionRate[]>("/payroll/contribution-rates", { method: "GET" });
  }

  async saveContributionRate(data: SaveContributionRateDto): Promise<ApiResponse<ContributionRate>> {
    return this.request<ContributionRate>("/payroll/contribution-rates", { method: "PUT", body: JSON.stringify(data) });
  }

  async deleteContributionRate(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/payroll/contribution-rates/${id}`, { method: "DELETE" });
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
  async getOrgAllowances(params?: { is_active?: boolean; limit?: number }): Promise<ApiResponse<AllowanceList>> {
    const qs = new URLSearchParams();
    if (params?.is_active !== undefined) qs.set("is_active", String(params.is_active));
    if (params?.limit !== undefined) qs.set("limit", String(params.limit));
    const query = qs.toString();
    return this.request<AllowanceList>(`/payroll/allowances${query ? `?${query}` : ""}`, { method: "GET" });
  }

  async createAllowance(data: CreateAllowanceDto): Promise<ApiResponse<Allowance>> {
    return this.request<Allowance>(`/payroll/allowances`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateAllowance(id: number, data: UpdateAllowanceDto): Promise<ApiResponse<Allowance>> {
    return this.request<Allowance>(`/payroll/allowances/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async deleteAllowance(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/payroll/allowances/${id}`, { method: "DELETE" });
  }

  async getSalaryStructures(): Promise<ApiResponse<SalaryStructureList>> {
    return this.request<SalaryStructureList>(`/payroll/salary-structures?page=1&limit=100`, { method: "GET" });
  }

  async createSalaryStructure(data: SaveSalaryStructureDto): Promise<ApiResponse<SalaryStructure>> {
    return this.request<SalaryStructure>(`/payroll/salary-structures`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateSalaryStructure(id: number, data: Partial<SaveSalaryStructureDto>): Promise<ApiResponse<SalaryStructure>> {
    return this.request<SalaryStructure>(`/payroll/salary-structures/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async deleteSalaryStructure(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/payroll/salary-structures/${id}`, { method: "DELETE" });
  }

  async getEmployeeSalaryStructure(employeeId: number): Promise<ApiResponse<EmployeeSalaryStructure>> {
    return this.request<EmployeeSalaryStructure>(`/payroll/salary-structures/employee/${employeeId}`, { method: "GET" });
  }

  async setEmployeeSalaryStructure(employeeId: number, salaryStructureId: number | null): Promise<ApiResponse<EmployeeSalaryStructure>> {
    return this.request<EmployeeSalaryStructure>(`/payroll/salary-structures/employee/${employeeId}`, {
      method: "PUT",
      body: JSON.stringify({ salary_structure_id: salaryStructureId }),
    });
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
  async assignAllowance(data: { employee_id: number; allowance_id: number; amount?: number }): Promise<ApiResponse<any>> {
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

  async assignPenalty(data: AssignPenaltyDto): Promise<ApiResponse<PenaltyAssignment>> {
    return this.request<PenaltyAssignment>(`/payroll/penalties/assign`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getEmployeePenalties(employeeId: number, page = 1, limit = 10): Promise<ApiResponse<PenaltyAssignmentList>> {
    return this.request<PenaltyAssignmentList>(`/payroll/penalties/employee/${employeeId}?page=${page}&limit=${limit}`, { method: "GET" });
  }

  async removePenaltyAssignment(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/payroll/penalties/assignment/${id}`, { method: "DELETE" });
  }

  // ── Bonuses ───────────────────────────────────────────────────────────────
  async createBonus(data: CreateBonusDto): Promise<ApiResponse<any>> {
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
  async createHoliday(data: CreateHolidayDto): Promise<ApiResponse<Holiday>> {
    return this.request<Holiday>(`/organization/holiday/create`, {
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

  async updateHoliday(id: number, data: UpdateHolidayDto): Promise<ApiResponse<Holiday>> {
    return this.request<Holiday>(`/organization/holiday/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteHoliday(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/organization/holiday/delete/${id}`, { method: "DELETE" });
  }

  async getGlobalHolidays(query?: { page?: number; limit?: number }): Promise<ApiResponse<{ items: Holiday[]; pagination: { page: number; limit: number; total: number } }>> {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", String(query.page));
    if (query?.limit) params.append("limit", String(query.limit));
    const qs = params.toString();
    return this.request<{ items: Holiday[]; pagination: { page: number; limit: number; total: number } }>(`/organization/global-holiday/search${qs ? `?${qs}` : ""}`, { method: "GET" });
  }

  async createGlobalHoliday(data: CreateHolidayDto): Promise<ApiResponse<Holiday>> {
    return this.request<Holiday>(`/organization/global-holiday/create`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateGlobalHoliday(id: number, data: UpdateHolidayDto): Promise<ApiResponse<Holiday>> {
    return this.request<Holiday>(`/organization/global-holiday/update/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteGlobalHoliday(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/organization/global-holiday/delete/${id}`, { method: "DELETE" });
  }

  async excludeGlobalHoliday(id: number): Promise<ApiResponse<{ holiday_id: number; excluded: boolean }>> {
    return this.request<{ holiday_id: number; excluded: boolean }>(`/organization/holiday/exclusion/${id}`, { method: "POST" });
  }

  async includeGlobalHoliday(id: number): Promise<ApiResponse<{ holiday_id: number; excluded: boolean }>> {
    return this.request<{ holiday_id: number; excluded: boolean }>(`/organization/holiday/exclusion/${id}`, { method: "DELETE" });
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

  async getLeaveOverrides(employeeId: number): Promise<ApiResponse<LeaveOverride[]>> {
    return this.request<LeaveOverride[]>(`/leaves/overrides?employee_id=${employeeId}`, {
      method: "GET",
    });
  }

  async upsertLeaveOverride(data: Omit<LeaveOverride, "id" | "updated_at">): Promise<ApiResponse<LeaveOverride>> {
    return this.request<LeaveOverride>(`/leaves/overrides`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteLeaveOverride(id: number): Promise<ApiResponse<{ id: number }>> {
    return this.request<{ id: number }>(`/leaves/overrides/${id}`, { method: "DELETE" });
  }

  // ── Leave Report ────────────────────────────────────────────
  async getLeaveReport(query?: LeaveReportQuery): Promise<ApiResponse<any>> {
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
    if (query?.page != null) params.append("page", String(query.page));
    if (query?.limit != null) params.append("limit", String(query.limit));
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
    const formData = new FormData();
    files.forEach((f) => formData.append("resume_files", f));
    return this.request<any>(`/jobs/${jobId}/resumes/upload`, {
      method: "POST",
      body: formData,
    });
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

  async getApplicationStatusHistory(
    jobId: number,
    applicationId: number,
  ): Promise<ApiResponse<ApplicationStatusHistoryEntry[]>> {
    return this.request<ApplicationStatusHistoryEntry[]>(
      `/jobs/${jobId}/candidates/${applicationId}/status-history`,
      { method: "GET" },
    );
  }

  async getApplicationNotes(
    jobId: number,
    applicationId: number,
  ): Promise<ApiResponse<ApplicationNote[]>> {
    return this.request<ApplicationNote[]>(
      `/jobs/${jobId}/candidates/${applicationId}/notes`,
      { method: "GET" },
    );
  }

  async createApplicationNote(
    jobId: number,
    applicationId: number,
    body: string,
  ): Promise<ApiResponse<ApplicationNote>> {
    return this.request<ApplicationNote>(
      `/jobs/${jobId}/candidates/${applicationId}/notes`,
      { method: "POST", body: JSON.stringify({ body }) },
    );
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

  async getMyNotificationPreferences(): Promise<ApiResponse<NotificationPreferencesResponse>> {
    return this.request<NotificationPreferencesResponse>('/notifications/preferences', { method: 'GET' });
  }

  async updateMyNotificationPreferences(
    preferences: NotificationPreference[]
  ): Promise<ApiResponse<NotificationPreferencesResponse>> {
    return this.request<NotificationPreferencesResponse>('/notifications/preferences', {
      method: 'PATCH',
      body: JSON.stringify({ preferences }),
    });
  }

  async getOrganizationNotificationDefaults(): Promise<ApiResponse<NotificationPreferencesResponse>> {
    return this.request<NotificationPreferencesResponse>('/notifications/preferences/organization', { method: 'GET' });
  }

  async updateOrganizationNotificationDefaults(
    preferences: NotificationPreference[]
  ): Promise<ApiResponse<NotificationPreferencesResponse>> {
    return this.request<NotificationPreferencesResponse>('/notifications/preferences/organization', {
      method: 'PATCH',
      body: JSON.stringify({ preferences }),
    });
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

  async createOrgEvent(data: CreateOrgEventDto): Promise<ApiResponse<any>> {
    return this.request<any>('/organization/event/create', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getOrgEvents(): Promise<ApiResponse<any[]>> {
    return this.request<any[]>('/organization/event/search', { method: 'GET' });
  }

  async updateOrgEvent(id: number, data: UpdateOrgEventDto): Promise<ApiResponse<any>> {
    return this.request<any>(`/organization/event/update/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteOrgEvent(id: number): Promise<ApiResponse<null>> {
    return this.request<null>(`/organization/event/delete/${id}`, { method: 'DELETE' });
  }

  async getOrganizationFeatures(orgId: number): Promise<ApiResponse<OrganizationFeatureState[]>> {
    return this.request<OrganizationFeatureState[]>(`/organization-features/${orgId}`, { method: 'GET' });
  }

  async setOrganizationFeature(
    orgId: number,
    key: FeatureKey,
    enabled: boolean,
  ): Promise<ApiResponse<OrganizationFeatureState[]>> {
    return this.request<OrganizationFeatureState[]>(`/organization-features/${orgId}/${key}`, {
      method: 'PUT',
      body: JSON.stringify({ enabled }),
    });
  }

  async resetOrganizationFeature(
    orgId: number,
    key: FeatureKey,
  ): Promise<ApiResponse<OrganizationFeatureState[]>> {
    return this.request<OrganizationFeatureState[]>(`/organization-features/${orgId}/${key}`, {
      method: 'DELETE',
    });
  }

  // ── Reports ───────────────────────────────────────────────────────────────
  async getEmployeeReport(query?: Record<string, string | number | undefined>): Promise<ApiResponse<any>> {
    const qs = this.buildReportQuery(query);
    return this.request<any>(`/reports/employees${qs}`, { method: 'GET' });
  }

  async getAttendanceReport(query?: Record<string, string | number | undefined>): Promise<ApiResponse<any>> {
    const qs = this.buildReportQuery(query);
    return this.request<any>(`/reports/attendance${qs}`, { method: 'GET' });
  }

  async getLeaveReportV2(query?: Record<string, string | number | undefined>): Promise<ApiResponse<any>> {
    const qs = this.buildReportQuery(query);
    return this.request<any>(`/reports/leave${qs}`, { method: 'GET' });
  }

  async getPayrollReport(query?: Record<string, string | number | undefined>): Promise<ApiResponse<any>> {
    const qs = this.buildReportQuery(query);
    return this.request<any>(`/reports/payroll${qs}`, { method: 'GET' });
  }

  async getRecruitmentReport(query?: Record<string, string | number | undefined>): Promise<ApiResponse<any>> {
    const qs = this.buildReportQuery(query);
    return this.request<any>(`/reports/recruitment${qs}`, { method: 'GET' });
  }

  private buildReportQuery(query?: Record<string, string | number | undefined>): string {
    if (!query) return '';
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return;
      params.append(key, String(value));
    });
    const qs = params.toString();
    return qs ? `?${qs}` : '';
  }

  async downloadReport(
    type: 'employees' | 'attendance' | 'leave' | 'payroll' | 'recruitment',
    format: 'csv' | 'xlsx',
    query?: Record<string, string | number | undefined>,
  ): Promise<void> {
    const qs = this.buildReportQuery({ ...(query || {}), format });
    await this.downloadFile(`/reports/${type}/export${qs}`, `${type}-report.${format}`, 'Failed to export report');
  }

  /** The name is built here too: browsers hide the server's file name from other origins. */
  async downloadRunExport(run: Pick<PayrollRun, "id" | "year" | "month">, kind: RunExportKind): Promise<void> {
    await this.downloadFile(
      `/payroll/runs/${run.id}/export/${kind}`,
      `payroll-${run.year}-${String(run.month).padStart(2, '0')}-${kind}.xlsx`,
      'Failed to download the file',
    );
  }

  private async downloadFile(path: string, fallbackName: string, failure: string): Promise<void> {
    const url = `${this.getBaseUrl().replace(/\/$/, '')}${path}`;

    const doFetch = async (isRetry = false): Promise<Response> => {
      const res = await fetch(url, { method: 'GET', credentials: 'include' });
      if (res.status === 401 && !isRetry) {
        const refreshed = await this.refreshSession();
        if (refreshed) return doFetch(true);
        this.sessionExpiredListeners.forEach((listener) => listener());
      }
      return res;
    };

    const response = await doFetch();
    if (!response.ok) {
      let message = `${failure} (${response.status})`;
      try {
        const data = await response.json();
        if (Array.isArray(data?.message)) message = data.message.join(', ');
        else if (typeof data?.message === 'string') message = data.message;
      } catch {
        // ignore parse errors
      }
      if (isFeatureDisabled(response.status, message)) throw this.featureDisabled();
      throw new Error(message);
    }

    const blob = await response.blob();
    const disposition = response.headers.get('content-disposition') || '';
    const match = disposition.match(/filename\*?=(?:UTF-8''|"?)([^";\n]+)/i);
    const filename = match ? decodeURIComponent(match[1].replace(/"/g, '').trim()) : fallbackName;

    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    // Revoking right after click() can cancel the download in Safari.
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
}

export const apiClient = new ApiClient(
  process.env.NEXT_PUBLIC_API_URL?.trim() || undefined
);
