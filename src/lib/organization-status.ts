import { formatDateOnly, localDateString } from "@/lib/dateUtils";
import type {
  OrganizationStatus,
  OrganizationSubscriptionSummary,
  SubscriptionStatus,
} from "@/types/organization.types";

export const ORGANIZATION_STATUS_LABELS: Record<OrganizationStatus, string> = {
  active: "Active",
  pending: "Pending approval",
  inactive: "Inactive",
};

export const SUBSCRIPTION_STATUS_LABELS: Record<SubscriptionStatus, string> = {
  trial: "Trial",
  active: "Active",
  past_due: "Past due",
  cancelled: "Cancelled",
};

export interface StatusAction {
  label: "Approve" | "Reject" | "Activate" | "Suspend";
  target: "active" | "inactive";
  reasonRequired: boolean;
}

export function organizationStatusBadgeVariant(status?: OrganizationStatus) {
  if (status === "active") return "default";
  if (status === "inactive") return "destructive";
  return "secondary";
}

export function organizationStatusActions(status?: OrganizationStatus): StatusAction[] {
  if (status === "pending") {
    return [
      { label: "Approve", target: "active", reasonRequired: false },
      { label: "Reject", target: "inactive", reasonRequired: true },
    ];
  }
  if (status === "active") return [{ label: "Suspend", target: "inactive", reasonRequired: true }];
  if (status === "inactive") return [{ label: "Activate", target: "active", reasonRequired: false }];
  return [];
}

export function describeSubscription(
  sub: OrganizationSubscriptionSummary | null | undefined,
  today = localDateString()
): string {
  if (!sub) return "None";
  const label = SUBSCRIPTION_STATUS_LABELS[sub.status];
  const end = sub.status === "trial" ? sub.trial_ends_at : sub.ends_at;
  if (!end) return label;
  return `${label} · ${end.slice(0, 10) < today ? "ended" : "ends"} ${formatDateOnly(end)}`;
}
