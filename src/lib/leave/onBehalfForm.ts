import type { LeaveHalfDaySession } from "@/lib/leaveHalfDay";

export const ON_BEHALF_REASON_MAX = 500;

export interface OnBehalfForm {
  employee_id: string;
  leave_type_id: string;
  start_date: string;
  end_date: string;
  reason: string;
  half_day_session: LeaveHalfDaySession | "";
}

export const EMPTY_ON_BEHALF_FORM: OnBehalfForm = {
  employee_id: "",
  leave_type_id: "",
  start_date: "",
  end_date: "",
  reason: "",
  half_day_session: "",
};

export function validateOnBehalfForm(form: OnBehalfForm): string | null {
  if (!form.employee_id || !form.leave_type_id || !form.start_date || !form.end_date) {
    return "Employee, leave type, start and end dates are required.";
  }
  if (form.end_date < form.start_date) return "End date cannot be before the start date.";
  if (form.reason.trim().length > ON_BEHALF_REASON_MAX) {
    return `Reason must be ${ON_BEHALF_REASON_MAX} characters or fewer.`;
  }
  return null;
}
