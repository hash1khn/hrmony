import { describe, expect, it } from "vitest";
import { mapToPayslipViewModel, payrollGross, payrollPeriod } from "./payroll-mapper";
import type { PayrollWithDetails } from "@/types/payroll.types";

// The payslip from issue #120.
const payroll = {
  id: 1,
  employee_id: 7,
  payroll_run_id: 3,
  period_start: "2026-10-31T00:00:00.000Z",
  period_end: "2026-11-29T00:00:00.000Z",
  gross_salary: 210000,
  basic_salary: 210000,
  total_earnings: 366500,
  deductions: 20400,
  total_deductions: 20400,
  net_salary: 346100,
  details: [],
} as unknown as PayrollWithDetails;
const employee = { firstName: "A", lastName: "B" };

describe("payrollGross", () => {
  it("is total earnings, so net = gross - deductions", () => {
    expect(payrollGross(payroll) - 20400).toBe(346100);
  });

  it("falls back to gross_salary and accepts decimal strings", () => {
    expect(payrollGross({ total_earnings: null, gross_salary: 100 })).toBe(100);
    expect(payrollGross({ total_earnings: "366500.00" as unknown as number, gross_salary: 1 })).toBe(366500);
  });
});

describe("payrollPeriod", () => {
  it("reads a run stored one day early as the right month", () => {
    expect(payrollPeriod(payroll)).toEqual({
      year: 2026, month: 11, label: "November 2026", start: "2026-11-01", end: "2026-11-30",
    });
  });

  it("reads a run stored correctly as the same month", () => {
    const stored = { ...payroll, period_start: "2026-11-01T00:00:00.000Z", period_end: "2026-11-30T00:00:00.000Z" };
    expect(payrollPeriod(stored)).toEqual(payrollPeriod(payroll));
  });

  it("prefers the month of the run, and keeps the dates of a payroll without a run", () => {
    const run = { id: 3, status: "released", year: 2028, month: 2 };
    expect(payrollPeriod({ ...payroll, payroll_run: run })).toMatchObject({ label: "February 2028", end: "2028-02-29" });
    const manual = { period_start: "2026-11-05", period_end: "2026-11-20" };
    expect(payrollPeriod(manual)).toMatchObject({ label: "November 2026", start: "2026-11-05", end: "2026-11-20" });
  });
});

describe("mapToPayslipViewModel", () => {
  it("agrees on gross, deductions and net", () => {
    const vm = mapToPayslipViewModel(payroll, employee);
    expect(vm.grossSalary).toBe(vm.totalEarnings);
    expect(vm.grossSalary - vm.totalDeductions).toBe(vm.netSalary);
  });

  it("maps the balance rows the API returns", () => {
    const vm = mapToPayslipViewModel(payroll, employee, {
      leaveBalances: [{ leave_types: { name: "Annual" }, total_allocated: "14", carried_forward: 2, used: "3.5" }],
    });
    expect(vm.leaveBalances).toEqual([{ leaveType: "Annual", entitled: 16, used: 3.5, remaining: 12.5 }]);
  });

  it("has no attendance summary when none was loaded", () => {
    expect(mapToPayslipViewModel(payroll, employee).attendanceSummary).toBeNull();
  });
});
