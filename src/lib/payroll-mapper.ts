import { FailedRunEmployee, Payroll, PayrollRun, PayrollRunResult, PayrollRunStatus, PayrollWithDetails, PayslipViewModel, RevertibleRunStatus } from '@/types/payroll.types';
import { formatDateOnly } from '@/lib/dateUtils';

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

/**
 * Confirmation text for the run actions that need one. Submit has none: it can be reverted and pays nobody.
 * `note` is added to the release text, for someone releasing their own run.
 */
export const runConfirmation = (action: 'release' | 'paid' | 'cancel', period: string, note?: string) =>
  ({
    release: {
      title: `Release payroll for ${period}?`,
      description: ['Payslips become visible to all employees in this run.', note].filter(Boolean).join(' '),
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
 * Gross pay as shown to people: everything earned, so that net = gross - deductions.
 * `gross_salary` is the contracted monthly salary and leaves out allowances, overtime and bonuses.
 */
export const payrollGross = (payroll: Pick<Payroll, 'total_earnings' | 'gross_salary'>) =>
  Number(payroll.total_earnings ?? payroll.gross_salary ?? 0);

type PayrollPeriodSource = Pick<PayrollWithDetails, 'period_start' | 'period_end' | 'payroll_run' | 'payroll_run_id'>;

/**
 * The payroll month and its first and last day, read from the stored calendar dates without time-zone shifts.
 * Runs can be stored one day early (31 Oct to 29 Nov for November), and the end date still falls in the right
 * month. A run always covers a whole month, so its days are derived from that month.
 */
export function payrollPeriod(payroll: PayrollPeriodSource) {
  const [endYear, endMonth] = payroll.period_end.split('-').map(Number);
  const year = payroll.payroll_run?.year ?? endYear;
  const month = payroll.payroll_run?.month ?? endMonth;
  const label = new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  const isRun = payroll.payroll_run != null || payroll.payroll_run_id != null;
  return {
    year,
    month,
    label,
    start: isRun ? `${prefix}-01` : payroll.period_start.slice(0, 10),
    end: isRun ? `${prefix}-${new Date(year, month, 0).getDate()}` : payroll.period_end.slice(0, 10),
  };
}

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
    total_allocated?: number | string | null;
    carried_forward?: number | string | null;
    used?: number | string | null;
  }[];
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

  const period = payrollPeriod(payroll);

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

  // ── Employer contributions: shown for information, never part of the deductions
  const employerContributions = details
    .filter((d) => d.type === 'employer_contribution')
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((d) => ({ name: d.name, amount: Number(d.amount) }));

  // ── Attendance Summary (from a separate API; null when it was not loaded, never zeros)
  const att = options.attendanceSummary;
  const attendanceSummary = att
    ? {
        totalDays: att.total_days,
        present: att.present,
        absent: att.absent,
        late: att.late,
        halfDay: att.half_day,
        onLeave: att.on_leave,
      }
    : null;

  // ── Leave Balances
  const leaveBalances = (options.leaveBalances ?? []).map((lb) => {
    const entitled = Number(lb.total_allocated ?? 0) + Number(lb.carried_forward ?? 0);
    const used = Number(lb.used ?? 0);
    return { leaveType: lb.leave_types?.name ?? 'Leave', entitled, used, remaining: entitled - used };
  });

  const info = payroll.payslipInfo;

  return {
    companyName: info?.companyName ?? '',
    companyAddress: info?.companyAddress ?? undefined,
    companyLogoUrl: info?.companyLogoUrl ?? undefined,
    period: period.label,
    periodStart: period.start,
    periodEnd: period.end,
    employeeName: `${employee.firstName} ${employee.lastName}`.trim(),
    employeeId: employee.employeeCode ?? String(payroll.employee_id),
    designation: employee.designation ?? '',
    department: employee.department ?? '',
    cnic: info?.cnic ?? employee.cnic,
    joiningDate: info?.joiningDate ? formatDateOnly(info.joiningDate) : undefined,
    bankName: info?.bankName ?? undefined,
    accountMasked: info?.accountMasked ?? undefined,
    eobiNumber: info?.eobiNumber ?? undefined,
    socialSecurityNumber: info?.socialSecurityNumber ?? undefined,
    basicSalary: payroll.basic_salary ?? getAmount(details, 'BASIC'),
    attendanceSummary,
    leaveBalances,
    allowances: allowanceLines,
    totalAllowances,
    earnings: earningLines,
    totalEarnings: payrollGross(payroll),
    deductions: deductionLines,
    employerContributions,
    totalDeductions: Number(payroll.total_deductions ?? payroll.deductions ?? 0),
    grossSalary: payrollGross(payroll),
    netSalary: Number(payroll.net_salary ?? 0),
  };
}

export type PayPeriodFilter = 'all' | 'current' | 'last' | 'quarter' | 'custom';

export interface CustomPayPeriod {
  from: string;
  to: string;
}

/** Why a custom range cannot be used yet; null when it can. */
export function customPayPeriodError({ from, to }: CustomPayPeriod): string | null {
  if (!from || !to) return 'Choose a start and an end date.';
  return from > to ? 'The end date must be on or after the start date.' : null;
}

/**
 * Date bounds for the payroll search. The start is one day before the month, because runs can be stored one day
 * early (see payrollPeriod). The end bound keeps the previous month out.
 */
export function payPeriodRange(
  filter: PayPeriodFilter,
  today = new Date(),
  custom?: CustomPayPeriod,
): { period_start?: string; period_end?: string } {
  if (filter === 'all') return {};
  if (filter === 'custom') {
    if (!custom || customPayPeriodError(custom)) return {};
    const start = new Date(`${custom.from}T00:00:00.000Z`);
    start.setUTCDate(start.getUTCDate() - 1);
    return { period_start: start.toISOString().slice(0, 10), period_end: custom.to };
  }
  const year = today.getFullYear();
  const month = today.getMonth();
  const [first, last] = {
    current: [month, month],
    last: [month - 1, month - 1],
    quarter: [month - (month % 3), month - (month % 3) + 2],
  }[filter];
  const day = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
  return { period_start: day(year, first, 0), period_end: day(year, last + 1, 0) };
}
