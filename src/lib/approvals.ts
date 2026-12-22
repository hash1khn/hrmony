import type { ApprovalPerson, PayrollApprovalDetails } from "@/types/approval.types";

const STAGE_LABELS: Record<string, string> = {
  manager: "Line manager",
  department_head: "Department head",
  hr: "HR",
  release: "Release",
};

const ROLE_LABELS: Record<string, string> = {
  admin: "Admin",
  hr_manager: "HR manager",
  line_manager: "Line manager",
  department_head: "Department head",
};

export const stageLabel = (stage: string) => STAGE_LABELS[stage] ?? stage;

export const roleLabel = (role: string) => ROLE_LABELS[role] ?? role;

export const personName = (p: ApprovalPerson | null | undefined): string =>
  p ? [p.first_name, p.last_name].filter(Boolean).join(" ") || "Unnamed user" : "Not recorded";

export const periodLabel = (d: PayrollApprovalDetails) =>
  `${new Date(d.year, d.month - 1, 1).toLocaleString("en-US", { month: "long" })} ${d.year}`;

export const formatMoney = (value: string) => {
  const [whole, fraction] = value.split(".");
  const negative = whole.startsWith("-");
  const digits = negative ? whole.slice(1) : whole;
  return `PKR ${negative ? "-" : ""}${digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}${fraction ? `.${fraction}` : ""}`;
};
