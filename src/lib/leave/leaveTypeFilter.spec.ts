import { describe, expect, it } from "vitest";
import { approvalRequiredLeaveTypes } from "./leaveTypeFilter";

describe("approvalRequiredLeaveTypes", () => {
  it("drops types that do not require approval", () => {
    const types = [
      { id: 1, name: "A", requires_approval: true },
      { id: 2, name: "B", requires_approval: false },
    ];
    expect(approvalRequiredLeaveTypes(types)).toEqual([types[0]]);
  });

  it("drops types where the flag is missing or null", () => {
    const types = [
      { id: 3, name: "C" },
      { id: 4, name: "D", requires_approval: null },
    ];
    expect(approvalRequiredLeaveTypes(types)).toEqual([]);
  });

  it("handles an empty list", () => {
    expect(approvalRequiredLeaveTypes([])).toEqual([]);
  });
});
