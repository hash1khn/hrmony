import { FailedRunEmployee, PayrollRun, PayrollRunResult, PayrollRunStatus, PayrollWithDetails, PayslipViewModel, RevertibleRunStatus } from '@/types/payroll.types';

export const RUN_STATUS_LABELS: Record<PayrollRunStatus, string> = {
  draft: 'Draft',
  in_review: 'In Review',
  released: 'Released',
  paid: 'Paid',
  cancelled: 'Cancelled',
};

export const canCancelRun = (run: PayrollRun) =>
  (run.status === 'draft' || run.status === 'in_review') && !run.loans_deducted_at;

export const isRunIncomplete = (run: Pick<PayrollRun, 'status' | 'incomplete'>) =>
  (run.status === 'draft' || run.status === 'in_review') && !!run.incomplete;

const employeeCount = (n: number) => `${n} ${n === 1 ? 'employee' : 'employees'}`;

export const missingEmployeesText = (n: number) =>
  `${employeeCount(n)} ${n === 1 ? 'is' : 'are'} missing from this run`;

export const failedEmployeeLabel = (failure: FailedRunEmployee) =>
  failure.employeeName ?? `Employee #${failure.employeeId}`;

/** Toast for creating or retrying a run: only a complete run counts as a success. */
export const runResultToast = ({ processed, failed }: PayrollRunResult, successTitle: string) =>
  failed.length === 0
    ? { title: successTitle, description: `${employeeCount(processed)} calculated.` }
    : {
        title: 'Payroll run is incomplete',
        description: `${employeeCount(processed)} calculated. ${missingEmployeesText(failed.length)}.`,
        variant: 'destructive' as const,
      };

export const isRevertibleStatus = (status: PayrollRunStatus | undefined): status is RevertibleRunStatus =>
  status === 'in_review' || status === 'released';

export const revertLabel = (status: RevertibleRunStatus) =>
  status === 'released' ? 'Revert to Review' : 'Revert to Draft';

/** Confirmation text for the run actions that need one. Submit has none: it can be reverted and pays nobody. */
export const runConfirmation = (action: 'release' | 'paid' | 'cancel', period: string) =>
  ({
    release: {
      title: `Release payroll for ${period}?`,
      description: 'Payslips become visible to all employees in this run.',
      confirmLabel: 'Release payroll',
      destructive: false,
    },
    paid: {
      title: `Mark payroll for ${period} as paid?`,
      description: 'Only do this once salaries have been sent. This cannot be undone.',
      confirmLabel: 'Mark as paid',
      destructive: false,
    },
    cancel: {
      title: `Cancel the payroll run for ${period}?`,
      description: 'This cannot be undone.',
      confirmLabel: 'Cancel run',
      cancelLabel: 'Keep run',
      destructive: true,
    },
  })[action];

/**
 * Payroll line codes that are NOT allowances –
 * anything not in this set is treated as an org-level allowance.
 */
const NON_ALLOWANCE_CODES = new Set([
  'BASIC',
  'OVERTIME',
  'ABSENCE',
  'HALF_DAY',
  'LATE',
  'UNPAID_LEAVE',
  'PENALTY',
  'TAX',
  'LOAN',
  'ADVANCE',
  'COMMISSION',
  'BONUS',
  'ARREAR',
  'RETENTION',
  'OTHERS',
  'MEDICAL',
  'OPD',
]);

/** Safely read a single earning detail line amount by code. */
function getAmount(
  details: PayrollWithDetails['details'],
  code: string,
): number {
  const line = details.find((d) => d.type === 'earning' && d.code === code);
  return line ? Number(line.amount) : 0;
}

/** Safely read a single deduction detail line amount by code. */
function getDeduction(
  details: PayrollWithDetails['details'],
  code: string,
): number {
  const line = details.find((d) => d.type === 'deduction' && d.code === code);
  return line ? Number(line.amount) : 0;
}

interface MapperOptions {
  attendanceSummary?: {
    total_days: number;
    present: number;
    absent: number;
    late: number;
    half_day: number;
    on_leave: number;
  };
  leaveBalances?: {
    leave_types?: { name: string } | null;
    entitled_days?: number;
    used_days?: number;
    remaining_days?: number;
  }[];
  employeePackage?: {
    medical_insurance_amount?: number;
    medical_insurance_limit?: number;
    opd_amount?: number;
    opd_balance?: number;
  } | null;
}

export function mapToPayslipViewModel(
  payroll: PayrollWithDetails,
  employee: {
    firstName: string;
    lastName: string;
    employeeCode?: string;
    designation?: string;
    department?: string;
    cnic?: string;
  },
  options: MapperOptions = {},
): PayslipViewModel {
  const details = payroll.details ?? [];

  const period = new Date(payroll.period_start).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  // ── Allowances: earning lines whose code is NOT in NON_ALLOWANCE_CODES
  const allowanceLines = details
    .filter((d) => d.type === 'earning' && !NON_ALLOWANCE_CODES.has(d.code))
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((d) => ({ name: d.name, amount: Number(d.amount) }));

  const totalAllowances = allowanceLines.reduce((s, a) => s + a.amount, 0);

  // ── Earnings: earning lines whose code IS in NON_ALLOWANCE_CODES (excl. BASIC)
  const earningLines = details
    .filter(
      (d) =>
        d.type === 'earning' &&
        NON_ALLOWANCE_CODES.has(d.code) &&
        d.code !== 'BASIC',
    )
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((d) => ({ name: d.name, amount: Number(d.amount) }));

  // ── Deductions
  const deductionLines = details
    .filter((d) => d.type === 'deduction')
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((d) => ({ name: d.name, amount: Number(d.amount) }));

  // ── Attendance Summary (from separate API or defaults)
  const att = options.attendanceSummary;
  const attendanceSummary = {
    totalDays: att?.total_days ?? 0,
    present: att?.present ?? 0,
    absent: att?.absent ?? 0,
    late: att?.late ?? 0,
    halfDay: att?.half_day ?? 0,
    onLeave: att?.on_leave ?? 0,
    paidHalfDays: 0,
    paidLeaves: 0,
    unpaidLeaves: 0,
  };

  // ── Leave Balances
  const leaveBalances = (options.leaveBalances ?? []).map((lb) => ({
    leaveType: lb.leave_types?.name ?? 'Unknown',
    entitled: lb.entitled_days ?? 0,
    used: lb.used_days ?? 0,
    remaining: lb.remaining_days ?? 0,
  }));

  // ── Employee Package
  const pkg = options.employeePackage;
  const employeePackage = {
    medicalInsuranceAmount: pkg?.medical_insurance_amount ?? 0,
    medicalInsuranceLimit: pkg?.medical_insurance_limit ?? 0,
    opdAmount: pkg?.opd_amount ?? 0,
    opdBalance: pkg?.opd_balance ?? 0,
  };

  return {
    companyName: 'HRMony',
    period,
    periodStart: payroll.period_start,
    periodEnd: payroll.period_end,
    employeeName: `${employee.firstName} ${employee.lastName}`.trim(),
    employeeId: employee.employeeCode ?? String(payroll.employee_id),
    designation: employee.designation ?? '',
    department: employee.department ?? '',
    cnic: employee.cnic,
    basicSalary: payroll.basic_salary ?? getAmount(details, 'BASIC'),
    attendanceSummary,
    leaveBalances,
    employeePackage,
    allowances: allowanceLines,
    totalAllowances,
    earnings: earningLines,
    totalEarnings: payroll.total_earnings ?? payroll.gross_salary,
    deductions: deductionLines,
    totalDeductions: payroll.total_deductions ?? payroll.deductions,
    grossSalary: payroll.gross_salary,
    netSalary: payroll.net_salary,
  };
}
