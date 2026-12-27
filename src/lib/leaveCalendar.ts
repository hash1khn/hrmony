import { halfDayEndDate, parseHalfDaySession, type LeaveHalfDaySession } from "./leaveHalfDay";
import type { LucideIcon } from "lucide-react";
import { STATUSES, TONES, statusKey } from "../components/StatusBadge";
import type { CalendarFeedItem } from "../types/organization.types";

export interface CalendarLeave {
  id: number;
  startDate: string;
  endDate: string;
  status: string;
  leaveTypeId: number | null;
  leaveType: string;
  employeeName: string;
  halfDaySession: LeaveHalfDaySession | null;
}

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 86400000;

const pad = (n: number) => String(n).padStart(2, "0");

function keyToUtc(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function utcToKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

function addDays(key: string, days: number): string {
  return utcToKey(keyToUtc(key) + days * MS_PER_DAY);
}

function dayPrefix(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const prefix = value.slice(0, 10);
  return DAY_KEY.test(prefix) ? prefix : null;
}

export function buildMonthGrid(year: number, month: number): string[][] {
  const first = Date.UTC(year, month - 1, 1);
  const lead = new Date(first).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const weekCount = Math.ceil((lead + daysInMonth) / 7);
  const start = first - lead * MS_PER_DAY;
  const weeks: string[][] = [];
  for (let w = 0; w < weekCount; w++) {
    const week: string[] = [];
    for (let d = 0; d < 7; d++) week.push(utcToKey(start + (w * 7 + d) * MS_PER_DAY));
    weeks.push(week);
  }
  return weeks;
}

export function gridRange(year: number, month: number): { from: string; to: string } {
  const weeks = buildMonthGrid(year, month);
  return { from: weeks[0][0], to: weeks[weeks.length - 1][6] };
}

export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const index = year * 12 + (month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

export function toCalendarLeave(raw: unknown): CalendarLeave | null {
  if (!raw || typeof raw !== "object") return null;
  const leave = raw as Record<string, unknown>;
  const id = typeof leave.id === "number" ? leave.id : Number.NaN;
  const status = typeof leave.status === "string" ? leave.status.trim().toLowerCase() : "";
  const startDate = dayPrefix(leave.start_date);
  const endDate = dayPrefix(leave.end_date);
  if (!Number.isFinite(id) || !status || !startDate || !endDate) return null;
  const type = leave.leave_types as { id?: unknown; name?: string } | undefined;
  const emp = leave.employees as Record<string, unknown> | undefined;
  const user = emp?.users_employees_user_idTousers as { first_name?: string; last_name?: string } | undefined;
  const typeId = Number(leave.leave_type_id ?? type?.id);
  const name = `${user?.first_name ?? ""} ${user?.last_name ?? ""}`.trim();
  return {
    id,
    startDate,
    endDate,
    status,
    leaveTypeId: Number.isFinite(typeId) ? typeId : null,
    leaveType: type?.name ?? "Leave",
    employeeName: name || "Unknown",
    halfDaySession: parseHalfDaySession(leave.half_day_session),
  };
}

function expand<T>(
  items: T[],
  rangeOf: (item: T) => { start: string; end: string } | null,
  gridDays: string[]
): Record<string, T[]> {
  const inGrid = new Set(gridDays);
  const out: Record<string, T[]> = {};
  for (const item of items) {
    const range = rangeOf(item);
    if (!range || range.end < range.start) continue;
    const first = gridDays.length > 0 && range.start < gridDays[0] ? gridDays[0] : range.start;
    for (let key = first; key <= range.end; key = addDays(key, 1)) {
      if (key > gridDays[gridDays.length - 1]) break;
      if (inGrid.has(key)) (out[key] ??= []).push(item);
    }
  }
  return out;
}

export function leavesByDay(leaves: CalendarLeave[], gridDays: string[]): Record<string, CalendarLeave[]> {
  return expand(
    leaves,
    (l) => ({ start: l.startDate, end: halfDayEndDate(l.halfDaySession, l.startDate, l.endDate) }),
    gridDays
  );
}

export function holidaysByDay(items: CalendarFeedItem[], gridDays: string[]): Record<string, CalendarFeedItem[]> {
  return expand(
    items.filter((i) => i.type === "holiday"),
    (i) => {
      const start = dayPrefix(i.startDate);
      if (!start) return null;
      return { start, end: dayPrefix(i.endDate) ?? start };
    },
    gridDays
  );
}

export function statusTone(status: string): { className: string; icon: LucideIcon } {
  const style = STATUSES[statusKey(status)] ?? { tone: "neutral" as const };
  const tone = TONES[style.tone];
  return { className: tone.className, icon: style.icon ?? tone.icon };
}

export function shouldFetchOwnLeave(includeOwnLeave: boolean, departmentId: string): boolean {
  return includeOwnLeave && departmentId === "all";
}

export async function collectPages<T extends { id: number }>(
  fetchPage: (page: number) => Promise<{ items: T[]; hasNext: boolean }>,
  maxPages: number,
  isCancelled: () => boolean = () => false
): Promise<{ items: T[]; truncated: boolean }> {
  const byId = new Map<number, T>();
  let more = true;
  for (let page = 1; more && page <= maxPages; page++) {
    const result = await fetchPage(page);
    if (isCancelled()) return { items: [...byId.values()], truncated: false };
    for (const item of result.items) if (!byId.has(item.id)) byId.set(item.id, item);
    more = result.hasNext;
  }
  return { items: [...byId.values()], truncated: more };
}

export function mergeCalendarLeaves(
  primary: CalendarLeave[],
  own: CalendarLeave[],
  leaveTypeId: number | null
): CalendarLeave[] {
  const byId = new Map<number, CalendarLeave>();
  for (const l of primary) byId.set(l.id, l);
  for (const l of own) {
    if (leaveTypeId !== null && l.leaveTypeId !== leaveTypeId) continue;
    if (!byId.has(l.id)) byId.set(l.id, l);
  }
  return [...byId.values()];
}

export function truncationNote(cap: number, merged: boolean): string {
  return merged
    ? "Some leave may be missing. Narrow the filters to see the rest."
    : `Showing the first ${cap} leave requests. Narrow the filters to see the rest.`;
}

export function halfDayChipLabel(session: LeaveHalfDaySession | null): string | null {
  if (!session) return null;
  return session === "first_half" ? "½ AM" : "½ PM";
}
