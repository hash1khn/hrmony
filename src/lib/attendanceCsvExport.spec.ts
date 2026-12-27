import { describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api";
import {
  ATTENDANCE_EXPORT_CHANGED_MESSAGE,
  ATTENDANCE_EXPORT_MAX_ROWS,
  ATTENDANCE_EXPORT_PAGE_SIZE,
  AttendanceExportTooLargeError,
  attendanceCsv,
  exportErrorMessage,
  fetchAllAttendances,
  fetchAttendanceExportPage,
  matchesSearch,
} from "./attendanceCsvExport";
import type { Attendance, AttendanceQueryDto } from "@/types/attendance.types";

function makeRow(id: number, overrides: Record<string, unknown> = {}): Attendance {
  return {
    id,
    employee_id: id,
    date: "2026-11-05T00:00:00.000Z",
    check_in_time: null,
    check_out_time: null,
    status: "present",
    late_minutes: 0,
    overtime_minutes: 0,
    overtime_status: null,
    notes: null,
    employees: {
      department_id: 4,
      users_employees_user_idTousers: {
        first_name: "Test",
        last_name: `Person ${id}`,
        email: `person${id}@example.test`,
        role: "employee",
      },
    },
    ...overrides,
  } as unknown as Attendance;
}

function makeServer(total: number, size = ATTENDANCE_EXPORT_PAGE_SIZE) {
  const all = Array.from({ length: total }, (_, i) => makeRow(total - i));
  const pages = Math.ceil(total / size);
  return vi.fn(async (q: AttendanceQueryDto) => {
    const page = q.page ?? 1;
    const items = all.slice((page - 1) * size, page * size);
    return { items, pagination: { total, pages } };
  });
}

const filters: AttendanceQueryDto = {
  department_id: 2,
  status: "late" as AttendanceQueryDto["status"],
  employee_id: 9,
  shift_id: 3,
  overtime_status: "pending" as AttendanceQueryDto["overtime_status"],
  from: "2026-11-01",
  to: "2026-11-30",
};

describe("fetchAllAttendances", () => {
  it("collects every row across three pages (AC-001)", async () => {
    const fetchPage = makeServer(1096);
    const rows = await fetchAllAttendances(filters, fetchPage);
    expect(rows).toHaveLength(1096);
    expect(new Set(rows.map((r) => r.id)).size).toBe(1096);
    expect(fetchPage).toHaveBeenCalledTimes(3);
  });

  it("sends the same filters with limit 500 and page 1..n on each request (AC-002)", async () => {
    const fetchPage = makeServer(1096);
    await fetchAllAttendances({ ...filters, page: 7, limit: 20 }, fetchPage);
    const queries = fetchPage.mock.calls.map((c) => c[0]);
    expect(queries).toEqual([1, 2, 3].map((page) => ({ ...filters, page, limit: 500 })));
  });

  it("fails and returns nothing when a later page throws (AC-004)", async () => {
    const server = makeServer(1096);
    const fetchPage = vi.fn(async (q: AttendanceQueryDto) => {
      if (q.page === 2) throw new Error("boom");
      return server(q);
    });
    await expect(fetchAllAttendances(filters, fetchPage)).rejects.toThrow("boom");
  });

  it("fails when the collected rows do not match pagination.total (AC-004)", async () => {
    const server = makeServer(1096);
    const fetchPage = vi.fn(async (q: AttendanceQueryDto) => {
      const r = await server(q);
      return q.page === 3 ? { ...r, items: r.items.slice(1) } : r;
    });
    await expect(fetchAllAttendances(filters, fetchPage)).rejects.toThrow(
      "The attendance list changed during the export. Try again.",
    );
  });

  it("fails when an id repeats across pages even if the count matches (AC-004)", async () => {
    const server = makeServer(1096);
    const fetchPage = vi.fn(async (q: AttendanceQueryDto) => {
      const r = await server(q);
      if (q.page === 2) {
        const items = [...r.items];
        items[0] = makeRow(1096);
        return { ...r, items };
      }
      return r;
    });
    await expect(fetchAllAttendances(filters, fetchPage)).rejects.toThrow(
      "The attendance list changed during the export. Try again.",
    );
  });

  it("stops after page 1 when total exceeds the cap (AC-005)", async () => {
    const fetchPage = vi.fn(async () => ({
      items: [makeRow(1)],
      pagination: { total: ATTENDANCE_EXPORT_MAX_ROWS + 1, pages: 41 },
    }));
    await expect(fetchAllAttendances(filters, fetchPage)).rejects.toBeInstanceOf(
      AttendanceExportTooLargeError,
    );
    expect(fetchPage).toHaveBeenCalledTimes(1);
  });

  it("returns no rows for an empty result with a single request (AC-010)", async () => {
    const fetchPage = vi.fn(async () => ({ items: [], pagination: { total: 0, pages: 0 } }));
    await expect(fetchAllAttendances(filters, fetchPage)).resolves.toEqual([]);
    expect(fetchPage).toHaveBeenCalledTimes(1);
  });
});

describe("fetchAttendanceExportPage", () => {
  const unexpected = "The attendance service returned an unexpected response.";

  it("throws when the payload or its pagination is missing", async () => {
    const spy = vi.spyOn(apiClient, "getAttendances");
    spy.mockResolvedValueOnce({ data: undefined } as never);
    await expect(fetchAttendanceExportPage({})).rejects.toThrow(unexpected);
    spy.mockResolvedValueOnce({ data: { items: [] } } as never);
    await expect(fetchAttendanceExportPage({})).rejects.toThrow(unexpected);
    spy.mockResolvedValueOnce({ data: { items: [makeRow(1)], pagination: { total: 1, pages: 1 } } } as never);
    await expect(fetchAttendanceExportPage({})).resolves.toMatchObject({ pagination: { total: 1, pages: 1 } });
    spy.mockRestore();
  });
});

describe("exportErrorMessage", () => {
  it("asks to narrow the date range when too large and says nothing was downloaded (AC-004, AC-005)", () => {
    expect(exportErrorMessage(new AttendanceExportTooLargeError(25000))).toBe(
      "25000 records match. Narrow the date range and try again. Nothing was downloaded.",
    );
    expect(exportErrorMessage(new Error("boom"))).toBe("boom. Nothing was downloaded.");
    expect(exportErrorMessage(new Error(ATTENDANCE_EXPORT_CHANGED_MESSAGE))).toBe(
      "The attendance list changed during the export. Try again. Nothing was downloaded.",
    );
    expect(exportErrorMessage("x")).toBe("Unknown error. Nothing was downloaded.");
  });
});

describe("matchesSearch", () => {
  it("matches name or email case-insensitively and everything on an empty term (AC-003)", () => {
    const row = makeRow(12);
    expect(matchesSearch(row, "")).toBe(true);
    expect(matchesSearch(row, "test person 12")).toBe(true);
    expect(matchesSearch(row, "PERSON12@EXAMPLE")).toBe(true);
    expect(matchesSearch(row, "nobody")).toBe(false);
    expect(matchesSearch(makeRow(1, { employees: undefined }), "x")).toBe(false);
  });

  it("filters rows gathered from all pages (AC-003)", async () => {
    const rows = await fetchAllAttendances(filters, makeServer(1096));
    expect(rows.filter((r) => matchesSearch(r, "person 1096"))).toHaveLength(1);
    expect(rows.filter((r) => matchesSearch(r, "person 5"))).not.toHaveLength(0);
  });
});

describe("attendanceCsv", () => {
  const opts = { departmentName: () => "Engineering", includeLocation: true };

  it("escapes quotes, commas and newlines in cells (AC-007)", () => {
    const csv = attendanceCsv([makeRow(1, { notes: 'He said "hi", then\nleft' })], opts);
    expect(csv).toContain('"He said ""hi"", then\nleft"');
  });

  it("quotes every header and cell, even plain values", () => {
    const lines = attendanceCsv([makeRow(1)], { ...opts, includeLocation: false }).split("\n");
    expect(lines[0]).toBe(
      '"Employee","Account role","Department","Date","Check In","Check Out","Hours","Status","Late Minutes"',
    );
    expect(lines[1].startsWith('"Test Person 1","')).toBe(true);
    expect(lines[1].endsWith(',"0"')).toBe(true);
  });

  it("includes a Location column with Office as the fallback when asked (AC-008)", () => {
    const lines = attendanceCsv([makeRow(1)], opts).split("\n");
    expect(lines[0]).toBe(
      '"Employee","Account role","Department","Date","Check In","Check Out","Hours","Status","Late Minutes","Location"',
    );
    expect(lines[1].endsWith(',"Office"')).toBe(true);
  });

  it("has no Location header or cell when includeLocation is false (AC-008)", () => {
    const csv = attendanceCsv([makeRow(1, { notes: "remote" })], { ...opts, includeLocation: false });
    const lines = csv.split("\n");
    expect(lines[0]).toBe(
      '"Employee","Account role","Department","Date","Check In","Check Out","Hours","Status","Late Minutes"',
    );
    expect(csv).not.toContain("Location");
    expect(csv).not.toContain("remote");
    expect(lines[1].split(",")).toHaveLength(9);
  });

  it("writes one data row per record plus the header (AC-001)", () => {
    const rows = Array.from({ length: 1096 }, (_, i) => makeRow(i + 1));
    expect(attendanceCsv(rows, opts).split("\n")).toHaveLength(1097);
  });
});
