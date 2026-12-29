import { NOTIFICATION_SOURCE_KIND, NOTIFICATION_TYPE } from "@/types/notification.types";
import type { Notification } from "@/types/notification.types";

/** The page a notification opens for the given role. */
export function resolveNotificationLink(notif: Notification, role: string): string {
  const kind = notif.source_kind;
  const id = notif.source_id;

  if (kind === NOTIFICATION_SOURCE_KIND.TICKET && id) {
    switch (role) {
      case "admin":       return `/admin/tickets`;
      case "hr_manager":  return `/hr-manager/tickets`;
      default:            return `/employee/tickets`;
    }
  }
  if (kind === NOTIFICATION_SOURCE_KIND.ANNOUNCEMENT && id) {
    switch (role) {
      case "admin":       return `/admin`;
      case "hr_manager":  return `/hr-manager`;
      default:            return `/employee`;
    }
  }
  if (
    kind === NOTIFICATION_SOURCE_KIND.EMPLOYEE &&
    id &&
    (role === "admin" || role === "hr_manager")
  ) {
    return `/hr-manager/employees/${id}`;
  }
  if (kind === NOTIFICATION_SOURCE_KIND.LEAVE && id) {
    switch (role) {
      case "admin":       return `/admin/leave-requests`;
      case "hr_manager":
        return notif.type === NOTIFICATION_TYPE.LEAVE_REQUESTED
          ? `/hr-manager/leave-requests?tab=team-requests`
          : `/hr-manager/leave-requests`;
      default:
        return notif.type === NOTIFICATION_TYPE.LEAVE_REQUESTED
          ? `/employee/leave-requests?tab=team`
          : `/employee/leave-requests`;
    }
  }
  if (kind === NOTIFICATION_SOURCE_KIND.PAYROLL_RUN) {
    if (role === "admin") {
      return notif.type === NOTIFICATION_TYPE.PAYROLL_RUN_SUBMITTED ? "/admin/approvals" : "/admin/payroll";
    }
    if (role === "hr_manager") return "/hr-manager/payroll";
  }
  return "/";
}
