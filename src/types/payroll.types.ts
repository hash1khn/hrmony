import type { StatutoryScheme, WorkProvince } from '@/constants/statutory.constant';
export type PayrollStatus = 'pending' | 'processed' | 'paid';

export type PayrollRunStatus = 'draft' | 'in_review' | 'released' | 'paid' | 'cancelled';

export const LISTABLE_RUN_STATUSES = ['draft', 'in_review', 'released', 'paid'] as const satisfies readonly PayrollRunStatus[];

export type RevertibleRunStatus = Extract<PayrollRunStatus, 'in_review' | 'released'>;

export interface PayrollRun {
  id: number;
  organization_id: number;
  year: number;
  month: number;
  period_start: string;
  period_end: string;
  status: PayrollRunStatus;
  created_by: number;
  submitted_at: string | null;
  submitted_by: number | null;
  released_at: string | null;
  released_by: number | null;
  cancelled_at: string | null;
  loans_deducted_at: string | null;
  notes: string | null;
  created_at: string;
  payrolls?: PayrollRunSummaryItem[];
  _count?: { payrolls: number };
  total_net?: number;
  /** True when some employees have no payroll because their calculation failed. */
  incomplete?: boolean;
  failed_count?: number;
  /** Only returned when a single run is fetched. */
  failed_employees?: FailedRunEmployee[];
  // What the current user may do with an in_review run, from the backend
  can_release?: boolean;
  can_reject?: boolean;
  approval_logs?: PayrollRunApprovalLog[];
}

export interface PayrollRunApprovalLog {
  action: 'submitted' | 'released' | 'rejected';
  comments: string | null;
  self_approved: boolean;
  created_at: string;
  actor: { id: number; first_name: string | null; last_name: string | null } | null;
}

export interface FailedRunEmployee {
  employeeId: number;
  reason: string;
  employeeName?: string | null;
}

/** Employer contributions are a cost to the company and never change net pay. */
export type PayrollLineType = 'earning' | 'deduction' | 'employer_contribution';

export interface ContributionRate {
  id: number;
  scheme: StatutoryScheme;
  province: WorkProvince;
  /** First day of the first month the rate applies to. */
  effective_from: string;
  wage_ceiling: number;
  employee_rate: number;
  employer_rate: number;
}

export type SaveContributionRateDto = Omit<ContributionRate, 'id'>;

/** Response of creating a run or retrying its failed employees. */
export interface PayrollRunResult {
  run: PayrollRun;
  processed: number;
  failed: FailedRunEmployee[];
  warnings: string[];
}

export interface PayrollRunSummaryItem {
  id: number;
  employee_id: number;
  gross_salary: number;
  total_earnings: number | null;
  total_deductions: number | null;
  net_salary: number;
  status: PayrollStatus;
  employeeName?: string;
  department?: string;
  position?: string;
}

export interface CreateRunDto {
  year: number;
  month: number;
  notes?: string;
}

export interface UpdateRunEmployeeDto {
  lines?: Array<{
    type: PayrollLineType;
    code: string;
    name: string;
    amount: number;
    meta?: Record<string, any>;
  }>;
  notes?: string;
}

export interface Payroll {
  id: number;
  employee_id: number;
  period_start: string;
  period_end: string;
  gross_salary: number;
  deductions: number;
  net_salary: number;
  basic_salary: number | null;
  tax_amount: number | null;
  total_earnings: number | null;
  total_deductions: number | null;
  paid_date: string | null;
  status: PayrollStatus;
  notes: string | null;
  processed_by: number | null;
  payslipInfo?: {
    companyName: string | null;
    companyAddress: string | null;
    companyLogoUrl: string | null;
    cnic: string | null;
    joiningDate: string | null;
    eobiNumber: string | null;
    socialSecurityNumber: string | null;
    bankName: string | null;
    accountMasked: string | null;
  };
  payroll_run_id?: number | null;
  created_at: string;
  // Joined fields from backend
  employeeName?: string;
  department?: string;
  position?: string;
  avatar?: string;
}

export interface PayrollDetail {
  id: number;
  payroll_id: number;
  type: PayrollLineType;
  code: string;
  name: string;
  amount: number;
  sort_order: number;
  meta?: Record<string, any>;
}

export interface PayrollWithDetails extends Payroll {
  details: PayrollDetail[];
  payroll_run?: {
    id: number;
    status: string;
    year: number;
    month: number;
  };
}

// ── Payslip View-Model ─────────────────────────────────

export interface PayslipViewModel {
  /* Section 1 – Header */
  companyName: string;
  companyAddress?: string;
  companyLogoUrl?: string;
  period: string;           // "June 2025"
  periodStart: string;
  periodEnd: string;

  /* Section 2 – Employee Info */
  employeeName: string;
  employeeId: string;       // employee code or user_id
  designation: string;
  department: string;
  cnic?: string;
  joiningDate?: string;
  bankName?: string;
  accountMasked?: string;
  eobiNumber?: string;
  socialSecurityNumber?: string;
  basicSalary: number;

  /* Section 3 – Attendance Summary (null when not loaded) */
  attendanceSummary: {
    totalDays: number;
    present: number;
    absent: number;
    late: number;
    halfDay: number;
    onLeave: number;
  } | null;

  /* Section 4 – Leave Balance */
  leaveBalances: {
    leaveType: string;
    entitled: number;
    used: number;
    remaining: number;
  }[];

  /* Section 5 – Allowances (org-level) */
  allowances: { name: string; amount: number }[];
  totalAllowances: number;

  /* Section 6 – Earnings & Deductions */
  earnings: { name: string; amount: number }[];
  totalEarnings: number;
  deductions: { name: string; amount: number }[];
  totalDeductions: number;

  /* Section 7 – Net Salary */
  grossSalary: number;
  netSalary: number;

  /* Paid by the employer on top of the salary */
  employerContributions: { name: string; amount: number }[];
}

export interface CreatePayrollDto {
  employee_id: number;
  period_start: string;
  period_end: string;
  gross_salary: number;
  deductions: number;
  net_salary: number;
  basic_salary?: number;
  tax_amount?: number;
  paid_date?: string;
  status?: PayrollStatus;
  notes?: string;
  auto_calculate?: boolean;
}

export interface UpdatePayrollDto extends Partial<CreatePayrollDto> {}

export interface PayrollQueryDto {
  page?: number;
  limit?: number;
  status?: PayrollStatus;
  employee_id?: number;
  department_id?: number;
  period_start?: string;
  period_end?: string;
}

export interface PayrollPagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PayrollRunsQuery {
  page: number;
  limit: number;
  status?: (typeof LISTABLE_RUN_STATUSES)[number];
  year?: number;
  sort_by: 'period' | 'created_at';
  sort_order: 'asc' | 'desc';
}

export interface PaginatedPayrollResponse {
  items: Payroll[];
  pagination: PayrollPagination;
}

// ── Payroll Settings ───────────────────────────────────────────────────────
export interface OrgPayrollSettings {
  id?: number;
  organization_id?: number;
  default_working_days: number;
  hours_per_day: number;
  overtime_multiplier: number;
  late_deduction_type: 'per_occurrence' | 'threshold';
  late_deduction_amount: number;
  late_threshold_count: number;
  overtime_enabled?: boolean;
  overtime_threshold_minutes?: number;
  overtime_requires_approval?: boolean;
  overtime_eligible_types?: OvertimeEligibleType[];
}

export const OVERTIME_ELIGIBLE_TYPES = ['permanent', 'contract', 'intern', 'trainee'] as const;

export type OvertimeEligibleType = (typeof OVERTIME_ELIGIBLE_TYPES)[number];

// ── Allowances ────────────────────────────────────────────────────────────
export type PayComponentKind = 'earning' | 'deduction';

export interface Allowance {
  id: number;
  organization_id: number;
  name: string;
  amount: number | string;
  kind: PayComponentKind;
  percentage: number | string | null;
  is_taxable: boolean;
  is_active: boolean;
  created_at: string;
}

export type AllowanceList = { items: Allowance[]; pagination?: { total: number } };

export interface CreateAllowanceDto {
  name: string;
  amount?: number;
  percentage?: number | null;
  kind?: PayComponentKind;
  is_taxable?: boolean;
}

export type UpdateAllowanceDto = Omit<CreateAllowanceDto, 'kind'>;

export interface SalaryStructureComponent {
  allowance_id: number;
  sort_order: number;
  allowance: Pick<Allowance, 'id' | 'name' | 'kind' | 'amount' | 'percentage' | 'is_taxable' | 'is_active'>;
}

export interface SalaryStructure {
  id: number;
  name: string;
  employee_count: number;
  components: SalaryStructureComponent[];
  created_at: string;
  updated_at: string;
}

export type SalaryStructureList = { items: SalaryStructure[]; pagination?: { total: number } };

export interface SaveSalaryStructureDto {
  name: string;
  allowance_ids: number[];
}

export interface EmployeeSalaryStructure {
  employee_id: number;
  salary_structure: { id: number; name: string } | null;
}

// ── Loans ─────────────────────────────────────────────────────────────────
export interface EmployeeLoan {
  id: number;
  employee_id: number;
  organization_id: number;
  loan_type: 'loan' | 'advance';
  total_amount: number;
  remaining_amount: number;
  monthly_deduction: number;
  status: 'active' | 'completed' | 'cancelled';
  started_at: string;
  completed_at: string | null;
  notes: string | null;
  created_at: string;
  employeeName?: string;
  remaining_installments?: number;
  expected_end_month?: string | null;
}

export interface PenaltyAssignment {
  id: number;
  employee_id: number;
  penalty_id: number;
  date_applied: string | null;
  remarks: string | null;
  penalties: { id: number; name: string; description: string | null; amount: string | number | null };
}

export interface AssignPenaltyDto {
  employee_id: number;
  penalty_id: number;
  date_applied?: string;
  remarks?: string;
}

export interface PenaltyAssignmentList {
  items: PenaltyAssignment[];
  pagination: { page: number; limit: number; total: number; pages: number; hasNext: boolean; hasPrev: boolean };
}

export interface CreateLoanDto {
  employee_id: number;
  loan_type?: 'loan' | 'advance';
  total_amount: number;
  monthly_deduction: number;
  started_at?: string;
  notes?: string;
}

export interface UpdateLoanDto {
  monthly_deduction?: number;
  notes?: string;
}

// ── Employee Allowance Assignment ─────────────────────────────────────────
export interface AssignAllowanceDto {
  employee_id: number;
  allowance_id: number;
  /** Override for this employee; omit to use the allowance's default amount. */
  amount?: number;
}

export interface EmployeeAllowance {
  id: number;
  employee_id: number;
  allowance_id: number;
  /** Override for this employee (decimal string); null means the allowance default. */
  amount?: string | number | null;
  effective_from: string;
  effective_to?: string | null;
  created_at: string;
  allowance?: Pick<Allowance, 'name' | 'is_taxable'>;
  employeeName?: string;
}

// ── Employee Package ──────────────────────────────────────────────────────
export interface EmployeePackage {
  id?: number;
  employee_id: number;
  medical_insurance_amount: number;
  medical_insurance_limit: number;
  opd_amount: number;
  opd_balance: number;
  created_at?: string;
  updated_at?: string;
  employeeName?: string;
}

export interface UpsertPackageDto {
  medical_insurance_amount?: number;
  medical_insurance_limit?: number;
  opd_amount?: number;
  opd_balance?: number;
}

// ── Bonus ─────────────────────────────────────────────────────────────────
export type BonusType = 'bonus' | 'commission' | 'arrear' | 'retention' | 'others';

export interface Bonus {
  id: number;
  employee_id: number;
  type: BonusType;
  amount: number;
  year: number;
  month: number;
  description?: string | null;
  created_at: string;
}

export interface CreateBonusDto {
  employee_id: number;
  type: BonusType;
  amount: number;
  year: number;
  month: number;
  description?: string;
}

// ── Calculate Payroll ─────────────────────────────────────────────────────
export interface CalculatePayrollDto {
  employee_id: number;
  year: number;
  month: number;
}
