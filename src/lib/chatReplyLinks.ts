import { UserRole } from "../types/auth.types";

export interface ChatReplySegment {
  text: string;
  href?: string;
}

const ROLE_PREFIX: Record<UserRole, string> = {
  [UserRole.EMPLOYEE]: "employee",
  [UserRole.HR_MANAGER]: "hr-manager",
  [UserRole.ADMIN]: "admin",
  [UserRole.SUPER_ADMIN]: "superadmin",
};

export const CHAT_LINKABLE_PATHS: ReadonlySet<string> = new Set([
  "/admin",
  "/admin/approvals",
  "/admin/attendance",
  "/admin/hr-management",
  "/admin/leave-requests",
  "/admin/organization",
  "/admin/payroll",
  "/admin/payroll/settings",
  "/admin/recruitment",
  "/admin/reports",
  "/admin/settings",
  "/admin/shifts",
  "/admin/tickets",
  "/employee",
  "/employee/attendance",
  "/employee/leave-requests",
  "/employee/my-team",
  "/employee/payroll",
  "/employee/profile",
  "/employee/tickets",
  "/hr-manager",
  "/hr-manager/attendance",
  "/hr-manager/calendar-events",
  "/hr-manager/employee-management",
  "/hr-manager/employees",
  "/hr-manager/leave-requests",
  "/hr-manager/payroll",
  "/hr-manager/profile",
  "/hr-manager/recruitment",
  "/hr-manager/reports",
  "/hr-manager/settings",
  "/hr-manager/settings/callback",
  "/hr-manager/tickets",
  "/superadmin",
  "/superadmin/holidays",
  "/superadmin/organizations",
  "/superadmin/plans",
]);

const PATH_RE =
  /(?<![\w/])\/(?:employee|hr-manager|admin|superadmin)(?:\/[a-z0-9-]+)*(?:\?tab=[a-z-]+)?(?![\w/])/g;

export function splitChatReply(
  text: string,
  role: UserRole | undefined
): ChatReplySegment[] {
  const prefix = role ? ROLE_PREFIX[role] : undefined;
  const out: ChatReplySegment[] = [];
  let last = 0;
  for (const m of text.matchAll(PATH_RE)) {
    const path = m[0].split("?")[0];
    if (path.split("/")[1] !== prefix || !CHAT_LINKABLE_PATHS.has(path)) continue;
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: m[0], href: m[0] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out.length ? out : [{ text }];
}
