export type PayrollStatus = 'pending' | 'processed' | 'paid';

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
  type: 'earning' | 'deduction';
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

export interface PayslipViewModel {
  employeeName: string;
  employeeId: string;
  designation: string;
  department: string;
  cnic?: string;
  period: string;
  earnings: { name: string; amount: number }[];
  deductions: { name: string; amount: number }[];
  totalEarnings: number;
  totalDeductions: number;
  netSalary: number;
  grossSalary: number;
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

export interface PaginatedPayrollResponse {
  items: Payroll[];
  pagination: PayrollPagination;
}
