"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchHolidays } from "@/store/slices/organizationSlice";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types/auth.types";
import type { Holiday } from "@/types/organization.types";

const parseHolidayDate = (holiday: Holiday, year: number): Date => {
  const [datePart] = holiday.date.split("T");
  const [sourceYear, month, day] = datePart.split("-").map(Number);
  return new Date(holiday.is_recurring ? year : sourceYear, month - 1, day);
};

const ymd = (value: string): Date => {
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** Extra days after the first one, for a multi-day holiday. */
const extraDays = (holiday: Holiday): number =>
  holiday.end_date
    ? Math.max(0, Math.round((ymd(holiday.end_date).getTime() - ymd(holiday.date).getTime()) / 86_400_000))
    : 0;

const shortDate = (date: Date) =>
  date.toLocaleDateString(undefined, { month: "short", day: "numeric", weekday: "short" });

const UpcomingEventsCard = () => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { holidays, holidaysLoading } = useAppSelector((s) => s.organization);
  const canManageHolidays = user?.role === UserRole.ADMIN;

  useEffect(() => {
    dispatch(fetchHolidays({ year: new Date().getFullYear() }));
  }, [dispatch]);

  const upcomingEvents = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return holidays
      .map((holiday) => {
        const date = parseHolidayDate(holiday, today.getFullYear());
        const endOf = (start: Date) => {
          const end = new Date(start);
          end.setDate(end.getDate() + extraDays(holiday));
          return end;
        };
        if (holiday.is_recurring && endOf(date) < today) {
          date.setFullYear(today.getFullYear() + 1);
        }
        return { holiday, date, end: endOf(date) };
      })
      .filter(({ end }) => end >= today)
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .slice(0, 5);
  }, [holidays]);

  return (
    <div className="frosted-glass rounded-3xl p-4 h-full flex flex-col">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground tracking-wide mb-2">Upcoming Events</h3>
        <p className="text-sm text-foreground/70">Official organization holidays</p>
      </div>

      <div className="space-y-3 flex-1">
        {holidaysLoading && (
          <div className="frosted-glass rounded-xl p-4">
            <p className="text-sm text-foreground/70">Loading holidays…</p>
          </div>
        )}

        {!holidaysLoading && upcomingEvents.length === 0 && (
          <div className="frosted-glass rounded-xl p-4 space-y-2">
            <p className="text-base font-semibold text-foreground">No upcoming holidays</p>
            <p className="text-sm text-foreground/70 leading-relaxed">
              None are scheduled from today onward for your organization.
            </p>
            {canManageHolidays ? (
              <p className="text-sm text-foreground/70 leading-relaxed">
                Add or edit them in{" "}
                <Link
                  href="/admin/organization?tab=holidays"
                  className="font-medium text-foreground underline underline-offset-2 hover:text-[hsl(var(--theme-primary))]"
                >
                  Organization setup → Holidays
                </Link>
                .
              </p>
            ) : (
              <p className="text-sm text-foreground/70 leading-relaxed">
                Your organization administrator can add official holidays in Organization setup (Holidays).
              </p>
            )}
          </div>
        )}

        {!holidaysLoading && upcomingEvents.map(({ holiday, date, end }) => (
          <div 
            key={holiday.id}
            className="group block flex-1"
          >
            <div 
              className="frosted-glass rounded-xl p-4 h-full transition-all duration-300 hover:scale-105 hover:shadow-lg cursor-pointer flex flex-col justify-center group hover-theme-primary"
              style={{
                backgroundColor: `rgba(255, 255, 255, 0.3)`,
                backdropFilter: 'blur(20px)',
                boxShadow: `
                  0 4px 6px -1px rgba(0, 0, 0, 0.1),
                  0 2px 4px -1px rgba(0, 0, 0, 0.06),
                  0 0 0 1px rgba(59, 130, 246, 0.05)
                `
              }}
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-[hsl(var(--theme-primary))]/10 flex items-center justify-center">
                  <CalendarDays className="w-5 h-5 text-[hsl(var(--theme-primary))]" />
                </div>
                <div className="flex-1">
                  <h4 className="text-base font-semibold text-foreground transition-colors duration-200" style={{ opacity: 0.95 }}>
                    {holiday.name}
                  </h4>
                  <p className="text-sm text-foreground/70 mt-1" style={{ opacity: 0.9 }}>
                    {end > date ? `${shortDate(date)} – ${shortDate(end)}` : shortDate(date)}
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-sm font-semibold text-foreground transition-colors duration-200" style={{ opacity: 0.95 }}>
                    {holiday.is_recurring ? "Recurring" : "Holiday"}
                  </div>
                  <div className="text-xs text-foreground/70" style={{ opacity: 0.9 }}>
                    Event
                  </div>
                </div>

                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <ArrowRight className="w-5 h-5 text-[hsl(var(--theme-primary))] transition-colors duration-200" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UpcomingEventsCard;
