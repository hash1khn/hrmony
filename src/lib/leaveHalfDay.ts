export type LeaveHalfDaySession = "first_half" | "second_half";

export function parseHalfDaySession(value: unknown): LeaveHalfDaySession | null {
  return value === "first_half" || value === "second_half" ? value : null;
}

export function halfDayLabel(value: unknown): string | null {
  const session = parseHalfDaySession(value);
  return session ? `Half day (${session === "first_half" ? "first" : "second"} half)` : null;
}

export function halfDayEndDate(session: unknown, startDate: string, endDate: string): string {
  return parseHalfDaySession(session) ? startDate : endDate;
}

export function changedHalfDaySession(
  picked: LeaveHalfDaySession | "",
  original: LeaveHalfDaySession | null
): { half_day_session?: LeaveHalfDaySession | null } {
  return picked === (original ?? "") ? {} : { half_day_session: picked || null };
}

export const HALF_DAY_LEAVE_DAYS = 0.5;

export function leaveDurationLabel(session: unknown, days: number): string {
  return halfDayLabel(session) ?? `${days} ${days === 1 ? "day" : "days"}`;
}

function inclusiveCalendarDays(startIso: string, endIso: string): number {
  const s = new Date(`${startIso}T12:00:00`);
  const e = new Date(`${endIso}T12:00:00`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
  return Math.floor((e.getTime() - s.getTime()) / 86400000) + 1;
}

export function leaveRowDays(
  startIso: string,
  endIso: string,
  halfDaySession: LeaveHalfDaySession | null
): number {
  return halfDaySession ? HALF_DAY_LEAVE_DAYS : inclusiveCalendarDays(startIso, endIso);
}

/** Duration text for a raw row of GET /leaves/my, which has dates but no day count.
 * Says "calendar": the balance is charged working days only, skipping weekends and holidays. */
export function myLeaveDurationLabel(leave: {
  start_date?: string | null;
  end_date?: string | null;
  half_day_session?: unknown;
}): string {
  const session = parseHalfDaySession(leave.half_day_session);
  const start = leave.start_date?.slice(0, 10);
  const end = leave.end_date?.slice(0, 10);
  if (!session && (!start || !end)) return "—";
  if (session) return leaveDurationLabel(session, HALF_DAY_LEAVE_DAYS);
  const days = leaveRowDays(start ?? "", end ?? "", null);
  return `${days} calendar ${days === 1 ? "day" : "days"}`;
}
