import { describe, expect, it } from "vitest";
import { leaveTotals, mergeLeaveTypesWithBalanceRecords } from "./leaveBalanceApi";

describe("leaveTotals", () => {
  it("adds carried days, reads text numbers, and never lets overused leave lower another type", () => {
    const rows = mergeLeaveTypesWithBalanceRecords([], [
      { id: 1, leave_type_id: 1, year: 2026, total_allocated: "10", carried_forward: "2", used: "3" },
      { id: 2, leave_type_id: 2, year: 2026, total_allocated: 5, carried_forward: 0, used: 8 },
    ], 2026);
    expect(leaveTotals(rows)).toEqual({ totalUsed: 11, totalAllowed: 17, totalRemaining: 9 });
  });
});
