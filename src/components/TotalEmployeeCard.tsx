"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowUpRight, Users } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

interface DepartmentData {
  name: string;
  value: number;
  percentage: number;
  color: string;
}

const departmentData: DepartmentData[] = [
  { name: "IT", value: 80, percentage: 31, color: "hsl(var(--admin-primary))" },
  { name: "Business", value: 52, percentage: 20, color: "hsl(var(--admin-secondary))" },
  { name: "HR", value: 47, percentage: 18, color: "hsl(var(--admin-accent))" },
  { name: "Finance", value: 44, percentage: 17, color: "hsl(var(--theme-primary))" },
  { name: "Marketing", value: 37, percentage: 14, color: "hsl(var(--theme-secondary))" },
];

const TotalEmployeeCard = () => {
  const totalEmployees = departmentData.reduce((sum, dept) => sum + dept.value, 0);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-background/95 backdrop-blur-sm border border-border rounded-lg p-3 shadow-lg">
          <div className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: data.color }}
            />
            <span className="text-sm font-medium">{data.name}</span>
          </div>
          <div className="text-sm text-muted-foreground">
            {data.value} employees ({data.percentage}%)
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass cursor-default flex flex-col relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-50 to-green-50 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>
      
      {/* Main Content */}
      <div className="flex flex-col items-center justify-center h-full relative z-10">
        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Total Employee</h3>
        
        {/* Centered Donut Chart */}
        <div className="relative w-40 h-40 mb-4">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={departmentData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={70}
                paddingAngle={2}
                dataKey="value"
              >
                {departmentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          
          {/* Center Content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <div className="text-2xl font-light text-foreground">
              {totalEmployees}
            </div>
            <div className="text-xs text-muted-foreground">
              Employee
            </div>
          </div>
        </div>
        
        {/* Department Breakdown */}
        <div className="flex flex-wrap gap-2 justify-center">
          {departmentData.slice(0, 3).map((dept, index) => (
            <div key={dept.name} className="flex items-center gap-1">
              <div 
                className="w-2 h-2 rounded-full flex-shrink-0" 
                style={{ backgroundColor: dept.color }}
              />
              <span className="text-xs text-gray-600">
                {dept.name} ({dept.percentage}%)
              </span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default TotalEmployeeCard;
