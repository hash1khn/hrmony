import { describe, expect, it } from "vitest";
import { failedEmployeeLabel, isRunIncomplete, runResultToast } from "./payroll-mapper";
import type { PayrollRunResult, PayrollRunStatus } from "@/types/payroll.types";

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
