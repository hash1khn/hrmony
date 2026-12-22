import type { ApprovalItem, LeaveApprovalDetails } from "@/types/approval.types";
import type { HrLeaveRequestRow } from "@/types/leave.types";
import { stageLabel } from "@/lib/approvals";

export const ESCALATION_DAYS_MIN = 1;
export const ESCALATION_DAYS_MAX = 60;

type StageRow = Pick<HrLeaveRequestRow, "approvedByManager" | "approvedByDepartmentHead" | "pendingStages">;

export const managerNotRequired = (r: StageRow) => !r.approvedByManager && !r.pendingStages.includes("manager");

export const showDepartmentHead = (r: StageRow) => r.pendingStages.includes("department_head") || r.approvedByDepartmentHead;

export const waitingOnLabel = (r: Pick<HrLeaveRequestRow, "pendingStages" | "approvalRule">) =>
  r.pendingStages
    .filter((stage) => stage !== "hr")
    .map(stageLabel)
    .join(r.approvalRule === "any" ? " or " : ", ");

export function parseEscalationDays(text: string): { days: number | null; invalid: boolean } {
  const trimmed = text.trim();
  if (trimmed === "") return { days: null, invalid: false };
  const days = Number(trimmed);
  return { days, invalid: !/^\d+$/.test(trimmed) || days < ESCALATION_DAYS_MIN || days > ESCALATION_DAYS_MAX };
}

const pendingDepartmentStages = (item: ApprovalItem<LeaveApprovalDetails>) =>
  item.stages.filter((s) => (s.stage === "manager" || s.stage === "department_head") && s.status === "pending");

export const showEitherApprover = (item: ApprovalItem<LeaveApprovalDetails>) =>
  item.details.department_rule === "any" && pendingDepartmentStages(item).length >= 2;

export const showEscalated = (item: ApprovalItem<LeaveApprovalDetails>) =>
  !!item.details.escalated_at && pendingDepartmentStages(item).length > 0;
