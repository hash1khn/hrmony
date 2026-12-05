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
  attendance: "Payroll still reads attendance records when this is off.",
  leave: "Payroll still reads leave records when this is off.",
};

export const NAV_LABEL_FEATURES: Record<string, FeatureKey> = {
  Attendance: "attendance",
  "Leave Requests": "leave",
  Payroll: "payroll",
  Shifts: "shifts",
  Tickets: "tickets",
  Recruitment: "recruitment",
};

const PATH_FEATURES: Record<string, FeatureKey> = {
  attendance: "attendance",
  "leave-requests": "leave",
  payroll: "payroll",
  shifts: "shifts",
  tickets: "tickets",
  recruitment: "recruitment",
};

export function isFeatureEnabled(user: User | null | undefined, key: FeatureKey): boolean {
  if (!user || !user.features || user.role === UserRole.SUPER_ADMIN) return true;
  return user.features.includes(key);
}

export function useFeature(key: FeatureKey): boolean {
  return isFeatureEnabled(useAuth().user, key);
}

export function featureForPath(pathname: string | null): FeatureKey | undefined {
  const segment = pathname?.split("/")[2];
  return segment ? PATH_FEATURES[segment] : undefined;
}
