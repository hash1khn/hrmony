"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { Users, Clock, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import CalendarCard from "@/components/CalendarCard";

const AttendanceOverview = () => {
  const { theme } = useTheme();

  // Sample data for department attendance
  const departmentData = [
    { department: "Engineering", attendance: 95, present: 38, total: 40 },
    { department: "Marketing", attendance: 88, present: 22, total: 25 },
    { department: "Sales", attendance: 92, present: 23, total: 25 },
    { department: "HR", attendance: 100, present: 8, total: 8 },
    { department: "Finance", attendance: 90, present: 18, total: 20 },
  ];

  // Sample data for 7-day trend
  const trendData = [
    { day: "Mon", attendance: 92 },
    { day: "Tue", attendance: 88 },
    { day: "Wed", attendance: 95 },
    { day: "Thu", attendance: 90 },
    { day: "Fri", attendance: 85 },
    { day: "Sat", attendance: 60 },
    { day: "Sun", attendance: 45 },
  ];

  // Sample employee data
  const employeeData = [
    { name: "John Smith", checkIn: "08:30 AM", status: "Present", department: "Engineering" },
    { name: "Sarah Johnson", checkIn: "09:15 AM", status: "Late", department: "Marketing" },
    { name: "Mike Wilson", checkIn: "08:45 AM", status: "Present", department: "Sales" },
    { name: "Emily Davis", checkIn: "08:00 AM", status: "Present", department: "HR" },
    { name: "David Brown", checkIn: "-", status: "Absent", department: "Finance" },
    { name: "Lisa Anderson", checkIn: "08:20 AM", status: "Present", department: "Engineering" },
    { name: "Tom Miller", checkIn: "09:30 AM", status: "Late", department: "Marketing" },
    { name: "Anna Taylor", checkIn: "08:10 AM", status: "Present", department: "Sales" },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Present":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle className="w-3 h-3 mr-1" />Present</Badge>;
      case "Late":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100"><Clock className="w-3 h-3 mr-1" />Late</Badge>;
      case "Absent":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100"><XCircle className="w-3 h-3 mr-1" />Absent</Badge>;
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
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={departmentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="department" />
                <YAxis />
                <Tooltip 
                  formatter={(value, name) => [`${value}%`, "Attendance"]}
                  labelFormatter={(label) => `Department: ${label}`}
                />
                <Bar 
                  dataKey="attendance" 
                  fill={`hsl(var(--hr-manager-primary))`}
                  radius={[12, 12, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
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
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip 
                  formatter={(value) => [`${value}%`, "Attendance"]}
                  labelFormatter={(label) => `Day: ${label}`}
                />
                <Line 
                  type="monotone" 
                  dataKey="attendance" 
                  stroke={`hsl(var(--hr-manager-primary))`}
                  strokeWidth={3}
                  dot={{ fill: `hsl(var(--hr-manager-primary))`, strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Employee Attendance Table and Calendar - Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <CheckCircle className="w-4 h-4" />
              Today's Attendance
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2">
              {employeeData.slice(0, 6).map((employee, index) => (
                <div key={index} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                      <span className="text-xs font-semibold text-gray-600">
                        {employee.name.split(' ').map(n => n[0]).join('')}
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
          </CardContent>
        </Card>

        {/* Calendar Card */}
        <CalendarCard />
      </div>
    </div>
  );
};

export default AttendanceOverview;
