"use client";

import React, { useEffect, useMemo } from "react";
import { Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchAttendances } from "@/store/slices/attendanceSlice";
import { fetchDepartments } from "@/store/slices/organizationSlice";
import { AttendanceStatus } from "@/types/attendance.types";

const DailyAttendanceBarChart = () => {
  const dispatch = useAppDispatch();

  const todayStr = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }, []);

  const { attendances, listLoading: isLoading } = useAppSelector((s) => s.attendance);
  const { departments } = useAppSelector((s) => s.organization);

  useEffect(() => {
    // Stats derived from fetched records (limit: 100). May be approximate for large organisations.
    dispatch(fetchAttendances({ from: todayStr, to: todayStr, limit: 100 }));
    dispatch(fetchDepartments(undefined));
  }, [dispatch, todayStr]);

  // Build per-department attendance data
  const attendanceData = useMemo(() => {
    if (!departments.length) return [];
    const deptMap: Record<number, { name: string; present: number; absent: number; leave: number; total: number }> = {};
    departments.forEach((d) => {
      deptMap[d.id] = { name: d.name, present: 0, absent: 0, leave: 0, total: 0 };
    });
    attendances.forEach((a) => {
      const deptId = a.employees?.department_id;
      if (deptId == null || !deptMap[deptId]) return;
      deptMap[deptId].total += 1;
      if (a.status === AttendanceStatus.PRESENT || a.status === AttendanceStatus.LATE || a.status === AttendanceStatus.HALF_DAY) {
        deptMap[deptId].present += 1;
      } else if (a.status === AttendanceStatus.ABSENT) {
        deptMap[deptId].absent += 1;
      } else if (a.status === AttendanceStatus.ON_LEAVE) {
        deptMap[deptId].leave += 1;
      }
    });
    return Object.values(deptMap)
      .filter((d) => d.total > 0)
      .map((d) => ({
        department: d.name.length > 10 ? d.name.slice(0, 8) + "…" : d.name,
        present: d.present,
        absent: d.absent,
        leave: d.leave,
        total: d.total,
        presentPercentage: d.total > 0 ? Math.round((d.present / d.total) * 100) : 0,
        absentPercentage: d.total > 0 ? Math.round((d.absent / d.total) * 100) : 0,
        leavePercentage: d.total > 0 ? Math.round((d.leave / d.total) * 100) : 0,
      }));
  }, [attendances, departments]);

  // Totals for legend
  const totalEmployees = attendanceData.reduce((s, d) => s + d.total, 0);
  const totalPresent = attendanceData.reduce((s, d) => s + d.present, 0);
  const totalAbsent = attendanceData.reduce((s, d) => s + d.absent, 0);
  const totalLeave = attendanceData.reduce((s, d) => s + d.leave, 0);
  const presentPercentage = totalEmployees > 0 ? Math.round((totalPresent / totalEmployees) * 100) : 0;
  const absentPercentage = totalEmployees > 0 ? Math.round((totalAbsent / totalEmployees) * 100) : 0;
  const leavePercentage = totalEmployees > 0 ? Math.round((totalLeave / totalEmployees) * 100) : 0;

  // Determine Y-axis max
  const yMax = attendanceData.length > 0
    ? Math.ceil(Math.max(...attendanceData.map((d) => d.total)) / 20) * 20 + 20
    : 120;

  return (
    <Card className="p-4 sm:p-6 frosted-glass min-w-0">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 gap-4">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-xl font-semibold text-foreground">
            Daily Attendance Bar Chart
          </h2>
          <Button variant="ghost" size="icon" className="h-5 w-5 hover-theme-primary">
            <Info className="h-4 w-4 text-icon-primary hover-icon-accent transition-colors duration-200" />
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
          {/* Legend */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full shadow-sm" style={{ backgroundColor: "hsl(var(--status-leave))" }} />
              <span className="text-muted-foreground">
                Present{" "}
                <span className="text-foreground font-semibold">
                  {isLoading ? "—" : `${presentPercentage}%`}
                </span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full shadow-sm" style={{ backgroundColor: "hsl(var(--status-absent))" }} />
              <span className="text-muted-foreground">
                Absent{" "}
                <span className="text-foreground font-semibold">
                  {isLoading ? "—" : `${absentPercentage}%`}
                </span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full shadow-sm" style={{ backgroundColor: "hsl(var(--status-present))" }} />
              <span className="text-muted-foreground">
                Leave{" "}
                <span className="text-foreground font-semibold">
                  {isLoading ? "—" : `${leavePercentage}%`}
                </span>
              </span>
            </div>
          </div>

          {/* Period Selector */}
          <Select defaultValue="daily">
            <SelectTrigger className="w-[120px] bg-background border border-theme-primary rounded-lg shadow-sm hover:shadow-md hover:border-theme-secondary transition-all duration-200 text-foreground">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-lg border border-border bg-background shadow-lg">
              <SelectItem value="daily" className="hover-theme-primary text-foreground">Daily</SelectItem>
              <SelectItem value="weekly" className="hover-theme-primary text-foreground">Weekly</SelectItem>
              <SelectItem value="monthly" className="hover-theme-primary text-foreground">Monthly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Chart */}
      <div className="w-full h-[320px] sm:h-[350px]">
        {isLoading ? (
          <div className="flex items-center justify-center h-full text-gray-400">Loading attendance data…</div>
        ) : attendanceData.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400">No attendance data for today</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={attendanceData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="hsl(var(--muted-foreground) / 0.3)"
                strokeWidth={1}
              />
              <Tooltip
                cursor={{ fill: "transparent" }}
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-background/95 backdrop-blur-sm border border-border rounded-lg p-3 shadow-lg">
                        <p className="font-semibold text-foreground mb-2">{label}</p>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "hsl(var(--status-leave))" }} />
                            <span className="text-sm">Present: {data.present} ({data.presentPercentage}%)</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "hsl(var(--status-absent))" }} />
                            <span className="text-sm">Absent: {data.absent} ({data.absentPercentage}%)</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "hsl(var(--status-present))" }} />
                            <span className="text-sm">Leave: {data.leave} ({data.leavePercentage}%)</span>
                          </div>
                          <div className="border-t border-border pt-1 mt-2">
                            <span className="text-sm font-medium">Total: {data.total}</span>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <XAxis
                dataKey="department"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11, fontWeight: 500 }}
                interval={0}
                height={40}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11, fontWeight: 500 }}
                domain={[0, yMax]}
                tickFormatter={(value) => `${value}`}
              />
              {/* Present Bar */}
              <Bar
                dataKey="present"
                stackId="attendance"
                fill="hsl(var(--status-leave))"
                radius={[0, 0, 0, 0]}
                maxBarSize={50}
              />
              {/* Absent Bar */}
              <Bar
                dataKey="absent"
                stackId="attendance"
                fill="hsl(var(--status-absent))"
                radius={[0, 0, 0, 0]}
                maxBarSize={50}
              />
              {/* Leave Bar - Top bar with curved top */}
              <Bar
                dataKey="leave"
                stackId="attendance"
                fill="hsl(var(--status-present))"
                radius={[8, 8, 0, 0]}
                maxBarSize={50}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
};

export default DailyAttendanceBarChart;
