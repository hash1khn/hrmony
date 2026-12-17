export type ReportType = 'employees' | 'attendance' | 'leave' | 'payroll' | 'recruitment';

export interface ReportPeriod {
  from: string;
  to: string;
}

export interface ReportPagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ReportResponse<TSummary = Record<string, unknown>, TItem = Record<string, unknown>> {
  period: ReportPeriod;
  summary: TSummary;
  items: TItem[];
  pagination: ReportPagination;
}

export interface ReportQuery {
  from?: string;
  to?: string;
  department_id?: number;
  employee_id?: number;
  page?: number;
  limit?: number;
  [key: string]: string | number | undefined;
}

/** Shapes returned by the backend `/reports/*` endpoints (REPORT-01). */

export interface StatusBreakdown {
  total: number;
  by_status: Record<string, number>;
}

export interface EmployeesReportSummary {
  total_headcount: number;
  by_employment_status: Record<string, number>;
  by_employment_type: Record<string, number>;
  by_work_model: Record<string, number>;
  by_department: Array<{ department_id: number | null; department_name: string | null; headcount: number }>;
  new_joiners_in_range: number;
  employees_in_probation: number;
  probation_ending_in_range: number;
}

export interface AttendanceReportSummary {
  total_records: number;
  by_status: Record<string, number>;
  /** Share of working-day records attended; holidays, weekends and leave are left out. */
  attendance_rate: number;
  total_late_minutes: number;
  average_late_minutes: number;
  by_department: Array<StatusBreakdown & { department_id: number | null; department_name: string }>;
  by_employee: Array<StatusBreakdown & { employee_id: number; employee_name: string; department_name: string }>;
  daily_trend: Array<{ date: string; total: number } & Record<string, string | number>>;
}

export interface LeaveDayTotals {
  count: number;
  days: number;
}

export interface LeaveReportSummary {
  total_leaves: number;
  total_days: number;
  by_leave_type: Record<string, LeaveDayTotals>;
  by_department: Record<string, LeaveDayTotals>;
  by_employee: Array<LeaveDayTotals & { employee_id: number; employee_name: string }>;
}

/** Money values are fixed-point strings, e.g. "1234.50". */
export interface PayrollReportSummary {
  total_gross_salary: string;
  total_deductions: string;
  total_tax_amount: string;
  total_net_salary: string;
  by_status: Record<string, number>;
  by_department: Array<{
    department_id: number | null;
    department_name: string;
    headcount: number;
    payroll_total: number;
    gross_total: string;
    total_deductions: string;
    tax_amount: string;
    net_salary: string;
  }>;
  by_month: Array<{
    year: number;
    month: number;
    count: number;
    gross_total: string;
    total_deductions: string;
    tax_amount: string;
    net_salary: string;
  }>;
}

export interface RecruitmentReportSummary {
  jobs_by_status: Record<string, number>;
  applications_received_in_range: number;
  applications_by_status: Record<string, number>;
  interviews_scheduled_in_range: number;
  /** Applicants at or past each stage. */
  conversion: { applied: number; shortlisted: number; interview: number; offered: number; hired: number };
  by_job: Array<StatusBreakdown & { job_id: number; job_title: string; department_id: number | null; department_name: string }>;
}

export interface ReportSummaries {
  employees: EmployeesReportSummary;
  attendance: AttendanceReportSummary;
  leave: LeaveReportSummary;
  payroll: PayrollReportSummary;
  recruitment: RecruitmentReportSummary;
}

/** Backend enums the report filters accept. */
export const REPORT_LEAVE_STATUSES = ['approved', 'pending', 'rejected'] as const;
export const REPORT_JOB_STATUSES = ['open', 'closed', 'filled'] as const;
