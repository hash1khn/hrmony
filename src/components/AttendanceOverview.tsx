"use client";

import React, { useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line,
} from "recharts";
import { Users, Clock } from "lucide-react";
import CalendarCard from "@/components/CalendarCard";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchAttendances } from "@/store/slices/attendanceSlice";
import { fetchDepartments } from "@/store/slices/organizationSlice";
import { AttendanceStatus, type Attendance } from "@/types/attendance.types";
import { localDateString, localDateStringDaysAgo, toLocalDateKey } from "@/lib/dateUtils";
import { computeDepartmentDayRollup } from "@/lib/departmentDayRollup";
import { useActiveEmployeeRoster } from "@/hooks/useActiveEmployeeRoster";

/** Normalize API / Prisma enum quirks (spacing, casing). */
function normStatus(status: unknown): string {
  return String(status ?? "").trim().toLowerCase().replace(/\s+/g, "_");
}

/**
 * An employee row counts as "attended" when:
 *  a) they have a check-in timestamp (most reliable), OR
 *  b) their status is present / late / half_day (covers manually-entered rows).
 */
function hasAttended(a: Attendance): boolean {
  if (a.check_in_time) return true;
  const s = normStatus(a.status);
  return s === AttendanceStatus.PRESENT || s === AttendanceStatus.LATE || s === AttendanceStatus.HALF_DAY;
}

const AttendanceOverview = ({ bottomLeftSlot }: { bottomLeftSlot?: React.ReactNode }) => {
  const dispatch = useAppDispatch();
  const { roster, loading: rosterLoading } = useActiveEmployeeRoster();

  // Stable date strings — memoized so useEffect deps don't flicker between renders
  const todayStr = useMemo(() => localDateString(), []);
  const sevenDaysAgoStr = useMemo(() => localDateStringDaysAgo(6), []);

  const { attendances, listLoading: isLoading } = useAppSelector((s) => s.attendance);
  const { departments } = useAppSelector((s) => s.organization);
  const deptChartLoading = isLoading || rosterLoading;

  useEffect(() => {
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
    let cancelled = false;
    void (async () => {
      try {
        await dispatch(
          fetchAttendances({ from: sevenDaysAgoStr, to: todayStr, limit: 500, page: 1 }),
        ).unwrap();
        if (!cancelled) {
          await dispatch(
            fetchAttendances({
              from: todayStr,
              to: todayStr,
              limit: 500,
              page: 1,
              mergeIntoState: true,
            }),
          ).unwrap();
        }
      } catch {
        // Errors are stored on the slice; charts still render from partial data.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dispatch, sevenDaysAgoStr, todayStr]);

  // Today's attendance rows (matched by local calendar date)
  const todayAttendances = useMemo(
    () => attendances.filter((a) => toLocalDateKey(a.date) === todayStr),
    [attendances, todayStr],
  );

  // Department bar chart data
  const departmentData = useMemo(() => {
    // Roster + today's rows (same logic as admin DailyAttendanceBarChart). HR and admin
    // both load roster via employee search and today via /attendance — avoids counting
    // only direct reports from /attendance/my-team, which skewed department totals.
    const buildFromRoster = () =>
      computeDepartmentDayRollup(departments, roster, todayAttendances).map((r) => {
        const favorable = r.present + r.leave;
        return {
          department: r.name.length > 12 ? r.name.slice(0, 12) + "\u2026" : r.name,
          present: favorable,
          total: r.total,
          attendance: Math.round((favorable / Math.max(r.total, 1)) * 100),
          countLabel: "present or on leave (roster + today attendance)",
        };
      });

    const buildFromAttendanceRowsOnly = () => {
      const deptMap: Record<number, { name: string; present: number; total: number }> = {};
      departments.forEach((d) => {
        deptMap[d.id] = { name: d.name, present: 0, total: 0 };
      });

      todayAttendances.forEach((a) => {
        const deptId = a.employees?.department_id;
        if (deptId == null) return;
        if (!deptMap[deptId]) {
          deptMap[deptId] = {
            name: departments.find((d) => d.id === deptId)?.name ?? `Dept #${deptId}`,
            present: 0,
            total: 0,
          };
        }
        deptMap[deptId].total += 1;
        if (hasAttended(a)) deptMap[deptId].present += 1;
      });

      return Object.values(deptMap)
        .filter((d) => d.total > 0)
        .map((d) => ({
          department: d.name.length > 12 ? d.name.slice(0, 12) + "\u2026" : d.name,
          present: d.present,
          total: d.total,
          attendance: Math.round((d.present / Math.max(d.total, 1)) * 100),
          countLabel: "with check-in (rows only)",
        }));
    };

    if (roster.length > 0) return buildFromRoster();
    return buildFromAttendanceRowsOnly();
  }, [departments, todayAttendances, roster]);

  // 7-day trend — null rate for days with no data so the line doesn't render a misleading 0
  const trendData = useMemo(() => {
    const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dayMap: Record<string, { present: number; total: number; label: string }> = {};

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dayMap[localDateString(d)] = { present: 0, total: 0, label: DAY_LABELS[d.getDay()] };
    }

    attendances.forEach((a) => {
      const key = toLocalDateKey(a.date);
      if (!dayMap[key]) return;
      dayMap[key].total += 1;
      if (hasAttended(a)) dayMap[key].present += 1;
    });

    return Object.entries(dayMap).map(([, v]) => ({
      day: v.label,
      present: v.present,
      total: v.total,
      rate: v.total > 0 ? Math.round((v.present / v.total) * 100) : null,
    }));
  }, [attendances]);

  const trendHasData = trendData.some((d) => d.total > 0);

  return (
    <div className="space-y-6">
      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Attendance Chart */}
        <Card className="frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl overflow-hidden">
          <CardHeader className="px-6 pt-6 pb-2">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Attendance by Department
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            {deptChartLoading ? (
              <div className="flex items-center justify-center h-[300px] text-gray-400">Loading&hellip;</div>
            ) : departmentData.length === 0 ? (
              <div className="flex items-center justify-center h-[300px] text-gray-400 text-sm">
                No attendance data for today
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={departmentData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="department" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tickFormatter={(v: number) => `${v}%`} tick={{ fontSize: 12 }} width={40} />
                  <Tooltip
                    formatter={(
                      value: number,
                      _name: string,
                      props: { payload?: { present?: number; total?: number; countLabel?: string } },
                    ) => {
                      const p = props.payload?.present ?? 0;
                      const t = props.payload?.total ?? 0;
                      const suffix = props.payload?.countLabel?.trim();
                      const detail = suffix ? `${p}/${t} ${suffix}` : `${p}/${t}`;
                      return [`${value}% (${detail})`, "Attendance"];
                    }}
                    labelFormatter={(label: string) => `Department: ${label}`}
                  />
                  <Bar dataKey="attendance" fill="hsl(var(--theme-primary))" radius={[8, 8, 0, 0]} maxBarSize={60} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* 7-Day Trend Chart */}
        <Card className="frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl overflow-hidden">
          <CardHeader className="px-6 pt-6 pb-2">
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Attendance Trend (Last 7 Days)
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            {isLoading ? (
              <div className="flex items-center justify-center h-[300px] text-gray-400">Loading&hellip;</div>
            ) : !trendHasData ? (
              <div className="flex items-center justify-center h-[300px] text-gray-400 text-sm">
                No attendance records in the last 7 days
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trendData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tickFormatter={(v: number) => `${v}%`} tick={{ fontSize: 12 }} width={40} />
                  <Tooltip
                    formatter={(value: number | string, _name: string, props: { payload?: { present?: number; total?: number } }) => {
                      if (value == null) return ["No data", "Attendance"];
                      return [`${value}% (${props.payload?.present ?? 0}/${props.payload?.total ?? 0})`, "Attendance"];
                    }}
                    labelFormatter={(label: string) => `Day: ${label}`}
                  />
                  <Line
                    type="monotone"
                    dataKey="rate"
                    stroke="hsl(var(--theme-primary))"
                    strokeWidth={3}
                    dot={{ fill: "hsl(var(--theme-primary))", strokeWidth: 2, r: 5 }}
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Today’s Attendance card removed here — HR dashboard passes Leave + Ticket via bottomLeftSlot. */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="min-w-0">{bottomLeftSlot}</div>
        <div className="min-w-0 w-full">
          <CalendarCard />
        </div>
      </div>
    </div>
  );
};

export default AttendanceOverview;
