// Attendance Action Types
export enum AttendanceAction {
  CHECK_IN = "check_in",
  CHECK_OUT = "check_out",
}

// Attendance View Types
export enum AttendanceViewType {
  DAILY = "daily",
  WEEKLY = "weekly",
  MONTHLY = "monthly",
}

// Attendance Status Types
export enum AttendanceStatus {
  PRESENT = "present",
  ABSENT = "absent",
  LATE = "late",
  ON_LEAVE = "on_leave",
  HALF_DAY = "half_day",
  HOLIDAY = "holiday",
  WEEKEND = "weekend",
}

export type OvertimeStatus = "pending" | "approved" | "rejected";

export interface DecideOvertimeDto {
  decision: Exclude<OvertimeStatus, "pending">;
  /** The minutes the approver saw; the API answers 409 when they changed. */
  overtime_minutes: number;
}

// Shift Information
export interface Shift {
  id: number;
  name: string;
  start_time: string;
  end_time: string;
}

// Employee Information (nested in attendance)
export interface AttendanceEmployee {
  department_id: number;
  users_employees_user_idTousers?: {
    id: number;
    first_name: string;
    last_name: string;
    phone?: string;
    email?: string;
    /** Account role on `public_users` (used for HR-scoped attendance APIs). */
    role?: string;
  };
}

// Attendance Record
export interface Attendance {
  id: number;
  employee_id: number;
  date: string;
  check_in_time: string | null;
  check_out_time: string | null;
  status: AttendanceStatus;
  late_minutes: number;
  overtime_minutes: number;
  overtime_status: OvertimeStatus | null;
  notes: string | null;
  updated_by?: number;
  shifts?: Shift;
  employees?: AttendanceEmployee;
}

// Mark Attendance DTO
export interface MarkAttendanceDto {
  action: AttendanceAction;
  employeeId?: number;
  eventTime?: string; // ISO 8601 datetime
  /** Local calendar date (YYYY-MM-DD) for the row; should match dashboard filters */
  attendanceDate?: string;
  shiftId?: number;
  notes?: string; // max 500 characters
}

// Update Attendance DTO
export interface UpdateAttendanceDto {
  date?: string; // YYYY-MM-DD
  check_in_time?: string; // ISO 8601 datetime
  check_out_time?: string; // ISO 8601 datetime
  shift_id?: number;
  notes?: string; // max 500 characters
  reason: string; // required, max 500 characters
}

// My Attendance Query DTO (for employee self-view)
export interface MyAttendanceQueryDto {
  view?: AttendanceViewType; // daily, weekly, monthly
  date?: string; // YYYY-MM-DD
  page?: number;
  limit?: number; // max 100
}

// Attendance Query DTO (for admin/HR query)
export interface AttendanceQueryDto {
  employee_id?: number;
  department_id?: number;
  shift_id?: number;
  status?: AttendanceStatus;
  overtime_status?: OvertimeStatus;
  from?: string; // YYYY-MM-DD
  to?: string; // YYYY-MM-DD
  page?: number;
  limit?: number; // server max 500 (org-wide list)
}

// Attendance Summary
export interface AttendanceSummary {
  total_days: number;
  present: number;
  absent: number;
  late: number;
  half_day: number;
  on_leave: number;
  holiday: number;
  weekend: number;
  days_present: number;
  attendance_rate: number;
}

// My Attendance Response
export interface MyAttendanceResponse {
  attendances: Attendance[];
  summary: AttendanceSummary;
  view: AttendanceViewType;
  dateFrom: string;
  dateTo: string;
  openOvernightAttendance: Attendance | null;
}

// Paginated Attendance Response (matches backend SerializePaginatedResponse: { items, pagination })
export interface PaginatedAttendanceResponse {
  items: Attendance[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

