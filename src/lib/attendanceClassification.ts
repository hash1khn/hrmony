import { AttendanceStatus, type Attendance } from "@/types/attendance.types";

export type RosterLookupEntry = {
  userId: number;
  departmentId: number;
  /** Employees table PK when it differs from `userId`; matches `Attendance.employee_id` in some APIs. */
  employeeRecordId?: number;
};

export type TodayAttendanceLookup = {
  byUserId: Map<number, Attendance[]>;
  byEmployeePk: Map<number, Attendance[]>;
};

export function buildTodayAttendanceLookupMaps(todayRows: Attendance[]): TodayAttendanceLookup {
  const byUserId = new Map<number, Attendance[]>();
  const byEmployeePk = new Map<number, Attendance[]>();
  for (const a of todayRows) {
    const uid = a.employees?.users_employees_user_idTousers?.id;
    if (uid != null && Number.isFinite(uid)) {
      const list = byUserId.get(uid) ?? [];
      list.push(a);
      byUserId.set(uid, list);
    }
    const pk = a.employee_id;
    if (pk != null && Number.isFinite(pk)) {
      const list2 = byEmployeePk.get(pk) ?? [];
      list2.push(a);
      byEmployeePk.set(pk, list2);
    }
  }
  return { byUserId, byEmployeePk };
}

export function attendanceRowsForRosterEntry(
  entry: RosterLookupEntry,
  lookup: TodayAttendanceLookup,
): Attendance[] {
  const seen = new Set<number>();
  const out: Attendance[] = [];
  const push = (rows?: Attendance[]) => {
    for (const r of rows ?? []) {
      if (seen.has(r.id)) continue;
      seen.add(r.id);
      out.push(r);
    }
  };
  push(lookup.byUserId.get(entry.userId));
  if (entry.employeeRecordId != null) {
    push(lookup.byEmployeePk.get(entry.employeeRecordId));
  } else {
    // When raw.user_id was absent in the API response, userId was set to the employee
    // table PK (raw.id). In that case also try matching via byEmployeePk so synthetic
    // rows from mergeMyTeamIntoTodayRows (which carry employee_id = employee PK) are found.
    push(lookup.byEmployeePk.get(entry.userId));
  }
  return out;
}

/** Normalize API / Prisma enum quirks (spacing, casing). */
export function normAttendanceStatus(status: unknown): string {
  return String(status ?? "").trim().toLowerCase().replace(/\s+/g, "_");
}

export function classifyTodayForEmployee(rows: Attendance[]): "present" | "leave" | "absent" {
  if (rows.length === 0) return "absent";
  if (rows.some((a) => normAttendanceStatus(a.status) === AttendanceStatus.ON_LEAVE)) {
    return "leave";
  }
  const statuses = rows.map((a) => normAttendanceStatus(a.status));
  if (statuses.some((s) => s === AttendanceStatus.ABSENT)) {
    return "absent";
  }
  if (rows.some((a) => a.check_in_time)) {
    return "present";
  }
  if (
    statuses.some((s) =>
      [AttendanceStatus.PRESENT, AttendanceStatus.LATE, AttendanceStatus.HALF_DAY].includes(s as AttendanceStatus),
    )
  ) {
    return "present";
  }
  if (statuses.some((s) => s === AttendanceStatus.HOLIDAY || s === AttendanceStatus.WEEKEND)) {
    return "present";
  }
  return "absent";
}
