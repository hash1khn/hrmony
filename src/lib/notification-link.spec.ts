import { describe, expect, it } from "vitest";
import { resolveNotificationLink } from "./notification-link";
import type { Notification } from "@/types/notification.types";

const leave = (type: string): Notification => ({
  id: 1,
  type,
  title: "Leave",
  source_kind: "leave",
  source_id: 9,
  created_at: "2026-12-22T00:00:00Z",
  organization_id: 1,
  recipient_user_id: 2,
});

describe("resolveNotificationLink for leave", () => {
  it.each([
    ["LEAVE_REQUESTED", "admin", "/admin/leave-requests"],
    ["LEAVE_REQUESTED", "hr_manager", "/hr-manager/leave-requests?tab=team-requests"],
    ["LEAVE_REQUESTED", "employee", "/employee/leave-requests?tab=team"],
    ["LEAVE_APPROVED", "employee", "/employee/leave-requests"],
    ["LEAVE_REJECTED", "employee", "/employee/leave-requests"],
    ["LEAVE_REJECTED", "hr_manager", "/hr-manager/leave-requests"],
  ])("%s opens the right page for %s", (type, role, path) => {
    expect(resolveNotificationLink(leave(type), role)).toBe(path);
  });

  it.each([
    ["PAYROLL_RUN_SUBMITTED", "admin", "/admin/approvals"],
    ["PAYROLL_RUN_RELEASED", "admin", "/admin/payroll"],
    ["PAYROLL_RUN_REJECTED", "hr_manager", "/hr-manager/payroll"],
  ])("%s opens the right payroll page for %s", (type, role, path) => {
    expect(resolveNotificationLink({ ...leave(type), source_kind: "payroll_run" }, role)).toBe(path);
  });

  it("keeps ticket links unchanged", () => {
    expect(
      resolveNotificationLink({ ...leave("TICKET_CREATED"), source_kind: "ticket" }, "admin"),
    ).toBe("/admin/tickets");
  });
});
