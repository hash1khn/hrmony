export const ORG_WIDE_SHIFT = "Organization-wide";

interface NamedDepartment {
  id: number;
  name: string;
}

interface ShiftDepartmentRef {
  department_id?: number | null;
  departments?: { name: string } | null;
}

/** The department a shift shows in the form; a shift without one covers the whole organization. */
export const shiftDepartmentName = (shift: ShiftDepartmentRef, departments: NamedDepartment[]) =>
  shift.department_id == null
    ? ORG_WIDE_SHIFT
    : shift.departments?.name ?? departments.find((d) => d.id === shift.department_id)?.name ?? "Unknown";

/** The department_id to save for the form's choice: null keeps the shift organization-wide. */
export const shiftDepartmentId = (name: string, departments: NamedDepartment[]): number | null => {
  if (name === ORG_WIDE_SHIFT) return null;
  const department = departments.find((d) => d.name === name);
  if (!department) throw new Error("Department not found");
  return department.id;
};
