import { AttendanceStatus, type Attendance } from "@/types/attendance.types";

/** Shape returned by GET /attendance/my-team */
export interface MyTeamAttendanceMember {
  employee_id: number;
  name: string;
  department: string | null | { name?: string };
  position?: string | null;
  attendance: {
    status: string | null;
    check_in_time: string | null;
    check_out_time: string | null;
    late_minutes: number | null;
    notes: string | null;
  } | null;
}

function resolveDepartmentId(
  department: string | null | undefined | { name?: string },
  departments: { id: number; name: string }[],
): number | undefined {
  const raw =
    typeof department === "object" && department !== null && "name" in department
      ? String(department.name ?? "")
      : String(department ?? "");
  if (!raw?.trim()) return undefined;
  const t = raw.trim().toLowerCase();
  return departments.find((d) => d.name.trim().toLowerCase() === t)?.id;
}

function normStatus(s: string | null | undefined): string {
  return String(s ?? "").trim().toLowerCase().replace(/\s+/g, "_");
}

/** Map API status string to AttendanceStatus enum value */
function mapTeamStatus(status: string | null | undefined): AttendanceStatus {
  const s = normStatus(status);
  const values = Object.values(AttendanceStatus) as string[];
  if (values.includes(s)) return s as AttendanceStatus;
  return AttendanceStatus.ABSENT;
}

/**
 * Adds synthetic today rows from /attendance/my-team for employees missing from Redux
 * (HR-scoped /attendance list often omits people admin still sees).
 */
export function mergeMyTeamIntoTodayRows(
  todayRows: Attendance[],
  myTeamMembers: MyTeamAttendanceMember[],
  departments: { id: number; name: string }[],
  todayStr: string,
): Attendance[] {
  if (!myTeamMembers.length) return todayRows;

  const covered = new Set<number>();
  for (const a of todayRows) {
    if (a.employee_id != null) covered.add(a.employee_id);
  }

  const extras: Attendance[] = [];
  for (const m of myTeamMembers) {
    if (covered.has(m.employee_id)) continue;
    const department_id = resolveDepartmentId(m.department, departments);
    if (department_id == null) continue;

    const att = m.attendance;
    const status = att?.status ? mapTeamStatus(att.status) : AttendanceStatus.ABSENT;

    extras.push({
      id: -1_000_000_000 - Math.abs(m.employee_id),
      employee_id: m.employee_id,
      date: todayStr,
      check_in_time: att?.check_in_time ?? null,
      check_out_time: att?.check_out_time ?? null,
      status,
      late_minutes: att?.late_minutes ?? 0,
      notes: att?.notes ?? null,
      employees: {
        department_id,
      },
    });
  }

  if (extras.length === 0) return todayRows;
  return [...todayRows, ...extras];
}
