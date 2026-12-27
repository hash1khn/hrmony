"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/data-states";
import { ScrollRegion } from "@/components/ui/scroll-region";
import { extractPaginatedLeaves } from "@/hooks/useHrLeaves";
import { apiClient } from "@/lib/api";
import { localDateString } from "@/lib/dateUtils";
import {
  buildMonthGrid,
  collectPages,
  gridRange,
  halfDayChipLabel,
  holidaysByDay,
  leavesByDay,
  mergeCalendarLeaves,
  shiftMonth,
  shouldFetchOwnLeave,
  statusTone,
  toCalendarLeave,
  truncationNote,
  type CalendarLeave,
} from "@/lib/leaveCalendar";
import { cn } from "@/lib/utils";
import type { LeaveListQueryParams, LeaveType } from "@/types/leave.types";
import type { Department } from "@/types/department.types";
import type { CalendarFeedItem } from "@/types/organization.types";

const PAGE_LIMIT = 100;
const MAX_PAGES = 10;
const MAX_CHIPS = 3;
const ALL = "all";
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
type StatusFilter = typeof ALL | NonNullable<LeaveListQueryParams["status"]>;

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: ALL, label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];
const LEGEND = ["pending", "approved", "rejected"] as const;

interface LeaveCalendarProps {
  showDepartmentFilter?: boolean;
  includeOwnLeave?: boolean;
}

function formatDayLabel(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatMonthLabel(year: number, month: number): string {
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function LeaveCalendar({ showDepartmentFilter = true, includeOwnLeave = false }: LeaveCalendarProps) {
  const todayKey = localDateString();
  const [year, setYear] = useState(() => Number(todayKey.slice(0, 4)));
  const [month, setMonth] = useState(() => Number(todayKey.slice(5, 7)));
  const [status, setStatus] = useState<StatusFilter>(ALL);
  const [leaveTypeId, setLeaveTypeId] = useState(ALL);
  const [departmentId, setDepartmentId] = useState(ALL);
  const [showHolidays, setShowHolidays] = useState(true);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [leaves, setLeaves] = useState<CalendarLeave[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [ownLeaveError, setOwnLeaveError] = useState(false);
  const [truncated, setTruncated] = useState(false);
  const [holidays, setHolidays] = useState<CalendarFeedItem[]>([]);
  const [holidayError, setHolidayError] = useState(false);
  const [leaveTypesError, setLeaveTypesError] = useState(false);
  const [departmentsError, setDepartmentsError] = useState(false);
  const [expandedDay, setExpandedDay] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const leaveRequestId = useRef(0);
  const holidayRequestId = useRef(0);

  const weeks = useMemo(() => buildMonthGrid(year, month), [year, month]);
  const gridDays = useMemo(() => weeks.flat(), [weeks]);

  useEffect(() => {
    let active = true;
    apiClient
      .getLeaveTypes()
      .then((res) => active && setLeaveTypes(Array.isArray(res?.data) ? res.data : []))
      .catch(() => active && setLeaveTypesError(true));
    if (showDepartmentFilter) {
      apiClient
        .getDepartments({ limit: 100 })
        .then((res) => {
          const data = res?.data as unknown as { items?: Department[] } | Department[] | undefined;
          const list = Array.isArray(data) ? data : data?.items ?? [];
          if (active) setDepartments(list);
        })
        .catch(() => active && setDepartmentsError(true));
    }
    return () => {
      active = false;
    };
  }, [showDepartmentFilter]);

  useEffect(() => {
    const requestId = ++leaveRequestId.current;
    const { from, to } = gridRange(year, month);
    setLoading(true);
    setError(false);
    setOwnLeaveError(false);
    setTruncated(false);
    const isStale = () => requestId !== leaveRequestId.current;
    const load = (fetcher: (page: number) => Promise<unknown>) =>
      collectPages(
        async (page) => {
          const { items, pagination } = extractPaginatedLeaves(await fetcher(page));
          const parsed = items.map(toCalendarLeave).filter((l): l is CalendarLeave => l !== null);
          return { items: parsed, hasNext: Boolean(pagination?.hasNext) };
        },
        MAX_PAGES,
        isStale
      );
    (async () => {
      const [team, own] = await Promise.all([
        load((page) =>
          apiClient.getLeaves({
            from,
            to,
            limit: PAGE_LIMIT,
            page,
            ...(status !== ALL ? { status } : {}),
            ...(leaveTypeId !== ALL ? { leave_type_id: Number(leaveTypeId) } : {}),
            ...(showDepartmentFilter && departmentId !== ALL ? { department_id: Number(departmentId) } : {}),
          })
        ),
        shouldFetchOwnLeave(includeOwnLeave, departmentId)
          ? load((page) =>
              apiClient.getMyLeaves({
                from,
                to,
                limit: PAGE_LIMIT,
                page,
                ...(status !== ALL ? { status } : {}),
              })
            ).catch(() => {
              if (!isStale()) setOwnLeaveError(true);
              return { items: [] as CalendarLeave[], truncated: false };
            })
          : Promise.resolve({ items: [] as CalendarLeave[], truncated: false }),
      ]);
      if (isStale()) return;
      setLeaves(mergeCalendarLeaves(team.items, own.items, leaveTypeId !== ALL ? Number(leaveTypeId) : null));
      setTruncated(team.truncated || own.truncated);
      setLoading(false);
    })().catch(() => {
      if (isStale()) return;
      setLeaves([]);
      setTruncated(false);
      setError(true);
      setLoading(false);
    });
    return () => {
      if (leaveRequestId.current === requestId) leaveRequestId.current += 1;
    };
  }, [year, month, status, leaveTypeId, departmentId, showDepartmentFilter, includeOwnLeave, reloadKey]);

  useEffect(() => {
    const requestId = ++holidayRequestId.current;
    setHolidayError(false);
    if (!showHolidays) {
      setHolidays([]);
      return;
    }
    const { from, to } = gridRange(year, month);
    apiClient
      .getCalendarFeed({ from, to, include: ["holidays"] })
      .then((res) => {
        if (requestId !== holidayRequestId.current) return;
        setHolidays(Array.isArray(res?.data) ? res.data : []);
      })
      .catch(() => {
        if (requestId !== holidayRequestId.current) return;
        setHolidays([]);
        setHolidayError(true);
      });
    return () => {
      if (holidayRequestId.current === requestId) holidayRequestId.current += 1;
    };
  }, [year, month, showHolidays, reloadKey]);

  const visibleLeaves = useMemo(
    () => (status === "cancelled" ? leaves : leaves.filter((l) => l.status !== "cancelled")),
    [leaves, status]
  );
  const leaveMap = useMemo(() => leavesByDay(visibleLeaves, gridDays), [visibleLeaves, gridDays]);
  const holidayMap = useMemo(() => holidaysByDay(holidays, gridDays), [holidays, gridDays]);
  const hasLeaves = Object.keys(leaveMap).length > 0;

  const goTo = (delta: number) => {
    const next = shiftMonth(year, month, delta);
    setYear(next.year);
    setMonth(next.month);
    setExpandedDay(null);
  };

  const goToday = () => {
    setYear(Number(todayKey.slice(0, 4)));
    setMonth(Number(todayKey.slice(5, 7)));
    setExpandedDay(null);
  };

  const monthPrefix = `${year}-${String(month).padStart(2, "0")}`;

  return (
    <Card className="w-full min-w-0 max-w-full overflow-hidden rounded-2xl" data-testid="leave-calendar">
      <CardContent className="min-w-0 space-y-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous month"
              data-testid="calendar-prev"
              onClick={() => goTo(-1)}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Next month"
              data-testid="calendar-next"
              onClick={() => goTo(1)}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="outline" size="sm" data-testid="calendar-today" onClick={goToday}>
              Today
            </Button>
            <h2 className="ml-2 text-lg font-semibold" data-testid="calendar-month-label" aria-live="polite">
              {formatMonthLabel(year, month)}
            </h2>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Switch
              id="leave-calendar-holidays"
              checked={showHolidays}
              onCheckedChange={setShowHolidays}
              aria-label="Show holidays"
              data-testid="calendar-holidays-toggle"
            />
            <label htmlFor="leave-calendar-holidays">Show holidays</label>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Select value={status} onValueChange={(v) => setStatus(STATUS_OPTIONS.find((o) => o.value === v)?.value ?? ALL)}>
            <SelectTrigger className="w-full sm:w-44" aria-label="Filter by status" data-testid="calendar-filter-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={leaveTypeId} onValueChange={setLeaveTypeId}>
            <SelectTrigger className="w-full sm:w-48" aria-label="Filter by leave type" data-testid="calendar-filter-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All leave types</SelectItem>
              {leaveTypes.map((t) => (
                <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {showDepartmentFilter ? (
            <Select value={departmentId} onValueChange={setDepartmentId}>
              <SelectTrigger
                className="w-full sm:w-48"
                aria-label="Filter by department"
                data-testid="calendar-filter-department"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All departments</SelectItem>
                {departments.map((d) => (
                  <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}
          {leaveTypesError || (showDepartmentFilter && departmentsError) ? (
            <p role="status" className="self-center text-sm text-muted-foreground" data-testid="calendar-filters-error">
              {leaveTypesError && showDepartmentFilter && departmentsError
                ? "Leave types and departments could not be loaded."
                : leaveTypesError
                  ? "Leave types could not be loaded."
                  : "Departments could not be loaded."}
            </p>
          ) : null}
        </div>

        <ul className="flex flex-wrap items-center gap-2 text-xs" aria-label="Legend" data-testid="calendar-legend">
          {LEGEND.map((s) => (
            <li key={s}>
              <StatusBadge status={s} />
            </li>
          ))}
          {status === "cancelled" ? (
            <li>
              <StatusBadge status="cancelled" />
            </li>
          ) : null}
          {showHolidays ? (
            <li>
              <Badge variant="outline" className="border-dashed text-muted-foreground">Holiday</Badge>
            </li>
          ) : null}
        </ul>

        {holidayError && showHolidays ? (
          <p role="status" className="text-sm text-muted-foreground" data-testid="calendar-holiday-error">
            Holidays could not be loaded. Leave is still shown.
          </p>
        ) : null}
        {ownLeaveError && includeOwnLeave && !error ? (
          <p role="status" className="text-sm text-muted-foreground" data-testid="calendar-own-leave-error">
            Your own leave could not be loaded.
          </p>
        ) : null}
        {truncated ? (
          <p role="status" className="text-sm text-muted-foreground" data-testid="calendar-truncated">
            {truncationNote(MAX_PAGES * PAGE_LIMIT, includeOwnLeave)}
          </p>
        ) : null}

        {error ? (
          <ErrorState title="Could not load the leave calendar." onRetry={() => setReloadKey((k) => k + 1)} />
        ) : (
          <div className="relative">
            {loading ? <LoadingState label="Loading leave calendar..." /> : null}
            {!loading && !hasLeaves ? (
              <div data-testid="calendar-empty">
                <EmptyState
                  icon={CalendarDays}
                  title="No leave this month"
                  description="Nobody has leave in this period for the selected filters."
                />
              </div>
            ) : null}
            <ScrollRegion label="Leave calendar, scroll sideways to see all days" className="max-w-full">
              <div
                role="table"
                aria-label={`Leave calendar, ${formatMonthLabel(year, month)}`}
                aria-busy={loading}
                className={cn("min-w-[640px]", loading && "opacity-50")}
                data-testid="calendar-grid"
              >
                <div role="row" className="grid grid-cols-[repeat(7,minmax(0,1fr))] border-b text-xs font-medium text-muted-foreground">
                  {WEEKDAYS.map((w) => (
                    <div key={w} role="columnheader" className="px-2 py-1.5 text-center">{w}</div>
                  ))}
                </div>
                {weeks.map((week) => (
                  <div key={week[0]} role="row" className="grid grid-cols-[repeat(7,minmax(0,1fr))]">
                    {week.map((key) => {
                      const dayLeaves = leaveMap[key] ?? [];
                      const dayHolidays = showHolidays ? holidayMap[key] ?? [] : [];
                      const expanded = expandedDay === key;
                      const shown = expanded ? dayLeaves : dayLeaves.slice(0, MAX_CHIPS);
                      const hidden = dayLeaves.length - shown.length;
                      return (
                        <div
                          key={key}
                          role="cell"
                          aria-label={formatDayLabel(key)}
                          data-testid={`calendar-day-${key}`}
                          data-today={key === todayKey ? "true" : undefined}
                          className={cn(
                            "min-h-24 border-b border-r p-1 text-xs",
                            !key.startsWith(monthPrefix) && "bg-muted/40 text-muted-foreground",
                            key === todayKey && "ring-2 ring-inset ring-primary"
                          )}
                        >
                          <div className="mb-1 font-medium">{Number(key.slice(8, 10))}</div>
                          <ul className="space-y-1">
                            {dayHolidays.map((h, i) => (
                              <li
                                key={`${h.id}-${i}`}
                                data-testid="holiday-chip"
                                title={h.title}
                                className="truncate rounded border border-dashed px-1 py-0.5 text-muted-foreground"
                              >
                                {h.title}
                              </li>
                            ))}
                            {shown.map((l) => {
                              const half = halfDayChipLabel(l.halfDaySession);
                              const tone = statusTone(l.status);
                              const StatusIcon = tone.icon;
                              return (
                                <li
                                  key={l.id}
                                  data-testid="leave-chip"
                                  data-status={l.status}
                                  title={`${l.employeeName}, ${l.leaveType}, ${l.status}`}
                                  className={cn("truncate rounded border px-1 py-0.5", tone.className)}
                                >
                                  <StatusIcon
                                    className="mr-1 inline h-3 w-3 shrink-0 align-[-2px]"
                                    aria-hidden="true"
                                    data-testid="status-marker"
                                  />
                                  {half ? <span className="mr-1 font-semibold" data-testid="half-day-marker">{half}</span> : null}
                                  {l.employeeName}
                                  <span className="sr-only">, {l.leaveType}, {l.status}</span>
                                </li>
                              );
                            })}
                          </ul>
                          {hidden > 0 || expanded ? (
                            <button
                              type="button"
                              data-testid="calendar-more"
                              aria-expanded={expanded}
                              aria-label={
                                expanded
                                  ? `Show fewer leave requests on ${formatDayLabel(key)}`
                                  : `Show ${hidden} more leave ${hidden === 1 ? "request" : "requests"} on ${formatDayLabel(key)}`
                              }
                              className="mt-1 text-xs font-medium text-primary underline-offset-2 hover:underline"
                              onClick={() => setExpandedDay(expanded ? null : key)}
                            >
                              {expanded ? "Show less" : `+${hidden} more`}
                            </button>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </ScrollRegion>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
