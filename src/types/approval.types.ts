import type { LeaveListPaginationMeta } from "@/types/leave.types";

export type ApprovalType = "leave" | "payroll_run";

export interface ApprovalPerson {
  id: number;
  first_name: string | null;
  last_name: string | null;
}

export interface ApprovalStage {
  stage: string;
  status: "approved" | "pending";
  approver_roles: string[];
}

export interface ApprovalHistoryEntry {
  event: "created" | "requested" | "approved" | "rejected" | "reset";
  stage: string | null;
  actor: ApprovalPerson | null;
  comments: string | null;
  at: string | null;
}

export interface LeaveApprovalDetails {
  leave_type: string | null;
  start_date: string;
  end_date: string;
  reason: string | null;
  department: string | null;
}

export interface PayrollApprovalDetails {
  year: number;
  month: number;
  period_start: string;
  period_end: string;
  created_by: ApprovalPerson | null;
  employee_count: number;
  total_net: string;
}

export interface ApprovalItem<D = LeaveApprovalDetails | PayrollApprovalDetails> {
  type: ApprovalType;
  id: number;
  rule: "parallel" | "sequential";
  can_reject: boolean;
  stages: ApprovalStage[];
  my_stages: string[];
  requested_by: ApprovalPerson | null;
  requested_at: string | null;
  history: ApprovalHistoryEntry[];
  details: D;
}

export interface ApprovalPage<D = LeaveApprovalDetails | PayrollApprovalDetails> {
  items: ApprovalItem<D>[];
  pagination: LeaveListPaginationMeta;
}
