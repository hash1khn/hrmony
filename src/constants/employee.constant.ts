// EMP-05: values must match the backend's WORK_MODEL enum (onsite / remote / hybrid).
export type WorkModel = "onsite" | "remote" | "hybrid";

export const WORK_MODEL_OPTIONS: { value: WorkModel; label: string }[] = [
  { value: "onsite", label: "On-site" },
  { value: "hybrid", label: "Hybrid" },
  { value: "remote", label: "Remote" },
];

export const workModelLabel = (value?: string | null): string =>
  WORK_MODEL_OPTIONS.find((o) => o.value === value)?.label ?? "—";

export const MAX_PROBATION_MONTHS = 12;

export const PROBATION_MONTH_OPTIONS = Array.from({ length: MAX_PROBATION_MONTHS }, (_, i) => i + 1);

export const formatMonths = (n?: number | null) => (n == null ? "-" : `${n} ${n === 1 ? "month" : "months"}`);

export type ProbationStatus = "in_progress" | "extended" | "confirmed";

const PROBATION_STATUS_LABELS: Record<ProbationStatus, string> = {
  in_progress: "In progress",
  extended: "Extended",
  confirmed: "Confirmed",
};

export const probationStatusLabel = (s?: ProbationStatus | null): string =>
  (s && PROBATION_STATUS_LABELS[s]) ?? "Not recorded";
