"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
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

const TYPE_CONFIG: Record<CalendarEventType, { label: string; icon: React.ReactElement; gridColor: string; badgeColor: string }> = {
  holiday: {
    label: "Holiday",
    icon: <Palmtree className="w-4 h-4 text-[hsl(var(--theme-primary))]" />,
    gridColor: "bg-[hsl(var(--theme-primary))]/10 border-[hsl(var(--theme-primary))]/30",
    badgeColor: "bg-[hsl(var(--theme-primary))]",
  },
  org_event: {
    label: "Event",
    icon: <PartyPopper className="w-4 h-4 text-purple-500" />,
    gridColor: "bg-purple-50 border-purple-200",
    badgeColor: "bg-purple-500",
  },
  birthday: {
    label: "Birthday",
    icon: <Cake className="w-4 h-4 text-pink-500" />,
    gridColor: "bg-pink-50 border-pink-200",
    badgeColor: "bg-pink-500",
  },
};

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
          <div className="hidden md:flex items-center gap-2 text-xs flex-wrap">
            {(["holiday", "org_event", "birthday"] as CalendarEventType[]).map((t) => (
              <div key={t} className={`flex items-center gap-1.5 px-2 py-1 rounded-md border ${
                t === "holiday" ? "bg-[hsl(var(--theme-primary))]/10 border-[hsl(var(--theme-primary))]/20" :
                t === "org_event" ? "bg-purple-50 border-purple-200" : "bg-pink-50 border-pink-200"
              }`}>
                {TYPE_CONFIG[t].icon}
                <span className={`font-medium text-xs ${
                  t === "holiday" ? "text-[hsl(var(--theme-primary))]" :
                  t === "org_event" ? "text-purple-600" : "text-pink-600"
                }`}>{TYPE_CONFIG[t].label}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="p-2 hover:bg-muted rounded-lg transition-colors"
              onClick={() => setVisibleDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
            >
              <ChevronLeft className="w-4 h-4 text-muted-foreground" />
            </button>
            <button
              type="button"
              className="p-2 hover:bg-muted rounded-lg transition-colors"
              onClick={() => setVisibleDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
            >
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="overflow-x-auto mb-6">
        <div className="grid grid-cols-7 gap-3 text-center p-4 bg-gradient-to-br from-slate-50/50 to-slate-100/30 rounded-2xl border border-slate-200/60 shadow-sm min-w-[620px]">
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
            <div
              key={i}
              className="text-xs font-semibold text-[hsl(var(--theme-primary))] py-2 uppercase tracking-wider bg-gradient-to-br from-[hsl(var(--theme-primary))]/10 to-[hsl(var(--theme-accent))]/5 rounded-lg border border-[hsl(var(--theme-primary))]/20 shadow-sm"
            >
              {d}
            </div>
          ))}

          {monthDays.map((day, cellIndex) => {
            if (day === null) return <div key={`empty-${cellIndex}`} className="min-h-[70px]" />;

            const items = dayEvents.get(day) ?? [];
            const hasItems = items.length > 0;
            const primary = items[0];
            const now = new Date();
            const isToday = day === now.getDate() && visibleMonth === now.getMonth() && visibleYear === now.getFullYear();

            return (
              <TooltipProvider key={`${visibleYear}-${visibleMonth}-${day}`}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div
                      className={`relative rounded-xl py-4 text-sm cursor-pointer border-2 transition-all duration-300 hover:shadow-lg hover:scale-105 min-h-[70px] flex flex-col backdrop-blur-sm ${
                        isToday
                          ? "bg-gradient-to-br from-[hsl(var(--theme-primary))]/15 to-[hsl(var(--theme-accent))]/20 border-[hsl(var(--theme-primary))]/40 ring-2 ring-[hsl(var(--theme-primary))]/20"
                          : hasItems && primary
                          ? TYPE_CONFIG[primary.type].gridColor + " shadow-lg"
                          : "border-slate-200/40 hover:bg-gradient-to-br hover:from-slate-50/80 hover:to-slate-100/60 hover:border-slate-300/60"
                      }`}
                    >
                      <div className={`font-semibold transition-colors mb-1 ${
                        isToday ? "text-[hsl(var(--theme-primary))]" : hasItems ? "text-slate-800" : "text-slate-700"
                      }`}>
                        {day}
                      </div>
                      <div className="flex-1 flex items-center justify-center relative">
                        {hasItems && (
                          <>
                            <div className="flex items-center justify-center">
                              {TYPE_CONFIG[primary.type].icon}
                            </div>
                            {items.length > 1 && (
                              <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-orange-400 to-orange-500 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-lg ring-1 ring-white/50">
                                +{items.length - 1}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs bg-white/95 backdrop-blur-sm border border-slate-200/60 shadow-xl">
                    {hasItems ? (
                      <div className="space-y-2">
                        <div className="font-semibold text-sm text-slate-800">Events on {day}</div>
                        {items.map((item, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs">
                            {TYPE_CONFIG[item.type].icon}
                            <span className="text-slate-700">{item.title}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-xs text-slate-600">No events scheduled</div>
                    )}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            );
          })}
        </div>
      </div>

      {/* Bottom panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
        {/* Upcoming Birthdays */}
        <div className="bg-gradient-to-br from-pink-50 to-pink-100/30 rounded-xl p-5 flex flex-col border border-pink-200/50 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-pink-500 rounded-lg flex items-center justify-center">
              <Gift className="w-4 h-4 text-white" />
            </div>
            <p className="font-semibold text-sm text-pink-700">Upcoming Birthdays</p>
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
              <p className="text-xs text-pink-600/70">No upcoming birthdays in the next 90 days.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {upcomingBirthdays.map((item) => (
                <div key={item.id} className="flex items-center gap-3 bg-white/60 rounded-lg p-3 border border-pink-200/40 hover:bg-white/80 transition-colors">
                  <div className="w-9 h-9 rounded-full bg-pink-100 border-2 border-pink-200/60 flex items-center justify-center flex-shrink-0">
                    <Cake className="w-4 h-4 text-pink-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-pink-700 truncate">{item.title}</p>
                    <p className="text-xs text-pink-500">{formatMonthDay(item.startDate)}</p>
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
                    <Link href={manageLink} className="font-medium text-[hsl(var(--theme-primary))] underline underline-offset-2 hover:opacity-90">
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
