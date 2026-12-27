import { AlertTriangle, CalendarDays, CheckCircle2, Clock3, Flag, Info, MinusCircle, XCircle, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

/** Text on its tint is at least 4.5:1 for every tone. */
export const TONES: Record<StatusTone, { className: string; icon: LucideIcon }> = {
  success: { className: "border-green-200 bg-green-50 text-green-800", icon: CheckCircle2 },
  warning: { className: "border-amber-200 bg-amber-50 text-amber-900", icon: Clock3 },
  danger: { className: "border-red-200 bg-red-50 text-red-800", icon: XCircle },
  info: { className: "border-blue-200 bg-blue-50 text-blue-800", icon: Info },
  neutral: { className: "border-gray-200 bg-gray-50 text-gray-700", icon: MinusCircle },
};

type StatusStyle = { tone: StatusTone; label?: string; icon?: LucideIcon };

/** One meaning per status for the whole app, so "In progress" looks the same on every page. */
export const STATUSES: Record<string, StatusStyle> = {
  // requests, payroll
  pending: { tone: "warning" },
  approved: { tone: "success" },
  rejected: { tone: "danger" },
  cancelled: { tone: "neutral" },
  processed: { tone: "info" },
  paid: { tone: "success" },
  draft: { tone: "neutral" },
  in_review: { tone: "warning", label: "In review" },
  released: { tone: "success" },
  completed: { tone: "success" },
  // tickets
  open: { tone: "info" },
  in_progress: { tone: "warning", label: "In progress" },
  closed: { tone: "success" },
  // attendance
  present: { tone: "success" },
  late: { tone: "warning" },
  absent: { tone: "danger" },
  half_day: { tone: "warning", label: "Half day" },
  on_leave: { tone: "info", label: "On leave", icon: CalendarDays },
  holiday: { tone: "neutral", icon: CalendarDays },
  weekend: { tone: "neutral", icon: CalendarDays },
  // job applications
  queued: { tone: "neutral" },
  processing: { tone: "info" },
  screened: { tone: "info" },
  shortlisted: { tone: "success" },
  confirmed_interview: { tone: "info", label: "Interview confirmed", icon: CalendarDays },
  offered: { tone: "info" },
  hired: { tone: "success" },
  failed: { tone: "danger" },
  duplicate_rejected: { tone: "danger", label: "Duplicate" },
  // people and organizations
  active: { tone: "success" },
  inactive: { tone: "neutral" },
  ended: { tone: "neutral" },
  suspended: { tone: "danger" },
  terminated: { tone: "danger" },
};

/** A job is good while it is open, which is not what "open" means for a ticket. */
const JOB_STATUSES: Record<string, StatusStyle> = {
  open: { tone: "success" },
  filled: { tone: "info" },
  closed: { tone: "neutral" },
};

const PRIORITIES: Record<string, StatusStyle> = {
  low: { tone: "neutral" },
  medium: { tone: "info" },
  high: { tone: "warning", icon: AlertTriangle },
  urgent: { tone: "danger", icon: Flag },
};

const sentence = (value: string) => {
  const words = value.replace(/_/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const statusKey = (value: string) => value.trim().toLowerCase().replace(/[\s-]+/g, "_");

function renderBadge(styles: Record<string, StatusStyle>, value: string | null | undefined, className?: string) {
  if (!value) return null;
  const style = styles[statusKey(value)] ?? { tone: "neutral" as const };
  const Icon = style.icon ?? TONES[style.tone].icon;
  return (
    <Badge variant="outline" className={cn("gap-1 whitespace-nowrap", TONES[style.tone].className, className)}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      {style.label ?? sentence(value)}
    </Badge>
  );
}

interface StatusBadgeProps {
  status: string | null | undefined;
  kind?: "job";
  className?: string;
}

export function StatusBadge({ status, kind, className }: StatusBadgeProps) {
  return renderBadge(kind === "job" ? JOB_STATUSES : STATUSES, status, className);
}

export function PriorityBadge({ priority, className }: { priority: string | null | undefined; className?: string }) {
  return renderBadge(PRIORITIES, priority, className);
}
