import { describe, expect, it } from "vitest";
import { myLeaveDurationLabel } from "./leaveHalfDay";

describe("myLeaveDurationLabel", () => {
  it("counts full days from the dates, both ends included", () => {
    expect(myLeaveDurationLabel({ start_date: "2026-12-21T00:00:00.000Z", end_date: "2026-12-22T00:00:00.000Z" })).toBe("2 calendar days");
    expect(myLeaveDurationLabel({ start_date: "2026-12-21", end_date: "2026-12-21" })).toBe("1 calendar day");
  });

  it("names the half for a half day", () => {
    expect(myLeaveDurationLabel({ start_date: "2026-12-21", end_date: "2026-12-21", half_day_session: "first_half" })).toBe("Half day (first half)");
  });

  it("shows a dash when a date is missing", () => {
    expect(myLeaveDurationLabel({ start_date: "2026-12-21", end_date: null })).toBe("—");
  });
});
