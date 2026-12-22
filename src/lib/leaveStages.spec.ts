import { describe, expect, it } from "vitest";
import type { ApprovalItem, ApprovalStage, LeaveApprovalDetails } from "@/types/approval.types";
import { managerNotRequired, parseEscalationDays, showDepartmentHead, showEitherApprover, showEscalated, waitingOnLabel } from "./leaveStages";

const row = (pendingStages: string[], flags: { approvedByManager?: boolean; approvedByDepartmentHead?: boolean } = {}) => ({
  approvedByManager: false,
  approvedByDepartmentHead: false,
  pendingStages,
  ...flags,
});

const stage = (name: string, status: ApprovalStage["status"]): ApprovalStage => ({ stage: name, status, approver_roles: [] });

const item = (stages: ApprovalStage[], details: Partial<LeaveApprovalDetails> = {}): ApprovalItem<LeaveApprovalDetails> => ({
  type: "leave",
  id: 1,
  rule: "parallel",
  can_reject: true,
  stages,
  my_stages: [],
  requested_by: { id: 2, first_name: "QA", last_name: "Applicant" },
  requested_at: "2031-05-01T09:00:00.000Z",
  history: [],
  details: { leave_type: null, start_date: "2031-06-09", end_date: "2031-06-09", reason: null, department: null, escalated_at: null, department_rule: "all", ...details },
});

describe("managerNotRequired", () => {
  it("is true when the manager stage is no longer pending and was never approved", () => {
    expect(managerNotRequired(row(["hr"], { approvedByDepartmentHead: true }))).toBe(true);
  });

  it("is false while the manager stage is pending", () => {
    expect(managerNotRequired(row(["manager", "hr"]))).toBe(false);
  });

  it("is false once the manager approved", () => {
    expect(managerNotRequired(row(["hr"], { approvedByManager: true }))).toBe(false);
  });
});

describe("showDepartmentHead", () => {
  it("shows the stage while it is pending or after it was approved", () => {
    expect(showDepartmentHead(row(["department_head", "hr"]))).toBe(true);
    expect(showDepartmentHead(row(["hr"], { approvedByDepartmentHead: true }))).toBe(true);
  });

  it("hides the stage for a leave without one", () => {
    expect(showDepartmentHead(row(["manager", "hr"]))).toBe(false);
  });
});

describe("waitingOnLabel", () => {
  it("joins with 'or' under the either rule while both department stages wait", () => {
    expect(waitingOnLabel({ pendingStages: ["manager", "department_head", "hr"], approvalRule: "any" })).toBe("Line manager or Department head");
  });

  it("joins with a comma when both must approve", () => {
    expect(waitingOnLabel({ pendingStages: ["manager", "department_head", "hr"], approvalRule: "all" })).toBe("Line manager, Department head");
  });

  it("leaves the HR stage out", () => {
    expect(waitingOnLabel({ pendingStages: ["department_head", "hr"], approvalRule: null })).toBe("Department head");
  });
});

describe("showEitherApprover", () => {
  it("is true under the either rule while two department stages are pending", () => {
    expect(showEitherApprover(item([stage("manager", "pending"), stage("department_head", "pending"), stage("hr", "pending")], { department_rule: "any" }))).toBe(true);
  });

  it("is false when both must approve", () => {
    expect(showEitherApprover(item([stage("manager", "pending"), stage("department_head", "pending")], { department_rule: "all" }))).toBe(false);
  });

  it("is false once one department stage is approved", () => {
    expect(showEitherApprover(item([stage("manager", "approved"), stage("department_head", "pending")], { department_rule: "any" }))).toBe(false);
  });
});

describe("showEscalated", () => {
  it("is true while a department stage is pending on an escalated leave", () => {
    expect(showEscalated(item([stage("department_head", "pending"), stage("hr", "pending")], { escalated_at: "2031-05-05T09:00:00.000Z" }))).toBe(true);
  });

  it("is false when only the HR stage is left", () => {
    expect(showEscalated(item([stage("department_head", "approved"), stage("hr", "pending")], { escalated_at: "2031-05-05T09:00:00.000Z" }))).toBe(false);
  });

  it("is false without an escalation time", () => {
    expect(showEscalated(item([stage("department_head", "pending")]))).toBe(false);
  });
});

describe("parseEscalationDays", () => {
  it("treats an empty field as escalation off", () => {
    expect(parseEscalationDays("  ")).toEqual({ days: null, invalid: false });
  });

  it("accepts whole numbers from 1 to 60", () => {
    expect(parseEscalationDays("1")).toEqual({ days: 1, invalid: false });
    expect(parseEscalationDays(" 60 ")).toEqual({ days: 60, invalid: false });
  });

  it.each(["0", "61", "1.5", "3a", "-2", "1e1"])("rejects %s", (text) => {
    expect(parseEscalationDays(text).invalid).toBe(true);
  });
});
