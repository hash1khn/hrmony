import { useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { FeatureKey, User, UserRole } from "@/types/auth.types";
import type { ReportType } from "@/types/report.types";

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

/** True while any of the keys is on (the backend gates these routes the same way) */
export function useAnyFeature(...keys: FeatureKey[]): boolean {
  const { user } = useAuth();
  return keys.some((key) => isFeatureEnabled(user, key));
}

/** Holidays feed both attendance and leave; the API allows them while either is on */
export const HOLIDAY_FEATURES: readonly FeatureKey[] = ["attendance", "leave"];

/** The module each report needs; the employees report is always available */
export const REPORT_FEATURES: Record<ReportType, FeatureKey | null> = {
  employees: null,
  attendance: "attendance",
  leave: "leave",
  payroll: "payroll",
  recruitment: "recruitment",
};

/** Report types the signed-in user's organization can load and export (stable while the user is) */
export function useEnabledReportTypes(types: readonly ReportType[]): ReportType[] {
  const { user } = useAuth();
  return useMemo(
    () =>
      types.filter((type) => {
        const key = REPORT_FEATURES[type];
        return key === null || isFeatureEnabled(user, key);
      }),
    [user, types]
  );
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
