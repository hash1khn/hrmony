import { describe, expect, it } from "vitest";
import { myLeaveRequestsCsv } from "./leaveCsvExport";

describe("myLeaveRequestsCsv", () => {
  it("writes a header row and one row per request with date-only values", () => {
    const csv = myLeaveRequestsCsv([
      {
        id: 7,
        leave_types: { name: "Annual" },
        start_date: "2026-12-01T00:00:00.000Z",
        end_date: "2026-12-03T00:00:00.000Z",
        days_taken: 3,
        status: "approved",
        created_at: "2026-11-20T09:15:00.000Z",
        reason: "Family trip",
      },
    ]);
    expect(csv.split("\n")).toEqual([
      "Leave ID,Leave type,Start,End,Days,Status,Submitted,Reason,Reviewer comment",
      "7,Annual,2026-12-01,2026-12-03,3,approved,2026-11-20,Family trip,",
    ]);
  });

  it("labels half days and escapes commas, quotes and newlines", () => {
    const [, row] = myLeaveRequestsCsv([
      {
        id: 8,
        leave_types: { name: "Casual" },
        start_date: "2026-12-05",
        end_date: "2026-12-05",
        days_taken: 0.5,
        half_day_session: "first_half",
        status: "rejected",
        reason: 'Doctor, "urgent"',
        comments: "Overlaps\nrelease",
      },
    ]).split(/\n(?=8,)/);
    expect(row).toBe('8,Casual,2026-12-05,2026-12-05,Half day (first half),rejected,,"Doctor, ""urgent""","Overlaps\nrelease"');
  });

  it("returns only the header for no requests", () => {
    expect(myLeaveRequestsCsv([])).toBe("Leave ID,Leave type,Start,End,Days,Status,Submitted,Reason,Reviewer comment");
  });
});
