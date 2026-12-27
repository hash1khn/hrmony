import { describe, expect, it } from "vitest";
import { splitChatReply } from "./chatReplyLinks";
import { UserRole } from "../types/auth.types";

const link = (text: string) => ({ text, href: text });

describe("splitChatReply", () => {
  it("leaves plain text unchanged", () => {
    expect(splitChatReply("Hello there\nall good", UserRole.EMPLOYEE)).toEqual([
      { text: "Hello there\nall good" },
    ]);
  });

  it("links a single own-role path", () => {
    expect(
      splitChatReply("Open /employee/leave-requests now", UserRole.EMPLOYEE)
    ).toEqual([
      { text: "Open " },
      link("/employee/leave-requests"),
      { text: " now" },
    ]);
  });

  it("keeps trailing punctuation outside the link", () => {
    expect(splitChatReply("go to /employee/payroll.", UserRole.EMPLOYEE)).toEqual([
      { text: "go to " },
      link("/employee/payroll"),
      { text: "." },
    ]);
  });

  it("links a path with a query string", () => {
    expect(
      splitChatReply("(/employee/leave-requests?tab=team)", UserRole.EMPLOYEE)
    ).toEqual([
      { text: "(" },
      link("/employee/leave-requests?tab=team"),
      { text: ")" },
    ]);
  });

  it("keeps another role's path as text", () => {
    expect(splitChatReply("see /admin/payroll", UserRole.EMPLOYEE)).toEqual([
      { text: "see /admin/payroll" },
    ]);
  });

  it("links two paths in one reply", () => {
    expect(
      splitChatReply("/hr-manager/payroll, then /hr-manager/reports;", UserRole.HR_MANAGER)
    ).toEqual([
      link("/hr-manager/payroll"),
      { text: ", then " },
      link("/hr-manager/reports"),
      { text: ";" },
    ]);
  });

  it("keeps a non-role prefix as text", () => {
    expect(splitChatReply("try /foo/bar", UserRole.ADMIN)).toEqual([
      { text: "try /foo/bar" },
    ]);
  });

  it("maps super_admin to /superadmin", () => {
    expect(splitChatReply("/superadmin/plans", UserRole.SUPER_ADMIN)).toEqual([
      link("/superadmin/plans"),
    ]);
  });

  it("keeps invented paths as text", () => {
    expect(splitChatReply("/employee/leave", UserRole.EMPLOYEE)).toEqual([
      { text: "/employee/leave" },
    ]);
    expect(splitChatReply("/admin/employees", UserRole.ADMIN)).toEqual([
      { text: "/admin/employees" },
    ]);
    expect(splitChatReply("/employee/leave-requests", UserRole.EMPLOYEE)).toEqual([
      link("/employee/leave-requests"),
    ]);
  });

  it("returns one empty segment for an empty string", () => {
    expect(splitChatReply("", UserRole.EMPLOYEE)).toEqual([{ text: "" }]);
  });

  it("links the bare role root", () => {
    expect(splitChatReply("home: /employee", UserRole.EMPLOYEE)).toEqual([
      { text: "home: " },
      link("/employee"),
    ]);
  });

  it("does not link inside a URL or a double slash", () => {
    expect(
      splitChatReply("https://x.com/employee/payroll", UserRole.EMPLOYEE)
    ).toEqual([{ text: "https://x.com/employee/payroll" }]);
    expect(splitChatReply("//employee/payroll", UserRole.EMPLOYEE)).toEqual([
      { text: "//employee/payroll" },
    ]);
  });

  it("links own paths for admin and hr manager", () => {
    expect(splitChatReply("/admin/shifts", UserRole.ADMIN)).toEqual([
      link("/admin/shifts"),
    ]);
    expect(splitChatReply("/hr-manager/recruitment", UserRole.HR_MANAGER)).toEqual([
      link("/hr-manager/recruitment"),
    ]);
  });

  it("keeps another role's path with a query as text", () => {
    expect(
      splitChatReply("/admin/leave-requests?tab=team", UserRole.EMPLOYEE)
    ).toEqual([{ text: "/admin/leave-requests?tab=team" }]);
  });

  it("keeps a path with a trailing slash as text", () => {
    expect(splitChatReply("/employee/payroll/", UserRole.EMPLOYEE)).toEqual([
      { text: "/employee/payroll/" },
    ]);
  });

  it("accepts a hyphenated tab name", () => {
    expect(
      splitChatReply("/employee/leave-requests?tab=my-team", UserRole.EMPLOYEE)
    ).toEqual([link("/employee/leave-requests?tab=my-team")]);
  });

  it("links nothing without a role", () => {
    expect(splitChatReply("/employee/payroll", undefined)).toEqual([
      { text: "/employee/payroll" },
    ]);
  });
});
