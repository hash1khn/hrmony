"use client";

import React, { useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line,
} from "recharts";
import { Users, Clock, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import CalendarCard from "@/components/CalendarCard";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchAttendances } from "@/store/slices/attendanceSlice";
import { fetchDepartments } from "@/store/slices/organizationSlice";
import { AttendanceStatus, type Attendance } from "@/types/attendance.types";
import { localDateString, localDateStringDaysAgo, toLocalDateKey } from "@/lib/dateUtils";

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

function getLabel(a: Attendance): string {
  const s = normStatus(a.status);
  if (s === AttendanceStatus.ABSENT) return "Absent";
  if (s === AttendanceStatus.LATE) return "Late";
  if (s === AttendanceStatus.ON_LEAVE) return "On Leave";
  if (s === AttendanceStatus.HALF_DAY) return "Half Day";
  if (s === AttendanceStatus.HOLIDAY) return "Holiday";
  if (s === AttendanceStatus.WEEKEND) return "Weekend";
  return "Present";
}

const AttendanceOverview = () => {
  const dispatch = useAppDispatch();

  // Stable date strings — memoized so useEffect deps don't flicker between renders
  const todayStr = useMemo(() => localDateString(), []);
  const sevenDaysAgoStr = useMemo(() => localDateStringDaysAgo(6), []);

  const { attendances, listLoading: isLoading } = useAppSelector((s) => s.attendance);
  const { departments } = useAppSelector((s) => s.organization);

  useEffect(() => {
    dispatch(fetchAttendances({ from: sevenDaysAgoStr, to: todayStr, limit: 500 }));
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
  }, [dispatch, sevenDaysAgoStr, todayStr]);

  // Today's attendance rows (matched by local calendar date)
  const todayAttendances = useMemo(
    () => attendances.filter((a) => toLocalDateKey(a.date) === todayStr),
    [attendances, todayStr],
  );

  // Department bar chart — seeded from departments, counted from today's rows
  const departmentData = useMemo(() => {
    const deptMap: Record<number, { name: string; present: number; total: number }> = {};
    departments.forEach((d) => { deptMap[d.id] = { name: d.name, present: 0, total: 0 }; });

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
      }));
  }, [departments, todayAttendances]);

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

  // Today's employee list (up to 8 entries)
  const employeeList = useMemo(() => {
    return todayAttendances.slice(0, 8).map((a) => {
      const userInfo = a.employees?.users_employees_user_idTousers;
      const firstName = userInfo?.first_name ?? "";
      const lastName = userInfo?.last_name ?? "";
      const name = `${firstName} ${lastName}`.trim() || `Employee #${a.employee_id}`;
      const checkIn = a.check_in_time
        ? new Date(a.check_in_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : "\u2014";
      const deptId = a.employees?.department_id;
      const dept = deptId != null ? (departments.find((d) => d.id === deptId)?.name ?? "") : "";
      return { name, checkIn, status: getLabel(a), department: dept };
    });
  }, [todayAttendances, departments]);

  const getStatusBadge = (s: string) => {
    switch (s) {
      case "Present":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-green-800 shadow-none hover:bg-transparent"><CheckCircle className="w-3 h-3 mr-1" />Present</Badge>;
      case "Late":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-yellow-800 shadow-none hover:bg-transparent"><Clock className="w-3 h-3 mr-1" />Late</Badge>;
      case "Absent":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-red-800 shadow-none hover:bg-transparent"><XCircle className="w-3 h-3 mr-1" />Absent</Badge>;
      case "On Leave":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-blue-800 shadow-none hover:bg-transparent"><AlertTriangle className="w-3 h-3 mr-1" />On Leave</Badge>;
      default:
        return <Badge variant="secondary">{s}</Badge>;
    }
  };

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
            {isLoading ? (
              <div className="flex items-center justify-center h-[300px] text-gray-400">Loading&hellip;</div>
            ) : departmentData.length === 0 ? (
              <div className="flex items-center justify-center h-[300px] text-gray-400 text-sm">
                No attendance records for today
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={departmentData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="department" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tickFormatter={(v: number) => `${v}%`} tick={{ fontSize: 12 }} width={40} />
                  <Tooltip
                    formatter={(value: number, _name: string, props: { payload?: { present?: number; total?: number } }) => [
                      `${value}% (${props.payload?.present ?? 0}/${props.payload?.total ?? 0} employees)`,
                      "Attendance",
                    ]}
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

      {/* Today's Employee List and Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <CheckCircle className="w-4 h-4" />
              Today&apos;s Attendance
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {isLoading ? (
              <div className="py-8 text-center text-gray-400">Loading&hellip;</div>
            ) : employeeList.length === 0 ? (
              <div className="py-8 text-center text-gray-400">No attendance records for today</div>
            ) : (
              <div className="space-y-2">
                {employeeList.map((employee, index) => (
                  <div key={index} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                        <span className="text-xs font-semibold text-gray-600">
                          {employee.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{employee.name}</p>
                        <p className="text-xs text-gray-500">{employee.department}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">{employee.checkIn}</span>
                      {getStatusBadge(employee.status)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <CalendarCard />
      </div>
    </div>
  );
};

export default AttendanceOverview;
