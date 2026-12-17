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

export const HALF_DAY_LEAVE_DAYS = 0.5;

export function leaveDurationLabel(session: unknown, days: number): string {
  return halfDayLabel(session) ?? `${days} ${days === 1 ? "day" : "days"}`;
}
