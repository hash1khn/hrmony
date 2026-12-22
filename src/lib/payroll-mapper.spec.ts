import { describe, expect, it } from "vitest";
import { failedEmployeeLabel, isRunIncomplete, mapToPayslipViewModel, payrollGross, payrollPeriod, runResultToast } from "./payroll-mapper";
import type { PayrollRunResult, PayrollRunStatus, PayrollWithDetails } from "@/types/payroll.types";

const result = (failedIds: number[]) =>
  ({ run: { id: 1 }, processed: 20, failed: failedIds.map((employeeId) => ({ employeeId, reason: "No salary" })), warnings: [] }) as unknown as PayrollRunResult;

describe("isRunIncomplete", () => {
  it.each<[PayrollRunStatus, boolean | undefined, boolean]>([
    ["draft", true, true],
    ["in_review", true, true],
    ["draft", false, false],
    ["draft", undefined, false], // API that does not report completeness yet
    ["cancelled", true, false],
  ])("%s with incomplete=%s is %s", (status, incomplete, expected) => {
    expect(isRunIncomplete({ status, incomplete })).toBe(expected);
  });
});

describe("runResultToast", () => {
  it("reports a complete run as a success", () => {
    expect(runResultToast(result([]), "Run created.")).toEqual({ title: "Run created.", description: "20 employees calculated." });
  });

  it("does not report a run with missing employees as a success", () => {
    expect(runResultToast(result([7, 8]), "Run created.")).toEqual({
      title: "Payroll run is incomplete",
      description: "20 employees calculated. 2 employees are missing from this run.",
      variant: "destructive",
    });
    expect(runResultToast(result([7]), "Run created.").description).toContain("1 employee is missing");
  });
});

it("falls back to the employee number when the name is unknown", () => {
  expect(failedEmployeeLabel({ employeeId: 7, reason: "x", employeeName: "Sana Malik" })).toBe("Sana Malik");
  expect(failedEmployeeLabel({ employeeId: 7, reason: "x", employeeName: null })).toBe("Employee #7");
});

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

  it("shows the company the employee works for", () => {
    const payslipInfo = {
      companyName: "Acme Ltd", companyAddress: null, companyLogoUrl: null, cnic: "35202-1234567-1", joiningDate: "2025-01-15",
      eobiNumber: null, socialSecurityNumber: null, bankName: "HBL", accountMasked: "****6702",
    };
    const vm = mapToPayslipViewModel({ ...payroll, payslipInfo }, employee);
    expect(vm).toMatchObject({ companyName: "Acme Ltd", cnic: "35202-1234567-1", bankName: "HBL", accountMasked: "****6702" });
    expect(vm.joiningDate).toContain("2025");
    expect(vm.eobiNumber).toBeUndefined();
  });

  it("shows employer contributions apart from the deductions", () => {
    const line = { id: 99, payroll_id: 1, type: "employer_contribution" as const, code: "EOBI_EMPLOYER", name: "EOBI (employer)", amount: 2000, sort_order: 99 };
    const before = mapToPayslipViewModel(payroll, employee);
    const after = mapToPayslipViewModel({ ...payroll, details: [...payroll.details, line] }, employee);
    expect(after.employerContributions).toEqual([{ name: "EOBI (employer)", amount: 2000 }]);
    expect({ ...after, employerContributions: [] }).toEqual(before);
  });

  it("has no attendance summary when none was loaded", () => {
    expect(mapToPayslipViewModel(payroll, employee).attendanceSummary).toBeNull();
  });
});
