import { describe, expect, it } from "vitest";
import { isPathEnabled } from "@/lib/features";
import { AccountStatus, FeatureKey, User, UserRole } from "@/types/auth.types";

const userWith = (features: FeatureKey[] | undefined, role = UserRole.ADMIN): User => ({
  id: "u-1",
  email: "qa-saas-04@example.invalid",
  role,
  account_status: AccountStatus.ACTIVE,
  features,
});

describe("isPathEnabled", () => {
  it("blocks a page whose feature is off", () => {
    expect(isPathEnabled(userWith(["leave"]), "/admin/payroll")).toBe(false);
    expect(isPathEnabled(userWith(["leave"]), "/employee/attendance")).toBe(false);
  });

  it("allows a page whose feature is on", () => {
    expect(isPathEnabled(userWith(["payroll"]), "/admin/payroll/settings")).toBe(true);
  });

  it("allows a page with no feature mapping", () => {
    expect(isPathEnabled(userWith([]), "/admin/hr-management")).toBe(true);
    expect(isPathEnabled(userWith([]), "/admin")).toBe(true);
    expect(isPathEnabled(userWith([]), null)).toBe(true);
  });

  it("keeps a page mapped to several features open while any of them is on", () => {
    expect(isPathEnabled(userWith(["payroll"]), "/admin/approvals")).toBe(true);
    expect(isPathEnabled(userWith(["leave"]), "/admin/approvals")).toBe(true);
    expect(isPathEnabled(userWith(["attendance"]), "/admin/approvals")).toBe(false);
  });

  it("maps the team board to attendance", () => {
    expect(isPathEnabled(userWith(["leave"]), "/employee/my-team")).toBe(false);
    expect(isPathEnabled(userWith(["attendance"]), "/employee/my-team")).toBe(true);
  });

  it("does not treat inherited object keys as features", () => {
    expect(isPathEnabled(userWith([]), "/admin/constructor")).toBe(true);
  });

  it("allows everything for a user without a features field and for a super admin", () => {
    expect(isPathEnabled(userWith(undefined), "/admin/payroll")).toBe(true);
    expect(isPathEnabled(userWith([], UserRole.SUPER_ADMIN), "/admin/payroll")).toBe(true);
    expect(isPathEnabled(null, "/admin/payroll")).toBe(true);
  });
});
