import { describe, expect, it, vi } from "vitest";
import {
  buildMonthGrid,
  collectPages,
  gridRange,
  halfDayChipLabel,
  holidaysByDay,
  leavesByDay,
  mergeCalendarLeaves,
  shiftMonth,
  shouldFetchOwnLeave,
  statusTone,
  toCalendarLeave,
  truncationNote,
  type CalendarLeave,
} from "./leaveCalendar";
import { Clock3 } from "lucide-react";

const TONES = {
  success: { className: "border-green-200 bg-green-50 text-green-800" },
  warning: { className: "border-amber-200 bg-amber-50 text-amber-900", icon: Clock3 },
  danger: { className: "border-red-200 bg-red-50 text-red-800" },
  neutral: { className: "border-gray-200 bg-gray-50 text-gray-700" },
};

const flat = (weeks: string[][]) => weeks.flat();

const leave = (over: Partial<CalendarLeave> = {}): CalendarLeave => ({
  id: 1,
  startDate: "2026-11-30",
  endDate: "2026-12-02",
  status: "approved",
  leaveTypeId: 1,
  leaveType: "Annual",
  employeeName: "Test Person",
  halfDaySession: null,
  ...over,
});

describe("buildMonthGrid", () => {
  it("pads a 31-day month starting on Sunday with a trailing week", () => {
    const weeks = buildMonthGrid(2026, 3);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks[0][0]).toBe("2026-03-01");
    expect(weeks).toHaveLength(5);
    expect(weeks[4][6]).toBe("2026-04-04");
  });

  it("includes leading days from the previous month", () => {
    const weeks = buildMonthGrid(2026, 12);
    expect(weeks[0][0]).toBe("2026-11-29");
    expect(weeks[0][2]).toBe("2026-12-01");
    expect(flat(weeks).at(-1)).toBe("2027-01-02");
  });

  it("handles a four-week February", () => {
    const weeks = buildMonthGrid(2026, 2);
    expect(weeks).toHaveLength(4);
    expect(weeks[0][0]).toBe("2026-02-01");
    expect(weeks[3][6]).toBe("2026-02-28");
  });

  it("handles a leap February", () => {
    expect(flat(buildMonthGrid(2028, 2))).toContain("2028-02-29");
  });

  it("has no duplicate or skipped days", () => {
    const days = flat(buildMonthGrid(2026, 10));
    expect(new Set(days).size).toBe(days.length);
    for (let i = 1; i < days.length; i++) {
      const prev = Date.parse(`${days[i - 1]}T00:00:00Z`);
      expect(Date.parse(`${days[i]}T00:00:00Z`) - prev).toBe(86400000);
    }
  });
});

describe("gridRange and shiftMonth", () => {
  it("returns the first and last visible day", () => {
    expect(gridRange(2026, 12)).toEqual({ from: "2026-11-29", to: "2027-01-02" });
  });

  it("rolls over year boundaries", () => {
    expect(shiftMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth(2026, 1, -1)).toEqual({ year: 2025, month: 12 });
    expect(shiftMonth(2026, 5, 0)).toEqual({ year: 2026, month: 5 });
  });
});

describe("leavesByDay", () => {
  const days = flat(buildMonthGrid(2026, 12));

  it("places a leave on every day it covers, across a month boundary", () => {
    const map = leavesByDay([leave()], days);
    expect(Object.keys(map).sort()).toEqual(["2026-11-30", "2026-12-01", "2026-12-02"]);
  });

  it("clips a leave that extends beyond the grid", () => {
    const map = leavesByDay([leave({ startDate: "2026-12-30", endDate: "2027-02-10" })], days);
    expect(Object.keys(map).sort()).toEqual(["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"]);
  });

  it("ignores a leave outside the grid and one with a bad range", () => {
    expect(leavesByDay([leave({ startDate: "2026-06-01", endDate: "2026-06-03" })], days)).toEqual({});
    expect(leavesByDay([leave({ startDate: "2026-12-05", endDate: "2026-12-01" })], days)).toEqual({});
  });

  it("shows a half day only on its start day", () => {
    const map = leavesByDay(
      [leave({ startDate: "2026-12-10", endDate: "2026-12-12", halfDaySession: "second_half" })],
      days
    );
    expect(Object.keys(map)).toEqual(["2026-12-10"]);
  });

  it("keeps the order of the input within a day", () => {
    const map = leavesByDay([leave({ id: 2 }), leave({ id: 3 })], days);
    expect(map["2026-12-01"].map((l) => l.id)).toEqual([2, 3]);
  });
});

describe("toCalendarLeave", () => {
  it("reads the date prefix, never shifting the day", () => {
    const row = toCalendarLeave({
      id: 7,
      employee_id: 3,
      start_date: "2026-12-01T00:00:00.000Z",
      end_date: "2026-12-03T00:00:00.000Z",
      status: "Pending",
      half_day_session: null,
      leave_types: { id: 4, name: "Sick" },
      employees: {
        departments: { name: "Ops" },
        users_employees_user_idTousers: { first_name: "Ann", last_name: "Lee" },
      },
    });
    expect(row).toMatchObject({
      id: 7,
      startDate: "2026-12-01",
      endDate: "2026-12-03",
      status: "pending",
      leaveTypeId: 4,
      leaveType: "Sick",
      employeeName: "Ann Lee",
      halfDaySession: null,
    });
  });

  it("returns null without an id or valid dates", () => {
    expect(toCalendarLeave(null)).toBeNull();
    expect(toCalendarLeave({ id: 1, start_date: "x", end_date: "y" })).toBeNull();
  });

  it("returns null when the id is missing or null", () => {
    const dates = { start_date: "2026-12-01", end_date: "2026-12-01", status: "approved" };
    expect(toCalendarLeave({ ...dates })).toBeNull();
    expect(toCalendarLeave({ ...dates, id: null })).toBeNull();
  });

  it("returns null when the status is missing or blank", () => {
    const base = { id: 1, start_date: "2026-12-01", end_date: "2026-12-01" };
    expect(toCalendarLeave({ ...base })).toBeNull();
    expect(toCalendarLeave({ ...base, status: "  " })).toBeNull();
    expect(toCalendarLeave({ ...base, status: null })).toBeNull();
  });

  it("keeps a half day session", () => {
    const row = toCalendarLeave({
      id: 1,
      start_date: "2026-12-01",
      end_date: "2026-12-01",
      status: "approved",
      half_day_session: "first_half",
    });
    expect(row?.halfDaySession).toBe("first_half");
    expect(row?.employeeName).toBe("Unknown");
  });
});

describe("holidaysByDay", () => {
  const days = flat(buildMonthGrid(2026, 12));

  it("expands a multi-day holiday range", () => {
    const map = holidaysByDay(
      [{ id: "h1", type: "holiday", title: "Break", startDate: "2026-12-24", endDate: "2026-12-26" }],
      days
    );
    expect(Object.keys(map).sort()).toEqual(["2026-12-24", "2026-12-25", "2026-12-26"]);
    expect(map["2026-12-25"][0].title).toBe("Break");
  });

  it("treats a missing end as a single day and reads ISO prefixes", () => {
    const map = holidaysByDay(
      [{ id: "h2", type: "holiday", title: "Day", startDate: "2026-12-25T00:00:00.000Z", endDate: null }],
      days
    );
    expect(Object.keys(map)).toEqual(["2026-12-25"]);
  });

  it("skips non holiday items", () => {
    const map = holidaysByDay(
      [{ id: "b1", type: "birthday", title: "B", startDate: "2026-12-25" }],
      days
    );
    expect(map).toEqual({});
  });
});

describe("statusTone", () => {
  it("maps statuses to the badge tone classes", () => {
    expect(statusTone("pending").className).toBe(TONES.warning.className);
    expect(statusTone("approved").className).toBe(TONES.success.className);
    expect(statusTone("rejected").className).toBe(TONES.danger.className);
    expect(statusTone("cancelled").className).toBe(TONES.neutral.className);
    expect(statusTone("weird").className).toBe(TONES.neutral.className);
  });

  it("normalises keys the same way StatusBadge does", () => {
    expect(statusTone("in review").className).toBe(TONES.warning.className);
    expect(statusTone("In-Review").className).toBe(TONES.warning.className);
    expect(statusTone("in review").icon).toBe(TONES.warning.icon);
  });

  it("returns only the class and icon", () => {
    expect(Object.keys(statusTone("pending")).sort()).toEqual(["className", "icon"]);
  });

  it("gives each tone a distinct class", () => {
    const classes = ["pending", "approved", "rejected", "cancelled"].map((s) => statusTone(s).className);
    expect(new Set(classes).size).toBe(4);
  });
});

describe("status markers", () => {
  it("gives every leave status its own icon", () => {
    const icons = ["pending", "approved", "rejected", "cancelled"].map((s) => statusTone(s).icon);
    expect(new Set(icons).size).toBe(4);
  });
});

describe("collectPages", () => {
  const page = (ids: number[], hasNext: boolean) => ({ items: ids.map((id) => ({ id })), hasNext });

  it("stops when hasNext is false", async () => {
    const calls: number[] = [];
    const result = await collectPages(async (n) => {
      calls.push(n);
      return page([n], n < 3);
    }, 10);
    expect(calls).toEqual([1, 2, 3]);
    expect(result.items.map((i) => i.id)).toEqual([1, 2, 3]);
    expect(result.truncated).toBe(false);
  });

  it("caps at the page limit and reports truncation", async () => {
    const calls: number[] = [];
    const result = await collectPages(async (n) => {
      calls.push(n);
      return page([n], true);
    }, 10);
    expect(calls).toHaveLength(10);
    expect(result.items).toHaveLength(10);
    expect(result.truncated).toBe(true);
  });

  it("is not truncated when the last allowed page has no next", async () => {
    const result = await collectPages(async (n) => page([n], n < 10), 10);
    expect(result.items).toHaveLength(10);
    expect(result.truncated).toBe(false);
  });

  it("dedupes by id across pages", async () => {
    const result = await collectPages(async (n) => (n === 1 ? page([1, 2], true) : page([2, 3], false)), 10);
    expect(result.items.map((i) => i.id)).toEqual([1, 2, 3]);
  });

  it("stops fetching once cancelled", async () => {
    let cancelled = false;
    const calls: number[] = [];
    await collectPages(
      async (n) => {
        calls.push(n);
        cancelled = true;
        return page([n], true);
      },
      10,
      () => cancelled
    );
    expect(calls).toEqual([1]);
  });
});

describe("mergeCalendarLeaves", () => {
  it("dedupes by id with the primary list winning", () => {
    const merged = mergeCalendarLeaves(
      [leave({ id: 1, employeeName: "Primary" })],
      [leave({ id: 1, employeeName: "Own" }), leave({ id: 2 })],
      null
    );
    expect(merged.map((l) => l.id)).toEqual([1, 2]);
    expect(merged[0].employeeName).toBe("Primary");
  });

  it("applies the leave type filter to own leave only", () => {
    const merged = mergeCalendarLeaves(
      [leave({ id: 1, leaveTypeId: 5 })],
      [leave({ id: 2, leaveTypeId: 4 }), leave({ id: 3, leaveTypeId: 5 }), leave({ id: 4, leaveTypeId: null })],
      5
    );
    expect(merged.map((l) => l.id)).toEqual([1, 3]);
  });

  it("keeps all own leave when no type filter is set", () => {
    const merged = mergeCalendarLeaves([], [leave({ id: 2, leaveTypeId: 4 }), leave({ id: 3, leaveTypeId: null })], null);
    expect(merged.map((l) => l.id)).toEqual([2, 3]);
  });
});

describe("halfDayChipLabel", () => {
  it("labels sessions and returns null otherwise", () => {
    expect(halfDayChipLabel("first_half")).toBe("½ AM");
    expect(halfDayChipLabel("second_half")).toBe("½ PM");
    expect(halfDayChipLabel(null)).toBeNull();
  });
});

describe("shouldFetchOwnLeave", () => {
  it("fetches only when own leave is included and no department is selected", () => {
    expect(shouldFetchOwnLeave(true, "all")).toBe(true);
    expect(shouldFetchOwnLeave(true, "12")).toBe(false);
    expect(shouldFetchOwnLeave(false, "all")).toBe(false);
    expect(shouldFetchOwnLeave(false, "12")).toBe(false);
  });
});

describe("truncationNote", () => {
  it("states the real cap for a single list", () => {
    expect(truncationNote(1000, false)).toBe(
      "Showing the first 1000 leave requests. Narrow the filters to see the rest."
    );
  });

  it("does not claim a cap when two lists are merged", () => {
    const note = truncationNote(1000, true);
    expect(note).toBe("Some leave may be missing. Narrow the filters to see the rest.");
    expect(note).not.toContain("1000");
  });
});

describe("day keys in a non-UTC zone", () => {
  const localParts: (keyof Date)[] = ["getFullYear", "getMonth", "getDate", "getDay", "getHours"];
  const utcOf: Record<string, keyof Date> = {
    getFullYear: "getUTCFullYear",
    getMonth: "getUTCMonth",
    getDate: "getUTCDate",
    getDay: "getUTCDay",
    getHours: "getUTCHours",
  };

  function inZone(offsetMinutes: number, run: () => void) {
    const shifted = (date: Date) => new Date(date.getTime() + offsetMinutes * 60000);
    const spies = localParts.map((name) =>
      vi.spyOn(Date.prototype, name as "getDate").mockImplementation(function (this: Date) {
        return (shifted(this)[utcOf[name as string]] as () => number)();
      })
    );
    spies.push(vi.spyOn(Date.prototype, "getTimezoneOffset").mockImplementation(() => -offsetMinutes));
    try {
      run();
    } finally {
      spies.forEach((spy) => spy.mockRestore());
    }
  }

  it.each([840, -660, 330])("builds the same grid and range with the local zone offset by %d minutes", (offset) => {
    const expected = buildMonthGrid(2026, 12);
    inZone(offset, () => {
      expect(buildMonthGrid(2026, 12)).toEqual(expected);
      expect(gridRange(2026, 12)).toEqual({ from: "2026-11-29", to: "2027-01-02" });
      const map = leavesByDay([leave({ startDate: "2026-12-30", endDate: "2027-01-01" })], expected.flat());
      expect(Object.keys(map).sort()).toEqual(["2026-12-30", "2026-12-31", "2027-01-01"]);
    });
  });

  it("really shifts the local getters inside the helper", () => {
    const noon = new Date(Date.UTC(2026, 11, 31, 20, 0));
    inZone(840, () => {
      expect(noon.getDate()).toBe(1);
      expect(noon.getMonth()).toBe(0);
    });
    expect(noon.getUTCDate()).toBe(31);
  });
});
