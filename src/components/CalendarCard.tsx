"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Gift,
  Palmtree,
  PartyPopper,
  Cake,
  Clock,
  Loader2,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchCalendarFeed } from "@/store/slices/organizationSlice";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types/auth.types";
import type { CalendarFeedItem, CalendarEventType } from "@/types/organization.types";

// ─── helpers ────────────────────────────────────────────────────────────────

function isoToDate(iso: string): Date {
  const [datePart] = iso.split("T");
  const [y, m, d] = datePart.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toYMD(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatMonthDay(iso: string): string {
  return isoToDate(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/** Last day an item covers: its end date for a multi-day item, else its start. */
function lastDay(item: CalendarFeedItem): Date {
  const start = isoToDate(item.startDate);
  if (!item.endDate) return start;
  const end = isoToDate(item.endDate);
  return end > start ? end : start;
}

function formatItemDates(item: CalendarFeedItem): string {
  const start = formatMonthDay(item.startDate);
  return lastDay(item) > isoToDate(item.startDate) && item.endDate ? `${start} – ${formatMonthDay(item.endDate)}` : start;
}

// ─── per-type config ─────────────────────────────────────────────────────────

const TYPE_CONFIG: Record<CalendarEventType, { label: string; icon: React.ReactElement; badgeColor: string; dotColor: string }> = {
  holiday: {
    label: "Holiday",
    icon: <Palmtree className="w-4 h-4 text-[hsl(var(--theme-primary))]" aria-hidden="true" />,
    badgeColor: "bg-[hsl(var(--theme-primary))]",
    dotColor: "bg-[hsl(var(--theme-primary))]",
  },
  org_event: {
    label: "Event",
    icon: <PartyPopper className="w-4 h-4 text-purple-600" aria-hidden="true" />,
    badgeColor: "bg-purple-500",
    dotColor: "bg-purple-600",
  },
  birthday: {
    label: "Birthday",
    icon: <Cake className="w-4 h-4 text-pink-600" aria-hidden="true" />,
    badgeColor: "bg-pink-500",
    dotColor: "bg-pink-600",
  },
};

const EVENT_TYPES: CalendarEventType[] = ["holiday", "org_event", "birthday"];
const WEEKDAYS = [
  ["S", "Sunday"],
  ["M", "Monday"],
  ["T", "Tuesday"],
  ["W", "Wednesday"],
  ["T", "Thursday"],
  ["F", "Friday"],
  ["S", "Saturday"],
] as const;
const DAY_KEY_STEP: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

/** Today's date when it falls in the given month, else the 1st. */
function defaultDayFor(year: number, month: number): number {
  const now = new Date();
  return now.getFullYear() === year && now.getMonth() === month ? now.getDate() : 1;
}

// ─── main component ───────────────────────────────────────────────────────────

const CalendarCard = () => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { calendarFeed, calendarFeedLoading } = useAppSelector((s) => s.organization);

  const canManage = user?.role === UserRole.ADMIN || user?.role === UserRole.HR_MANAGER;
  const manageLink = user?.role === UserRole.ADMIN ? "/admin/organization?tab=calendar" : "/hr-manager/calendar-events";
  const [visibleDate, setVisibleDate] = useState(() => new Date());
  const visibleYear = visibleDate.getFullYear();
  const visibleMonth = visibleDate.getMonth();
  const [selectedDay, setSelectedDay] = useState(() => new Date().getDate());
  const gridRef = useRef<HTMLDivElement>(null);

  const goToMonth = (offset: number) => {
    const next = new Date(visibleYear, visibleMonth + offset, 1);
    setVisibleDate(next);
    setSelectedDay(defaultDayFor(next.getFullYear(), next.getMonth()));
  };

  // Fetch calendar feed: current visible month + 90 days ahead
  useEffect(() => {
    const from = new Date(visibleYear, visibleMonth, 1);
    const to = new Date(visibleYear, visibleMonth + 1, 0);
    // Extend to to cover the upcoming panel (90 days from today)
    const upcoming = new Date();
    upcoming.setDate(upcoming.getDate() + 90);
    const effectiveTo = upcoming > to ? upcoming : to;
    dispatch(fetchCalendarFeed({ from: toYMD(from), to: toYMD(effectiveTo) }));
  }, [dispatch, visibleYear, visibleMonth]);

  const monthDays = useMemo<(number | null)[]>(() => {
    const firstWeekday = new Date(visibleYear, visibleMonth, 1).getDay();
    const daysInMonth = new Date(visibleYear, visibleMonth + 1, 0).getDate();
    return [
      ...Array.from({ length: firstWeekday }, () => null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];
  }, [visibleMonth, visibleYear]);

  // Map feed items onto every day they cover in the visible month → keyed by day number
  const dayEvents = useMemo<Map<number, CalendarFeedItem[]>>(() => {
    const map = new Map<number, CalendarFeedItem[]>();
    const monthStart = new Date(visibleYear, visibleMonth, 1);
    const monthEnd = new Date(visibleYear, visibleMonth + 1, 0);
    for (const item of calendarFeed) {
      const start = isoToDate(item.startDate);
      const end = lastDay(item);
      const from = start > monthStart ? start : monthStart;
      const to = end < monthEnd ? end : monthEnd;
      for (let d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
        const day = d.getDate();
        if (!map.has(day)) map.set(day, []);
        map.get(day)!.push(item);
      }
    }
    return map;
  }, [calendarFeed, visibleYear, visibleMonth]);

  // Upcoming events (all types) from today forward, sorted by date, next 5
  const upcoming = useMemo<CalendarFeedItem[]>(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return calendarFeed
      .filter((item) => lastDay(item) >= today)
      .sort((a, b) => isoToDate(a.startDate).getTime() - isoToDate(b.startDate).getTime())
      .slice(0, 5);
  }, [calendarFeed]);

  // Upcoming birthdays specifically
  const upcomingBirthdays = useMemo<CalendarFeedItem[]>(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return calendarFeed
      .filter((item) => item.type === "birthday" && isoToDate(item.startDate) >= today)
      .sort((a, b) => isoToDate(a.startDate).getTime() - isoToDate(b.startDate).getTime())
      .slice(0, 4);
  }, [calendarFeed]);

  const currentMonthLabel = visibleDate.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const todayLabel = new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" });

  const now = new Date();
  const daysInMonth = new Date(visibleYear, visibleMonth + 1, 0).getDate();
  const isTodayCell = (day: number) =>
    day === now.getDate() && visibleMonth === now.getMonth() && visibleYear === now.getFullYear();
  const longDate = (day: number) =>
    new Date(visibleYear, visibleMonth, day).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  const selectedItems = dayEvents.get(selectedDay) ?? [];

  /** Arrow keys move by day/week and Home/End jump to the month's ends; focus follows the selection. */
  const onDayKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, day: number) => {
    let next: number | null = null;
    if (event.key in DAY_KEY_STEP) next = day + DAY_KEY_STEP[event.key];
    else if (event.key === "Home") next = 1;
    else if (event.key === "End") next = daysInMonth;
    if (next === null) return;
    event.preventDefault();
    const target = Math.min(Math.max(next, 1), daysInMonth);
    setSelectedDay(target);
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${target}"]`)?.focus();
  };

  return (
    <Card className="p-4 sm:p-6 h-full flex flex-col bg-card shadow-sm w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[hsl(var(--theme-primary))]/10 flex items-center justify-center">
            <Calendar className="w-5 h-5 text-[hsl(var(--theme-primary))]" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">HR Calendar</h2>
            <p className="text-sm text-muted-foreground">
              {currentMonthLabel} • Today, {todayLabel}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between lg:justify-end gap-4">
          {/* Legend */}
          <div className="flex items-center gap-2 text-xs flex-wrap">
            {EVENT_TYPES.map((t) => (
              <div key={t} className={`flex items-center gap-1.5 px-2 py-1 rounded-md border ${
                t === "holiday" ? "bg-[hsl(var(--theme-primary))]/10 border-[hsl(var(--theme-primary))]/20" :
                t === "org_event" ? "bg-purple-50 border-purple-200" : "bg-pink-50 border-pink-200"
              }`}>
                {TYPE_CONFIG[t].icon}
                <span className={`font-medium text-xs ${
                  t === "holiday" ? "text-[hsl(var(--theme-primary))]" :
                  t === "org_event" ? "text-purple-700" : "text-pink-700"
                }`}>{TYPE_CONFIG[t].label}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous month"
              className="p-2.5 hover:bg-muted rounded-lg transition-colors"
              onClick={() => goToMonth(-1)}
            >
              <ChevronLeft className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next month"
              className="p-2.5 hover:bg-muted rounded-lg transition-colors"
              onClick={() => goToMonth(1)}
            >
              <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar grid: one button per day; the selected day's events are listed below it */}
      <div className="mb-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-2 sm:p-3">
        <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center">
          {WEEKDAYS.map(([short, full]) => (
            <div key={full} className="py-1.5 text-xs font-semibold text-slate-600">
              <span aria-hidden="true">{short}</span>
              <span className="sr-only">{full}</span>
            </div>
          ))}
        </div>
        <div ref={gridRef} role="group" aria-label={currentMonthLabel} className="grid grid-cols-7 gap-1 sm:gap-2">
          {monthDays.map((day, cellIndex) => {
            if (day === null) return <div key={`empty-${cellIndex}`} aria-hidden="true" />;

            const items = dayEvents.get(day) ?? [];
            const types = EVENT_TYPES.filter((t) => items.some((item) => item.type === t));
            const isToday = isTodayCell(day);
            const isSelected = day === selectedDay;
            const countLabel = items.length === 0 ? "no events" : `${items.length} event${items.length === 1 ? "" : "s"}`;

            return (
              <button
                key={day}
                type="button"
                data-day={day}
                tabIndex={isSelected ? 0 : -1}
                aria-pressed={isSelected}
                aria-current={isToday ? "date" : undefined}
                aria-label={`${longDate(day)}, ${countLabel}`}
                onClick={() => setSelectedDay(day)}
                onKeyDown={(event) => onDayKeyDown(event, day)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-lg border text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--theme-primary))] focus-visible:ring-offset-1 sm:min-h-14 ${
                  isSelected
                    ? "border-[hsl(var(--theme-primary))] bg-[hsl(var(--theme-primary))] text-white"
                    : isToday
                    ? "border-[hsl(var(--theme-primary))] bg-white font-semibold text-[hsl(var(--theme-primary))]"
                    : "border-transparent bg-white text-slate-800 hover:border-slate-300"
                }`}
              >
                <span className="font-medium tabular-nums leading-none">{day}</span>
                <span className="flex h-1.5 items-center gap-0.5" aria-hidden="true">
                  {types.map((t) => (
                    <span
                      key={t}
                      className={`h-1.5 w-1.5 rounded-full ${isSelected ? "bg-white" : TYPE_CONFIG[t].dotColor}`}
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div aria-live="polite" className="mb-6 rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-sm font-semibold text-foreground">{longDate(Math.min(selectedDay, daysInMonth))}</p>
        {selectedItems.length === 0 ? (
          <p className="mt-1 text-sm text-muted-foreground">Nothing scheduled.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {selectedItems.map((item) => (
              <li key={`${item.type}-${item.id}`} className="flex items-center gap-2 text-sm">
                {TYPE_CONFIG[item.type].icon}
                <span className="min-w-0 truncate font-medium text-foreground">{item.title}</span>
                <span className="shrink-0 text-muted-foreground">· {TYPE_CONFIG[item.type].label}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Bottom panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
        {/* Upcoming Birthdays */}
        <div className="bg-gradient-to-br from-pink-50 to-pink-100/30 rounded-xl p-5 flex flex-col border border-pink-200/50 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-pink-500 rounded-lg flex items-center justify-center">
              <Gift className="w-4 h-4 text-white" />
            </div>
            <p className="font-semibold text-sm text-pink-800">Upcoming Birthdays</p>
          </div>

          {calendarFeedLoading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="w-4 h-4 animate-spin text-pink-500" />
            </div>
          ) : upcomingBirthdays.length === 0 ? (
            <div className="flex items-center gap-3 bg-white/60 rounded-lg p-3 border border-pink-200/40">
              <div className="w-9 h-9 rounded-full bg-pink-50 border-2 border-pink-200/40 flex items-center justify-center flex-shrink-0">
                <Cake className="w-4 h-4 text-pink-400" />
              </div>
              <p className="text-xs text-pink-800">No upcoming birthdays in the next 90 days.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {upcomingBirthdays.map((item) => (
                <div key={item.id} className="flex items-center gap-3 bg-white/60 rounded-lg p-3 border border-pink-200/40 hover:bg-white/80 transition-colors">
                  <div className="w-9 h-9 rounded-full bg-pink-100 border-2 border-pink-200/60 flex items-center justify-center flex-shrink-0">
                    <Cake className="w-4 h-4 text-pink-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-pink-800 truncate">{item.title}</p>
                    <p className="text-xs text-pink-700">{formatMonthDay(item.startDate)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Events (holidays + org events) */}
        <div className="flex flex-col bg-gradient-to-br from-[hsl(var(--theme-primary))]/10 to-[hsl(var(--theme-accent))]/10 rounded-xl p-5 border border-[hsl(var(--theme-primary))]/20 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[hsl(var(--theme-primary))] rounded-lg flex items-center justify-center">
                <PartyPopper className="w-4 h-4 text-white" />
              </div>
              <h4 className="text-sm font-semibold text-[hsl(var(--theme-primary))]">Upcoming Events</h4>
            </div>
            {canManage && (
              <Link
                href={manageLink}
                className="text-xs text-[hsl(var(--theme-primary))] underline underline-offset-2 hover:opacity-80"
              >
                Manage
              </Link>
            )}
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {calendarFeedLoading && (
              <div className="flex justify-center py-4">
                <Loader2 className="w-4 h-4 animate-spin text-[hsl(var(--theme-primary))]" />
              </div>
            )}

            {!calendarFeedLoading && upcoming.filter((i) => i.type !== "birthday").length === 0 && (
              <div className="p-4 bg-white/70 border border-[hsl(var(--theme-primary))]/20 rounded-lg space-y-2">
                <p className="text-sm font-semibold text-[hsl(var(--theme-primary))]">No upcoming events</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  No holidays or org events are scheduled in the next 90 days.
                </p>
                {canManage && (
                  <p className="text-xs text-muted-foreground">
                    <Link href={manageLink} className="inline-flex min-h-[44px] items-center font-medium text-[hsl(var(--theme-primary))] underline underline-offset-2 hover:opacity-90">
                      Add holidays &amp; events →
                    </Link>
                  </p>
                )}
              </div>
            )}

            {!calendarFeedLoading && upcoming
              .filter((item) => item.type !== "birthday")
              .map((item) => (
                <div
                  key={item.id}
                  className="p-4 bg-white/70 border border-[hsl(var(--theme-primary))]/20 hover:bg-white/90 transition-all hover:shadow-md rounded-lg"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                        <Clock className="w-3 h-3 flex-shrink-0" />
                        <span className="font-medium">{formatItemDates(item)}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[12px] font-semibold ${
                          item.type === "holiday"
                            ? "bg-[hsl(var(--theme-primary))]/10 text-[hsl(var(--theme-primary))]"
                            : "bg-purple-100 text-purple-600"
                        }`}>
                          {TYPE_CONFIG[item.type].label}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[hsl(var(--theme-primary))] truncate">{item.title}</p>
                      {item.description && (
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{item.description}</p>
                      )}
                    </div>
                    <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 overflow-hidden" style={{ background: item.type === "org_event" ? "rgb(168 85 247)" : undefined }}>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${TYPE_CONFIG[item.type].badgeColor}`}>
                        {item.type === "holiday" ? <Palmtree className="w-3 h-3 text-white" /> : <PartyPopper className="w-3 h-3 text-white" />}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default CalendarCard;
