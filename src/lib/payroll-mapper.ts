import { PayrollWithDetails, PayslipViewModel } from '@/types/payroll.types';

export function mapToPayslipViewModel(
  payroll: PayrollWithDetails,
  employeeDetails: {
    firstName: string;
    lastName: string;
    employeeCode?: string;
    designation?: string;
    department?: string;
    cnic?: string;
  },
): PayslipViewModel {
  const period = new Date(payroll.period_start).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const earnings = (payroll.details ?? [])
    .filter((d) => d.type === 'earning')
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((d) => ({ name: d.name, amount: d.amount }));

  const deductions = (payroll.details ?? [])
    .filter((d) => d.type === 'deduction')
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((d) => ({ name: d.name, amount: d.amount }));

  return {
    employeeName: `${employeeDetails.firstName} ${employeeDetails.lastName}`,
    employeeId: employeeDetails.employeeCode ?? String(payroll.employee_id),
    designation: employeeDetails.designation ?? '',
    department: employeeDetails.department ?? '',
    cnic: employeeDetails.cnic,
    period,
    earnings,
    deductions,
    totalEarnings: payroll.total_earnings ?? payroll.gross_salary,
    totalDeductions: payroll.total_deductions ?? payroll.deductions,
    netSalary: payroll.net_salary,
    grossSalary: payroll.gross_salary,
  };
}
