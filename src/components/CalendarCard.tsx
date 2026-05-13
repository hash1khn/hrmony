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
  Clock,
  PartyPopper,
  Cake,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchHolidays } from "@/store/slices/organizationSlice";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types/auth.types";
import type { Holiday } from "@/types/organization.types";

type CalendarEvent = {
  date: number;
  type: "holiday";
  title: string;
  description?: string;
};

const parseHolidayDate = (holiday: Holiday, year: number): Date => {
  const [datePart] = holiday.date.split("T");
  const [sourceYear, month, day] = datePart.split("-").map(Number);
  return new Date(holiday.is_recurring ? year : sourceYear, month - 1, day);
};

const formatMonthDay = (date: Date): string =>
  date.toLocaleDateString(undefined, { month: "short", day: "numeric" });

const CalendarCard = () => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { holidays, holidaysLoading } = useAppSelector((s) => s.organization);
  const canManageHolidays = user?.role === UserRole.ADMIN;
  const [visibleDate, setVisibleDate] = useState(() => new Date());
  const visibleYear = visibleDate.getFullYear();
  const visibleMonth = visibleDate.getMonth();

  useEffect(() => {
    dispatch(fetchHolidays({ year: visibleYear }));
  }, [dispatch, visibleYear]);

  const monthDays = useMemo<(number | null)[]>(() => {
    const firstWeekday = new Date(visibleYear, visibleMonth, 1).getDay();
    const daysInMonth = new Date(visibleYear, visibleMonth + 1, 0).getDate();
    return [
      ...Array.from({ length: firstWeekday }, () => null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];
  }, [visibleMonth, visibleYear]);

  const events = useMemo<CalendarEvent[]>(() => {
    return holidays
      .map((holiday) => {
        const date = parseHolidayDate(holiday, visibleYear);
        return {
          date,
          event: {
            date: date.getDate(),
            type: "holiday" as const,
            title: holiday.name,
            description: holiday.description,
          },
        };
      })
      .filter(({ date }) => date.getFullYear() === visibleYear && date.getMonth() === visibleMonth)
      .map(({ event }) => event);
  }, [holidays, visibleMonth, visibleYear]);

  const upcomingHolidays = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return holidays
      .map((holiday) => {
        const date = parseHolidayDate(holiday, today.getFullYear());
        if (holiday.is_recurring && date < today) {
          date.setFullYear(today.getFullYear() + 1);
        }
        return { holiday, date };
      })
      .filter(({ date }) => date >= today)
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .slice(0, 3);
  }, [holidays]);

  const currentMonthLabel = visibleDate.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
  const todayLabel = new Date().toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });

  const eventTypeStyles: Record<string, string> = {
    holiday: "bg-gradient-to-br from-[hsl(var(--theme-primary))]/10 to-[hsl(var(--theme-accent))]/10 border-[hsl(var(--theme-primary))]/25 shadow-[hsl(var(--theme-primary))]/10",
  };

  const eventIcons: Record<string, React.ReactElement> = {
    holiday: <Palmtree className="w-4 h-4 text-[hsl(var(--theme-primary))]" />,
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
          <div className="hidden md:flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5 bg-[hsl(var(--theme-primary))]/10 px-2 py-1 rounded-md border border-[hsl(var(--theme-primary))]/20">
              <div className="w-3 h-3 bg-[hsl(var(--theme-primary))] rounded-full flex items-center justify-center text-white">
                <Palmtree className="w-1.5 h-1.5" />
              </div>
              <span className="text-[hsl(var(--theme-primary))] font-medium text-xs">Holiday</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="p-2 hover:bg-muted rounded-lg transition-colors"
              onClick={() => setVisibleDate((date) => new Date(date.getFullYear(), date.getMonth() - 1, 1))}
            >
              <ChevronLeft className="w-4 h-4 text-muted-foreground" />
            </button>
            <button
              type="button"
              className="p-2 hover:bg-muted rounded-lg transition-colors"
              onClick={() => setVisibleDate((date) => new Date(date.getFullYear(), date.getMonth() + 1, 1))}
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
            className="text-xs font-semibold text-[hsl(var(--theme-primary))] py-2 uppercase tracking-wider bg-gradient-to-br from-[hsl(var(--theme-primary))]/10 to-[hsl(var(--theme-accent))]/5 rounded-lg backdrop-blur-sm border border-[hsl(var(--theme-primary))]/20 shadow-sm"
          >
            {d}
          </div>
        ))}

        {monthDays.map((day, cellIndex) => {
          if (day === null) {
            return <div key={`empty-${cellIndex}`} className="min-h-[70px]" />;
          }

          const dayEvents = events.filter((e) => e.date === day);
          const hasEvents = dayEvents.length > 0;
          const primaryEvent = dayEvents[0];
          const hasMultipleEvents = dayEvents.length > 1;
          const now = new Date();
          const isToday =
            day === now.getDate() &&
            visibleMonth === now.getMonth() &&
            visibleYear === now.getFullYear();

          return (
            <TooltipProvider key={`${visibleYear}-${visibleMonth}-${day}`}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div
                    className={`relative rounded-xl py-4 text-sm cursor-pointer border-2 transition-all duration-300 hover:shadow-lg hover:scale-105 min-h-[70px] flex flex-col backdrop-blur-sm ${
                      isToday
                        ? "bg-gradient-to-br from-[hsl(var(--theme-primary))]/15 to-[hsl(var(--theme-accent))]/20 border-[hsl(var(--theme-primary))]/40 shadow-[hsl(var(--theme-primary))]/20 ring-2 ring-[hsl(var(--theme-primary))]/20"
                        : hasEvents
                        ? primaryEvent
                          ? eventTypeStyles[primaryEvent.type] + " shadow-lg"
                          : "bg-gradient-to-br from-slate-100/80 to-slate-200/60 border-slate-300/60 shadow-slate-200/50"
                        : "border-slate-200/40 hover:bg-gradient-to-br hover:from-slate-50/80 hover:to-slate-100/60 hover:border-slate-300/60 hover:shadow-slate-200/30"
                    }`}
                  >
                    <div className={`font-semibold transition-colors mb-1 ${
                      isToday 
                        ? "text-[hsl(var(--theme-primary))]" 
                        : hasEvents 
                          ? "text-slate-800" 
                          : "text-slate-700"
                    }`}>
                      {day}
                    </div>
                    
                    {/* Event indicators */}
                    <div className="flex-1 flex items-center justify-center relative">
                      {hasEvents && (
                        <>
                          <div className="flex items-center justify-center">
                            {eventIcons[primaryEvent?.type || "holiday"]}
                          </div>
                          
                          {/* Multiple events indicator */}
                          {hasMultipleEvents && (
                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-orange-400 to-orange-500 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-lg ring-1 ring-white/50">
                              +{dayEvents.length - 1}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-xs bg-white/95 backdrop-blur-sm border border-slate-200/60 shadow-xl">
                  {hasEvents ? (
                    <div className="space-y-2">
                      <div className="font-semibold text-sm text-slate-800">Events on {day}</div>
                      {dayEvents.map((event, index) => (
                        <div key={index} className="flex items-center gap-2 text-xs">
                          <div className="flex items-center">{eventIcons[event.type]}</div>
                          <span className="text-slate-700">{event.title}</span>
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


      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
        {/* Upcoming Birthdays */}
        <div className="bg-gradient-to-br from-[hsl(var(--theme-primary))]/10 to-[hsl(var(--theme-accent))]/10 rounded-xl p-5 flex flex-col border border-[hsl(var(--theme-primary))]/20 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-[hsl(var(--theme-primary))] rounded-lg flex items-center justify-center">
              <Gift className="w-4 h-4 text-white" />
            </div>
            <p className="font-semibold text-sm text-[hsl(var(--theme-primary))]">Upcoming Birthdays</p>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-3 bg-white/60 rounded-lg p-3 border border-[hsl(var(--theme-primary))]/20">
              <div className="w-9 h-9 rounded-full bg-[hsl(var(--theme-primary))]/10 border-2 border-[hsl(var(--theme-primary))]/20 flex items-center justify-center">
                <Cake className="w-4 h-4 text-[hsl(var(--theme-primary))]" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-[hsl(var(--theme-primary))]">No birthdays to show yet</p>
                <p className="text-xs text-[hsl(var(--theme-secondary))] font-medium leading-relaxed">
                  Upcoming colleague birthdays will appear here when that feature is available for your organization.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="flex flex-col bg-gradient-to-br from-[hsl(var(--theme-primary))]/10 to-[hsl(var(--theme-accent))]/10 rounded-xl p-5 border border-[hsl(var(--theme-primary))]/20 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[hsl(var(--theme-primary))] rounded-lg flex items-center justify-center">
                <PartyPopper className="w-4 h-4 text-white" />
              </div>
              <h4 className="text-sm font-semibold text-[hsl(var(--theme-primary))]">Upcoming Events</h4>
            </div>
            <span className="text-xs text-[hsl(var(--theme-secondary))] font-medium">Official holidays</span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {holidaysLoading && (
              <Card className="p-4 bg-white/70 border border-[hsl(var(--theme-primary))]/20 rounded-lg">
                <p className="text-sm text-[hsl(var(--theme-primary))]">Loading holidays…</p>
              </Card>
            )}

            {!holidaysLoading && upcomingHolidays.length === 0 && (
              <Card className="p-4 bg-white/70 border border-[hsl(var(--theme-primary))]/20 rounded-lg space-y-2">
                <p className="text-sm font-semibold text-[hsl(var(--theme-primary))]">No upcoming holidays</p>
                <p className="text-xs text-[hsl(var(--theme-secondary))] leading-relaxed">
                  None are scheduled from today onward. The calendar above still shows holidays for the month you are viewing when they exist.
                </p>
                {canManageHolidays ? (
                  <p className="text-xs text-[hsl(var(--theme-secondary))] leading-relaxed">
                    To add or edit holidays, go to{" "}
                    <Link
                      href="/admin/organization?tab=holidays"
                      className="font-medium text-[hsl(var(--theme-primary))] underline underline-offset-2 hover:opacity-90"
                    >
                      Organization setup → Holidays
                    </Link>
                    .
                  </p>
                ) : (
                  <p className="text-xs text-[hsl(var(--theme-secondary))] leading-relaxed">
                    Your organization administrator can add official holidays in Organization setup (Holidays).
                  </p>
                )}
              </Card>
            )}

            {!holidaysLoading && upcomingHolidays.map(({ holiday, date }) => (
              <Card
                key={holiday.id}
                className="p-4 bg-white/70 border border-[hsl(var(--theme-primary))]/20 hover:bg-white/90 transition-all hover:shadow-md rounded-lg"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-xs text-[hsl(var(--theme-secondary))] mb-2">
                      <Clock className="w-3 h-3" />
                      <span className="font-medium">{formatMonthDay(date)}</span>
                    </div>
                    <h5 className="text-sm font-semibold text-[hsl(var(--theme-primary))] mb-1">
                      {holiday.name}
                    </h5>
                    <p className="text-xs text-[hsl(var(--theme-secondary))]">
                      {holiday.description || (holiday.is_recurring ? "Recurring holiday" : "Organization holiday")}
                    </p>
                  </div>
                  <div className="ml-2">
                    <div className="w-6 h-6 bg-[hsl(var(--theme-primary))] rounded-full flex items-center justify-center">
                      <Palmtree className="w-3 h-3 text-white" />
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>

    </Card>
  );
};

export default CalendarCard;
