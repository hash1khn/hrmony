"use client";

import React, { useRef, useState, useEffect, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchEmployees } from "@/store/slices/employeesSlice";
import { fetchDepartments } from "@/store/slices/organizationSlice";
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
  const dispatch = useAppDispatch();
  const { employees, totalCount, isLoading } = useAppSelector((s) => s.employees);

  useEffect(() => {
    dispatch(fetchEmployees({ pageSize: 100 }));
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
  }, [dispatch]);

  // Group employees by department name on each row (do not require /department/search to succeed first).
  const departmentData: DepartmentData[] = useMemo(() => {
    if (!employees.length) return [];

    const deptMap: Record<string, number> = {};
    employees.forEach((emp) => {
      const deptName = (emp.department && emp.department.trim()) || "Other";
      deptMap[deptName] = (deptMap[deptName] ?? 0) + 1;
    });

    const total = employees.length || 1;
    return Object.entries(deptMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, value], i) => ({
        name,
        value,
        percentage: Math.round((value / total) * 100),
        color: CHART_COLORS[i % CHART_COLORS.length],
      }));
  }, [employees]);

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
        <div className="bg-background/95 backdrop-blur-sm border border-border rounded-lg p-3 shadow-lg">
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
    <Card className="h-full p-3 sm:p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass cursor-default flex flex-col relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-50 to-green-50 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>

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
              {isLoading ? "—" : totalCount}
            </div>
            <div className="text-xs text-muted-foreground">
              Employee
            </div>
          </div>
        </div>

        {/* Department Breakdown */}
        {isLoading ? (
          <div className="text-xs text-gray-400">Loading…</div>
        ) : departmentData.length === 0 ? (
          <div className="text-xs text-gray-400">No data</div>
        ) : (
          <>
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
            {/* Percentages are based on the loaded employee batch (up to 100 records) */}
            <p className="text-[12px] text-gray-400 mt-1 text-center">Based on loaded employees</p>
          </>
        )}
      </div>
    </Card>
  );
};

export default TotalEmployeeCard;
