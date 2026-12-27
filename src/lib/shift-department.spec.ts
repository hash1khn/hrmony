import { describe, expect, it } from "vitest";
import { ORG_WIDE_SHIFT, shiftDepartmentId, shiftDepartmentName } from "./shift-department";

const departments = [
  { id: 1, name: "Sales" },
  { id: 2, name: "Finance" },
];

describe("shift department", () => {
  it("keeps an organization-wide shift organization-wide when it is edited and saved", () => {
    const name = shiftDepartmentName({ department_id: null, departments: null }, departments);
    expect(name).toBe(ORG_WIDE_SHIFT);
    expect(shiftDepartmentId(name, departments)).toBeNull();
  });

  it("keeps a department shift in its department", () => {
    const name = shiftDepartmentName({ department_id: 2 }, departments);
    expect(name).toBe("Finance");
    expect(shiftDepartmentId(name, departments)).toBe(2);
  });

  it("refuses to save an unknown department instead of making the shift organization-wide", () => {
    const name = shiftDepartmentName({ department_id: 9 }, departments);
    expect(() => shiftDepartmentId(name, departments)).toThrow("Department not found");
  });
});
