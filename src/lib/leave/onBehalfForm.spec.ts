import { describe, expect, it } from "vitest";
import { EMPTY_ON_BEHALF_FORM, ON_BEHALF_REASON_MAX, validateOnBehalfForm } from "./onBehalfForm";

const valid = {
  ...EMPTY_ON_BEHALF_FORM,
  employee_id: "7",
  leave_type_id: "2",
  start_date: "2026-03-10",
  end_date: "2026-03-12",
};

describe("validateOnBehalfForm", () => {
  it("accepts a complete form", () => {
    expect(validateOnBehalfForm(valid)).toBeNull();
  });

  it.each(["employee_id", "leave_type_id", "start_date", "end_date"] as const)("requires %s", (field) => {
    expect(validateOnBehalfForm({ ...valid, [field]: "" })).toBe(
      "Employee, leave type, start and end dates are required.",
    );
  });

  it("rejects an end date before the start date", () => {
    expect(validateOnBehalfForm({ ...valid, end_date: "2026-03-09" })).toBe("End date cannot be before the start date.");
  });

  it("accepts a single day", () => {
    expect(validateOnBehalfForm({ ...valid, end_date: valid.start_date })).toBeNull();
  });

  it("measures the reason after trimming", () => {
    expect(validateOnBehalfForm({ ...valid, reason: ` ${"a".repeat(ON_BEHALF_REASON_MAX)} ` })).toBeNull();
    expect(validateOnBehalfForm({ ...valid, reason: "a".repeat(ON_BEHALF_REASON_MAX + 1) })).toBe(
      `Reason must be ${ON_BEHALF_REASON_MAX} characters or fewer.`,
    );
  });
});
