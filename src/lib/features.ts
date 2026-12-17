import { useAuth } from "@/hooks/useAuth";
import { FeatureKey, User, UserRole } from "@/types/auth.types";

export const FEATURE_LABELS: Record<FeatureKey, string> = {
  attendance: "Attendance",
  leave: "Leave",
  payroll: "Payroll",
  shifts: "Shifts",
  tickets: "Tickets",
  announcements: "Announcements",
  recruitment: "Recruitment",
};

export const FEATURE_NOTES: Partial<Record<FeatureKey, string>> = {
  attendance: "Payroll needs this. Turn payroll off first.",
  leave: "Payroll needs this. Turn payroll off first.",
  shifts: "Payroll needs this. Turn payroll off first.",
};

/**
 * Pages gated by a feature, keyed by the path segment after the role prefix.
 * A list means the page stays open while any of those features is on.
 */
const PATH_FEATURES: Record<string, FeatureKey | readonly FeatureKey[]> = {
  attendance: "attendance",
  "leave-requests": "leave",
  payroll: "payroll",
  shifts: "shifts",
  tickets: "tickets",
  recruitment: "recruitment",
  // Team board is built from /attendance/my-team
  "my-team": "attendance",
  // Leave and payroll approval tabs
  approvals: ["leave", "payroll"],
};

function isFeatureEnabled(user: User | null | undefined, key: FeatureKey): boolean {
  if (!user || !user.features || user.role === UserRole.SUPER_ADMIN) return true;
  return user.features.includes(key);
}

export function useFeature(key: FeatureKey): boolean {
  return isFeatureEnabled(useAuth().user, key);
}

function featuresForPath(pathname: string | null): readonly FeatureKey[] {
  const segment = pathname?.split("/")[2];
  if (!segment || !Object.prototype.hasOwnProperty.call(PATH_FEATURES, segment)) return [];
  const features = PATH_FEATURES[segment];
  return typeof features === "string" ? [features] : features;
}

export function isPathEnabled(user: User | null | undefined, path: string | null): boolean {
  const features = featuresForPath(path);
  return features.length === 0 || features.some((key) => isFeatureEnabled(user, key));
}
