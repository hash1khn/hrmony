"use client";

import React, { useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { Users, Clock, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import CalendarCard from "@/components/CalendarCard";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchAttendances } from "@/store/slices/attendanceSlice";
import { fetchDepartments } from "@/store/slices/organizationSlice";
import { AttendanceStatus } from "@/types/attendance.types";

const AttendanceOverview = () => {
  const dispatch = useAppDispatch();

  // Compute "today" and "last 7 days" using local dates
  const todayStr = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }, []);

  const sevenDaysAgoStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }, []);

  const { attendances, listLoading: isLoading } = useAppSelector((s) => s.attendance);
  const { departments } = useAppSelector((s) => s.organization);

  useEffect(() => {
    // Attendance stats derived from fetched records (limit: 100).
    // May be approximate for organisations with more than 100 daily attendance records.
    // A backend aggregate endpoint would be needed for exact counts.
    dispatch(fetchAttendances({ from: sevenDaysAgoStr, to: todayStr, limit: 100 }));
    dispatch(fetchDepartments(undefined));
  }, [dispatch, sevenDaysAgoStr, todayStr]);

  // Split into today and last 7 days for different visualizations
  const todayAttendances = useMemo(
    () => attendances.filter((a) => a.date?.slice(0, 10) === todayStr),
    [attendances, todayStr]
  );

  // Department attendance for "today" bar chart
  const departmentData = useMemo(() => {
    if (!departments.length || !todayAttendances.length) return [];
    const deptMap: Record<number, { name: string; present: number; total: number }> = {};
    departments.forEach((d) => {
      deptMap[d.id] = { name: d.name, present: 0, total: 0 };
    });
    todayAttendances.forEach((a) => {
      const deptId = a.employees?.department_id;
      if (deptId != null && deptMap[deptId]) {
        deptMap[deptId].total += 1;
        if (
          a.status === AttendanceStatus.PRESENT ||
          a.status === AttendanceStatus.LATE ||
          a.status === AttendanceStatus.HALF_DAY
        ) {
          deptMap[deptId].present += 1;
        }
      }
    });
    return Object.values(deptMap)
      .filter((d) => d.total > 0)
      .map((d) => ({
        department: d.name.length > 10 ? d.name.slice(0, 10) + "…" : d.name,
        attendance: d.total > 0 ? Math.round((d.present / d.total) * 100) : 0,
        present: d.present,
        total: d.total,
      }));
  }, [departments, todayAttendances]);

  // 7-day trend: attendance % per day
  const trendData = useMemo(() => {
    const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dayMap: Record<string, { present: number; total: number; label: string }> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      dayMap[key] = { present: 0, total: 0, label: DAY_LABELS[d.getDay()] };
    }
    attendances.forEach((a) => {
      const key = a.date?.slice(0, 10) ?? "";
      if (!dayMap[key]) return;
      dayMap[key].total += 1;
      if (
        a.status === AttendanceStatus.PRESENT ||
        a.status === AttendanceStatus.LATE ||
        a.status === AttendanceStatus.HALF_DAY
      ) {
        dayMap[key].present += 1;
      }
    });
    return Object.entries(dayMap).map(([, v]) => ({
      day: v.label,
      attendance: v.total > 0 ? Math.round((v.present / v.total) * 100) : 0,
    }));
  }, [attendances]);

  // Today's employee list (up to 6 entries)
  const employeeList = useMemo(() => {
    return todayAttendances.slice(0, 6).map((a) => {
      const userInfo = a.employees?.users_employees_user_idTousers;
      const firstName = userInfo?.first_name ?? "";
      const lastName = userInfo?.last_name ?? "";
      const name = `${firstName} ${lastName}`.trim() || `Employee #${a.employee_id}`;
      const checkIn = a.check_in_time
        ? new Date(a.check_in_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : "-";
      let statusLabel = "Present";
      if (a.status === AttendanceStatus.ABSENT) statusLabel = "Absent";
      else if (a.status === AttendanceStatus.LATE) statusLabel = "Late";
      else if (a.status === AttendanceStatus.ON_LEAVE) statusLabel = "On Leave";
      const deptId = a.employees?.department_id;
      const dept = deptId != null ? (departments.find((d) => d.id === deptId)?.name ?? "") : "";
      return { name, checkIn, status: statusLabel, department: dept };
    });
  }, [todayAttendances, departments]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Present":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-green-800 shadow-none hover:bg-transparent"><CheckCircle className="w-3 h-3 mr-1" />Present</Badge>;
      case "Late":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-yellow-800 shadow-none hover:bg-transparent"><Clock className="w-3 h-3 mr-1" />Late</Badge>;
      case "Absent":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-red-800 shadow-none hover:bg-transparent"><XCircle className="w-3 h-3 mr-1" />Absent</Badge>;
      case "On Leave":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-blue-800 shadow-none hover:bg-transparent"><AlertTriangle className="w-3 h-3 mr-1" />On Leave</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Attendance Chart */}
        <Card className="p-6 frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Attendance by Department
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center h-[300px] text-gray-400">Loading…</div>
            ) : departmentData.length === 0 ? (
              <div className="flex items-center justify-center h-[300px] text-gray-400">No attendance data for today</div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={departmentData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="department" />
                  <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                  <Tooltip
                    formatter={(value) => [`${value}%`, "Attendance"]}
                    labelFormatter={(label) => `Department: ${label}`}
                  />
                  <Bar
                    dataKey="attendance"
                    fill={`hsl(var(--theme-primary))`}
                    radius={[12, 12, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* 7-Day Trend Chart */}
        <Card className="p-6 frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Attendance Trend (Last 7 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center h-[300px] text-gray-400">Loading…</div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                  <Tooltip
                    formatter={(value) => [`${value}%`, "Attendance"]}
                    labelFormatter={(label) => `Day: ${label}`}
                  />
                  <Line
                    type="monotone"
                    dataKey="attendance"
                    stroke={`hsl(var(--theme-primary))`}
                    strokeWidth={3}
                    dot={{ fill: `hsl(var(--theme-primary))`, strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Employee Attendance Table and Calendar - Side by Side */}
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
              <div className="py-8 text-center text-gray-400">Loading…</div>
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

        {/* Calendar Card */}
        <CalendarCard />
      </div>
    </div>
  );
};

export default AttendanceOverview;
