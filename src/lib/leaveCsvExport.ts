import type { HrLeaveRequestRow } from "@/types/leave.types";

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
