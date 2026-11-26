import type { Attendance } from "@/types/attendance.types";
import {
  type RosterLookupEntry,
  buildTodayAttendanceLookupMaps,
  attendanceRowsForRosterEntry,
  classifyTodayForEmployee,
} from "@/lib/attendanceClassification";

export type DepartmentDayRollup = {
  departmentId: number;
  name: string;
  present: number;
  absent: number;
  leave: number;
  total: number;
};

/**
 * Per-department counts for "today": roster members (employed/probation from search) plus any
 * same-day attendance rows in that department not already attributed to a roster person
 * (e.g. HR-scoped search omits someone admin still sees in attendance).
 */
export function computeDepartmentDayRollup(
  departments: { id: number; name: string }[],
  roster: RosterLookupEntry[],
  todayRows: Attendance[],
): DepartmentDayRollup[] {
  const lookup = buildTodayAttendanceLookupMaps(todayRows);
  const deptIds = new Set<number>();
  departments.forEach((d) => deptIds.add(d.id));
  roster.forEach((r) => deptIds.add(r.departmentId));
  todayRows.forEach((a) => {
    const id = a.employees?.department_id;
    if (id != null) deptIds.add(id);
  });

  const nameOf = (id: number) => departments.find((d) => d.id === id)?.name ?? `Dept #${id}`;

  const out: DepartmentDayRollup[] = [];

  for (const deptId of deptIds) {
    const rosterInDept = roster.filter((r) => r.departmentId === deptId);
    const inDeptToday = todayRows.filter((a) => a.employees?.department_id === deptId);
    if (rosterInDept.length === 0 && inDeptToday.length === 0) continue;

    let present = 0;
    let absent = 0;
    let leave = 0;
    const usedRowIds = new Set<number>();

    for (const entry of rosterInDept) {
      const rows = attendanceRowsForRosterEntry(entry, lookup);
      rows.forEach((r) => usedRowIds.add(r.id));
      const c = classifyTodayForEmployee(rows);
      if (c === "present") present += 1;
      else if (c === "leave") leave += 1;
      else absent += 1;
    }

    const extras = inDeptToday.filter((a) => !usedRowIds.has(a.id));
    const groups = new Map<string, Attendance[]>();
    for (const a of extras) {
      const uid = a.employees?.users_employees_user_idTousers?.id;
      const key = uid != null && Number.isFinite(uid) ? `u:${uid}` : `e:${a.employee_id}`;
      const list = groups.get(key) ?? [];
      list.push(a);
      groups.set(key, list);
    }
    for (const rows of groups.values()) {
      const c = classifyTodayForEmployee(rows);
      if (c === "present") present += 1;
      else if (c === "leave") leave += 1;
      else absent += 1;
    }

    const total = present + absent + leave;
    if (total === 0) continue;

    out.push({
      departmentId: deptId,
      name: nameOf(deptId),
      present,
      absent,
      leave,
      total,
    });
  }

  return out.sort((a, b) => a.name.localeCompare(b.name));
}
