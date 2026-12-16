import type { ApprovalItem, LeaveApprovalDetails } from "@/types/approval.types";
import type { HrLeaveRequestRow } from "@/types/leave.types";

type StageRow = Pick<HrLeaveRequestRow, "approvedByManager" | "approvedByDepartmentHead" | "pendingStages">;

export const managerNotRequired = (r: StageRow) => !r.approvedByManager && !r.pendingStages.includes("manager");

export const showDepartmentHead = (r: StageRow) => r.pendingStages.includes("department_head") || r.approvedByDepartmentHead;

const pendingDepartmentStages = (item: ApprovalItem<LeaveApprovalDetails>) =>
  item.stages.filter((s) => (s.stage === "manager" || s.stage === "department_head") && s.status === "pending");

export const showEitherApprover = (item: ApprovalItem<LeaveApprovalDetails>) =>
  item.details.department_rule === "any" && pendingDepartmentStages(item).length >= 2;

export const showEscalated = (item: ApprovalItem<LeaveApprovalDetails>) =>
  !!item.details.escalated_at && pendingDepartmentStages(item).length > 0;
