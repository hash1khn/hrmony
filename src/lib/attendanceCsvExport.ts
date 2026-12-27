import { apiClient } from "@/lib/api";
import { formatAttendanceUserRole } from "@/lib/attendanceScope";
import type { Attendance, AttendanceQueryDto } from "@/types/attendance.types";
import { locationNote } from "./utils";

export const ATTENDANCE_EXPORT_PAGE_SIZE = 500;
export const ATTENDANCE_EXPORT_MAX_ROWS = 20000;
export const ATTENDANCE_EXPORT_CHANGED_MESSAGE = "The attendance list changed during the export. Try again.";

export class AttendanceExportTooLargeError extends Error {
  constructor(public readonly total: number) {
    super(`${total} records match the date range and filters, before the search box is applied. Narrow the date range and try again`);
    this.name = "AttendanceExportTooLargeError";
  }
}

interface AttendanceExportPage {
  items: Attendance[];
  pagination: { total: number; pages: number };
}

type AttendancePageFetcher = (query: AttendanceQueryDto) => Promise<AttendanceExportPage>;

interface AttendanceListPagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export function unwrapAttendanceResponse(
  response: { data?: unknown } | undefined,
): { items: Attendance[]; pagination?: AttendanceListPagination } | undefined {
  const payload = response?.data as
    | { items?: Attendance[]; data?: Attendance[]; pagination?: AttendanceListPagination }
    | undefined;
  if (!payload) return undefined;
  const items = (Array.isArray(payload.items) && payload.items) || (Array.isArray(payload.data) && payload.data) || [];
  return { items, pagination: payload.pagination };
}

export async function fetchAttendanceExportPage(query: AttendanceQueryDto): Promise<AttendanceExportPage> {
  const payload = unwrapAttendanceResponse(await apiClient.getAttendances(query));
  if (!payload?.pagination || typeof payload.pagination.total !== "number") {
    throw new Error("The attendance service returned an unexpected response.");
  }
  return { items: payload.items, pagination: { total: payload.pagination.total, pages: payload.pagination.pages ?? 0 } };
}

export async function fetchAllAttendances(
  query: AttendanceQueryDto,
  fetchPage: AttendancePageFetcher,
): Promise<Attendance[]> {
  const base = { ...query, limit: ATTENDANCE_EXPORT_PAGE_SIZE };
  const first = await fetchPage({ ...base, page: 1 });
  const { total, pages } = first.pagination;
  if (total > ATTENDANCE_EXPORT_MAX_ROWS) throw new AttendanceExportTooLargeError(total);
  const rows = [...first.items];
  for (let page = 2; page <= pages; page++) {
    rows.push(...(await fetchPage({ ...base, page })).items);
  }
  if (rows.length !== total || new Set(rows.map((r) => r.id)).size !== total) {
    throw new Error(ATTENDANCE_EXPORT_CHANGED_MESSAGE);
  }
  return rows;
}

export function exportErrorMessage(err: unknown): string {
  return `${(err instanceof Error ? err.message : "Unknown error").replace(/\.$/, "")}. Nothing was downloaded.`;
}

export function matchesSearch(record: Attendance, term: string): boolean {
  if (!term) return true;
  const employee = record.employees?.users_employees_user_idTousers;
  if (!employee) return false;
  const needle = term.toLowerCase();
  const name = `${employee.first_name} ${employee.last_name}`.toLowerCase();
  const email = employee.email?.toLowerCase() || "";
  return name.includes(needle) || email.includes(needle);
}

export const formatClock = (value: string | null) =>
  value ? new Date(value).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }) : "-";

export const formatHours = (checkIn: string | null, checkOut: string | null) => {
  if (!checkIn || !checkOut) return "0h 0m";
  const diffMs = new Date(checkOut).getTime() - new Date(checkIn).getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
};

const csvCell = (value: string) => `"${value.replace(/"/g, '""')}"`;

export function attendanceCsv(
  rows: Attendance[],
  options: { departmentName: (departmentId: number | null | undefined) => string; includeLocation: boolean },
): string {
  const headers = ["Employee", "Account role", "Department", "Date", "Check In", "Check Out", "Hours", "Status", "Late Minutes"];
  if (options.includeLocation) headers.push("Location");
  const lines = rows.map((record) => {
    const employee = record.employees?.users_employees_user_idTousers;
    const cells = [
      employee ? `${employee.first_name} ${employee.last_name}` : "Unknown",
      formatAttendanceUserRole(employee?.role),
      options.departmentName(record.employees?.department_id),
      new Date(record.date).toLocaleDateString(undefined, { timeZone: "UTC" }),
      formatClock(record.check_in_time),
      formatClock(record.check_out_time),
      formatHours(record.check_in_time, record.check_out_time),
      record.status || "-",
      String(record.late_minutes ?? 0),
    ];
    if (options.includeLocation) cells.push(locationNote(record.notes) ?? "");
    return cells.map(csvCell).join(",");
  });
  return [headers.map(csvCell).join(","), ...lines].join("\n");
}

export function downloadCsv(filename: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

interface AttendanceExportRequest {
  query: AttendanceQueryDto;
  searchTerm: string;
  filename: string;
  departmentName: (departmentId: number | null | undefined) => string;
  includeLocation: boolean;
}

interface AttendanceExportDeps {
  fetchPage: AttendancePageFetcher;
  download: (filename: string, csv: string) => void;
  notify: (toast: { title: string; description?: string; variant?: "destructive" }) => void;
  isMounted: () => boolean;
}

export async function exportAttendances(request: AttendanceExportRequest, deps: AttendanceExportDeps): Promise<void> {
  try {
    const all = await fetchAllAttendances(request.query, deps.fetchPage);
    if (!deps.isMounted()) return;
    const rows = all.filter((r) => matchesSearch(r, request.searchTerm));
    if (rows.length === 0) {
      deps.notify({ title: "No attendance records to export" });
      return;
    }
    deps.download(
      request.filename,
      attendanceCsv(rows, { departmentName: request.departmentName, includeLocation: request.includeLocation }),
    );
    deps.notify({ title: `Exported ${rows.length} attendance records` });
  } catch (err) {
    if (!deps.isMounted()) return;
    deps.notify({ title: "Export failed", description: exportErrorMessage(err), variant: "destructive" });
  }
}
