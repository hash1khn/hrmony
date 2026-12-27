"use client";

import React, { useRef, useState, useEffect, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { apiClient } from "@/lib/api";
import type { EmployeesReportSummary } from "@/types/report.types";
import { plural } from "@/lib/utils";

const CHART_COLORS = [
  "hsl(var(--admin-primary))",
  "hsl(var(--admin-secondary))",
  "hsl(var(--admin-accent))",
  "hsl(var(--theme-primary))",
  "hsl(var(--theme-secondary))",
  "hsl(var(--theme-accent))",
];

interface DepartmentData {
  name: string;
  value: number;
  percentage: number;
  color: string;
}

const TotalEmployeeCard = () => {
  // The employees report counts every employee on the server, so shares stay right above one page of employees.
  const [headcount, setHeadcount] = useState<EmployeesReportSummary | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    apiClient
      .getEmployeeReport({ page: 1, limit: 1 })
      .then((response) => setHeadcount((response.data?.summary as EmployeesReportSummary | undefined) ?? null))
      .catch(() => setFailed(true));
  }, []);

  const totalCount = headcount?.total_headcount ?? 0;
  const isLoading = !headcount && !failed;
  const departmentData: DepartmentData[] = useMemo(
    () =>
      [...(headcount?.by_department ?? [])]
        .sort((a, b) => b.headcount - a.headcount)
        .slice(0, CHART_COLORS.length)
        .map((department, i) => ({
          name: department.department_name ?? "No Department",
          value: department.headcount,
          percentage: Math.round((department.headcount / (totalCount || 1)) * 100),
          color: CHART_COLORS[i],
        })),
    [headcount, totalCount],
  );

  const chartRef = useRef<HTMLDivElement>(null);
  const [chartSize, setChartSize] = useState({ inner: 40, outer: 70 });

  useEffect(() => {
    const updateSize = () => {
      if (chartRef.current) {
        const width = chartRef.current.offsetWidth;
        setChartSize({
          inner: Math.round(width * 0.25),
          outer: Math.round(width * 0.44),
        });
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: DepartmentData }> }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-background/95 border border-border rounded-lg p-3 shadow-lg">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: data.color }} />
            <span className="text-sm font-medium">{data.name}</span>
          </div>
          <div className="text-sm text-muted-foreground">
            {plural(data.value, "employee")} ({data.percentage}%)
          </div>
        </div>
      );
    }
    return null;
  };

  // Fallback empty slice so the donut still renders while loading
  const chartData = departmentData.length > 0
    ? departmentData
    : [{ name: "", value: 1, percentage: 0, color: "hsl(var(--muted))" }];

  return (
    <Card className="h-full p-3 sm:p-5 transition-all rounded-2xl cursor-default flex flex-col relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-muted/40 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>

      {/* Main Content */}
      <div className="flex flex-col items-center justify-center h-full relative z-10">
        {/* Title */}
        <h3 className="text-xs sm:text-lg font-semibold text-gray-700 mb-2 sm:mb-4">Total Employee</h3>

        {/* Centered Donut Chart */}
        <div ref={chartRef} className="relative w-full max-w-[10rem] aspect-square mb-2 sm:mb-4">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={chartSize.inner}
                outerRadius={chartSize.outer}
                paddingAngle={2}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              {departmentData.length > 0 && <Tooltip content={<CustomTooltip />} />}
            </PieChart>
          </ResponsiveContainer>

          {/* Center Content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <div className="text-xl sm:text-2xl font-light text-foreground">
              {headcount ? totalCount : "—"}
            </div>
            <div className="text-xs text-muted-foreground">
              Employee
            </div>
          </div>
        </div>

        {/* Department Breakdown */}
        {isLoading ? (
          <div className="text-xs text-muted-foreground">Loading…</div>
        ) : departmentData.length === 0 ? (
          <div className="text-center text-xs text-muted-foreground">{failed ? "Could not load. Refresh to try again." : "No data"}</div>
        ) : (
          <div className="flex flex-wrap gap-1 sm:gap-2 justify-center">
            {departmentData.slice(0, 3).map((dept) => (
              <div key={dept.name} className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: dept.color }} />
                <span className="text-xs text-gray-600">
                  {dept.name} ({dept.percentage}%)
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};

export default TotalEmployeeCard;
