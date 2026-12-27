import type { LeaveHalfDaySession } from "@/lib/leaveHalfDay";

// Leave Type Types
export interface LeaveType {
  id: number;
  name: string;
  annual_allowance?: number;
  requires_approval?: boolean;
  carry_forward?: boolean;
  is_paid?: boolean;
  max_consecutive_days?: number;
  organization_id: number;
  created_at: string;
  updated_at: string;
  _count?: {
    leaves: number;
    leave_policies: number;
  };
}

export interface CreateLeaveTypeDto {
  name: string;
  annual_allowance?: number;
  requires_approval?: boolean;
  carry_forward?: boolean;
  is_paid?: boolean;
  max_consecutive_days?: number;
}

export interface UpdateLeaveTypeDto {
  name?: string;
  annual_allowance?: number | null;
  requires_approval?: boolean;
  carry_forward?: boolean;
  is_paid?: boolean;
  max_consecutive_days?: number | null;
}

// Leave Policy Types
export type SandwichMode = 'company_default' | 'always' | 'never';

export interface LeavePolicy {
  id: number;
  leave_type_id: number;
  max_carry_forward?: number;
  encashable?: boolean;
  sandwich_enabled?: boolean;
  sandwich_min_days?: number;
  sandwich_mode?: SandwichMode;
  exclude_from_sandwich?: boolean;
  organization_id: number;
  created_at: string;
  updated_at: string;
  leave_types?: LeaveType;
}

export interface CreateLeavePolicyDto {
  leave_type_id: number;
  max_carry_forward?: number;
  encashable?: boolean;
  sandwich_enabled?: boolean;
  sandwich_min_days?: number;
  sandwich_mode?: SandwichMode;
  exclude_from_sandwich?: boolean;
}

export interface UpdateLeavePolicyDto {
  leave_type_id?: number;
  max_carry_forward?: number;
  encashable?: boolean;
  sandwich_enabled?: boolean;
  sandwich_min_days?: number;
  sandwich_mode?: SandwichMode;
  exclude_from_sandwich?: boolean;
}

// Combined type for frontend display (Leave Policy with Leave Type info)
export interface LeavePolicyWithType extends LeavePolicy {
  leave_types: LeaveType;
}

/** Backend `LEAVE_STATUS` values */
export type LeaveApplicationStatusApi =
  | "pending"
  | "approved"
  | "rejected";

export interface LeaveListQueryParams {
  employee_id?: number;
  department_id?: number;
  leave_type_id?: number;
  status?: LeaveApplicationStatusApi;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface LeaveListPaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

/** Row shape for HR leave management table (mapped from API) */
export interface HrLeaveRequestRow {
  id: number;
  /** Backend `leave_types.id` for edits and filters */
  leaveTypeId: number;
  employeeId: string;
  name: string;
  contact: string;
  department: string;
  position: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  halfDaySession: LeaveHalfDaySession | null;
  durationLabel: string;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
  statusRaw: LeaveApplicationStatusApi;
  submittedDate: string;
  avatar: string;
  manager: string;
  /** true when the direct manager has already given their approval */
  approvedByManager: boolean;
  /** true when an HR / admin user has already given their approval */
  approvedByHr: boolean;
  /** name of the person who filed the leave for the employee, null when self-applied */
  submittedBy: string | null;
}

export interface LeaveReportQuery {
  year?: number;
  month?: number;
  department_id?: number;
  employee_id?: number;
  leave_type_id?: number;
  /** YYYY-MM-DD; from and to together take precedence over year and month. */
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}
