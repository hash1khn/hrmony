"use client";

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
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface AttendanceData {
  department: string;
  present: number;
  absent: number;
  leave: number;
  total: number;
}

const attendanceData: AttendanceData[] = [
  { department: "Icc", present: 95, absent: 8, leave: 7, total: 110 },
  { department: "Test D...", present: 45, absent: 10, leave: 5, total: 60 },
  { department: "Websit...", present: 65, absent: 12, leave: 3, total: 80 },
  { department: "Depart...", present: 15, absent: 2, leave: 1, total: 18 },
  { department: "Produ...", present: 50, absent: 10, leave: 5, total: 65 },
  { department: "Softw...", present: 30, absent: 5, leave: 3, total: 38 },
  { department: "marke...", present: 60, absent: 8, leave: 7, total: 75 },
  { department: "AI inte...", present: 95, absent: 10, leave: 5, total: 110 },
  { department: "Appa...", present: 75, absent: 10, leave: 5, total: 90 },
];

interface CustomBarProps {
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
}

const CustomBar = (props: CustomBarProps) => {
  const { x, y, width, height, fill } = props;
  const maxHeight = 300; // Approximate max height for 120%
  const bgHeight = maxHeight;
  const bgY = y + height - bgHeight;

  return (
    <g>
      {/* Background bar with glassmorphism effect */}
      <rect
        x={x}
        y={bgY}
        width={width}
        height={bgHeight}
        fill="hsl(var(--muted) / 0.3)"
        rx={6}
        opacity={0.3}
      />
      {/* Colored bar with gradient effect and curved top */}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={fill}
        rx={8}
        ry={8}
        filter="drop-shadow(0 2px 4px rgba(0,0,0,0.1))"
      />
      {/* Curved top highlight with more pronounced curve */}
      <rect
        x={x}
        y={y}
        width={width}
        height={Math.min(height * 0.15, 4)}
        fill="rgba(255,255,255,0.4)"
        rx={8}
        ry={8}
      />
      {/* Additional curved accent on top */}
      <rect
        x={x + 1}
        y={y + 1}
        width={width - 2}
        height={Math.min(height * 0.08, 2)}
        fill="rgba(255,255,255,0.6)"
        rx={6}
        ry={6}
      />
    </g>
  );
};

const DailyAttendanceBarChart = () => {
  // Calculate percentages for legend
  const totalEmployees = attendanceData.reduce((sum, dept) => sum + dept.total, 0);
  const totalPresent = attendanceData.reduce((sum, dept) => sum + dept.present, 0);
  const totalAbsent = attendanceData.reduce((sum, dept) => sum + dept.absent, 0);
  const totalLeave = attendanceData.reduce((sum, dept) => sum + dept.leave, 0);

  const presentPercentage = Math.round((totalPresent / totalEmployees) * 100);
  const absentPercentage = Math.round((totalAbsent / totalEmployees) * 100);
  const leavePercentage = Math.round((totalLeave / totalEmployees) * 100);

  // Format data for stacked bar chart showing all statuses per department
  const chartData = attendanceData.map((dept) => {
    // Calculate percentages for each status within the department
    const presentPercentage = dept.total > 0 ? (dept.present / dept.total) * 100 : 0;
    const absentPercentage = dept.total > 0 ? (dept.absent / dept.total) * 100 : 0;
    const leavePercentage = dept.total > 0 ? (dept.leave / dept.total) * 100 : 0;

    return {
      ...dept,
      department: dept.department,
      present: dept.present,
      absent: dept.absent,
      leave: dept.leave,
      total: dept.total,
      presentPercentage: Math.round(presentPercentage),
      absentPercentage: Math.round(absentPercentage),
      leavePercentage: Math.round(leavePercentage),
    };
  });

  return (
    <Card className="p-6 frosted-glass">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold text-foreground">
            Daily Attendance Bar Chart
          </h2>
          <Button variant="ghost" size="icon" className="h-5 w-5 hover-theme-primary">
            <Info className="h-4 w-4 text-icon-primary hover-icon-accent transition-colors duration-200" />
          </Button>
        </div>

        <div className="flex items-center gap-6">
          {/* Legend */}
          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full shadow-sm" style={{ backgroundColor: 'hsl(var(--status-leave))' }} />
              <span className="text-muted-foreground">
                Present{" "}
                <span className="text-foreground font-semibold">
                  {presentPercentage}%
                </span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full shadow-sm" style={{ backgroundColor: 'hsl(var(--status-absent))' }} />
              <span className="text-muted-foreground">
                Absent{" "}
                <span className="text-foreground font-semibold">
                  {absentPercentage}%
                </span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full shadow-sm" style={{ backgroundColor: 'hsl(var(--status-present))' }} />
              <span className="text-muted-foreground">
                Leave{" "}
                <span className="text-foreground font-semibold">
                  {leavePercentage}%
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
      <div className="w-full h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="hsl(var(--muted-foreground) / 0.3)"
              strokeWidth={1}
            />
            <Tooltip
              cursor={{ fill: 'transparent' }}
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-background/95 backdrop-blur-sm border border-border rounded-lg p-3 shadow-lg">
                      <p className="font-semibold text-foreground mb-2">{label}</p>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'hsl(var(--status-leave))' }} />
                          <span className="text-sm">Present: {data.present} ({data.presentPercentage}%)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'hsl(var(--status-absent))' }} />
                          <span className="text-sm">Absent: {data.absent} ({data.absentPercentage}%)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'hsl(var(--status-present))' }} />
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
              tick={{ 
                fill: "hsl(var(--muted-foreground))", 
                fontSize: 11,
                fontWeight: 500
              }}
              interval={0}
              height={40}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ 
                fill: "hsl(var(--muted-foreground))", 
                fontSize: 11,
                fontWeight: 500
              }}
              ticks={[0, 20, 40, 60, 80, 100, 120]}
              tickFormatter={(value) => `${value}`}
              domain={[0, 120]}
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
      </div>
    </Card>
  );
};

export default DailyAttendanceBarChart;
