import type { HrLeaveRequestRow } from "@/types/leave.types";
import { halfDayLabel, leaveRowDays } from "@/lib/leaveHalfDay";

function csvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function downloadLeaveRequestRowCsv(row: HrLeaveRequestRow) {
  const headers = [
    "Leave ID",
    "Employee ref",
    "Name",
    "Contact",
    "Department",
    "Position",
    "Manager",
    "Leave type",
    "Start",
    "End",
    "Days",
    "Status",
    "Submitted",
    "Reason",
  ];
  const values = [
    String(row.id),
    row.employeeId,
    row.name,
    row.contact,
    row.department,
    row.position,
    row.manager,
    row.leaveType,
    row.startDate,
    row.endDate,
    String(row.totalDays),
    row.status,
    row.submittedDate,
    row.reason,
  ];
  const line = `${headers.map(csvCell).join(",")}\n${values.map(csvCell).join(",")}`;
  const blob = new Blob([line], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `leave-request-${row.id}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/** The fields of an employee's own leave request that the export reads. */
export interface MyLeaveRequestCsvRow {
  id: number;
  leave_types?: { name?: string | null } | null;
  start_date?: string | null;
  end_date?: string | null;
  days_taken?: number | string | null;
  half_day_session?: unknown;
  status?: string | null;
  created_at?: string | null;
  reason?: string | null;
  comments?: string | null;
}

const dateOnly = (value?: string | null) => (value ? String(value).slice(0, 10) : "");

/** GET /leaves/my sends dates without a day count. */
const daysFromDates = (r: MyLeaveRequestCsvRow) =>
  r.start_date && r.end_date ? leaveRowDays(dateOnly(r.start_date), dateOnly(r.end_date), null) : "";

/** Builds the CSV for an employee's own leave requests (one row per request). */
export function myLeaveRequestsCsv(rows: MyLeaveRequestCsvRow[]): string {
  const headers = ["Leave ID", "Leave type", "Start", "End", "Days", "Status", "Submitted", "Reason", "Reviewer comment"];
  const lines = rows.map((r) =>
    [
      String(r.id),
      r.leave_types?.name ?? "",
      dateOnly(r.start_date),
      dateOnly(r.end_date),
      halfDayLabel(r.half_day_session) ?? String(r.days_taken ?? daysFromDates(r)),
      r.status ?? "",
      dateOnly(r.created_at),
      r.reason ?? "",
      r.comments ?? "",
    ]
      .map(csvCell)
      .join(","),
  );
  return [headers.map(csvCell).join(","), ...lines].join("\n");
}

export function downloadMyLeaveRequestsCsv(rows: MyLeaveRequestCsvRow[]) {
  const blob = new Blob([myLeaveRequestsCsv(rows)], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `my-leave-requests-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
