"use client";

import React, { useState } from 'react';
import { motion } from "framer-motion";
import { 
  Download, 
  Calendar,
  Users,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  FileText,
  Clock,
  UserCheck,
  Filter,
  Search,
  Eye,
  Share2,
  RefreshCw,
  Target,
  Award,
  Activity,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useTheme } from '@/hooks/useTheme';

export default function HRManagerReports() {
  const { themeClasses, cssVariables } = useTheme();
  
  // Ensure only HR Managers can access this page
  // (removed in favor of layout-level AuthGuard)

  // State management
  const [selectedPeriod, setSelectedPeriod] = useState("this-month");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [selectedReportType, setSelectedReportType] = useState("attendance");
  const [isGenerating, setIsGenerating] = useState(false);

  // Sample data for reports
  const reportData = {
    attendance: {
      totalEmployees: 156,
      presentToday: 142,
      lateToday: 8,
      absentToday: 6,
      attendanceRate: 91.0,
      trend: "+2.3%",
      trendDirection: "up"
    },
    leave: {
      totalRequests: 23,
      approved: 18,
      pending: 3,
      rejected: 2,
      approvalRate: 78.3,
      trend: "+5.1%",
      trendDirection: "up"
    },
    performance: {
      averageRating: 4.2,
      highPerformers: 45,
      needsImprovement: 8,
      completedReviews: 89,
      trend: "+0.3",
      trendDirection: "up"
    }
  };

  const departments = [
    { value: "all", label: "All Departments" },
    { value: "engineering", label: "Engineering" },
    { value: "design", label: "Design" },
    { value: "sales", label: "Sales" },
    { value: "marketing", label: "Marketing" },
    { value: "hr", label: "Human Resources" },
    { value: "finance", label: "Finance" }
  ];

  const periods = [
    { value: "today", label: "Today" },
    { value: "this-week", label: "This Week" },
    { value: "this-month", label: "This Month" },
    { value: "last-month", label: "Last Month" },
    { value: "this-quarter", label: "This Quarter" },
    { value: "this-year", label: "This Year" },
    { value: "custom", label: "Custom Range" }
  ];

  const reportTypes = [
    { value: "attendance", label: "Attendance Reports", icon: Clock, color: "blue" },
    { value: "leave", label: "Leave Reports", icon: Calendar, color: "green" },
    { value: "performance", label: "Performance Reports", icon: Target, color: "purple" },
    { value: "recruitment", label: "Recruitment Reports", icon: Users, color: "orange" },
    { value: "payroll", label: "Payroll Reports", icon: Award, color: "red" },
    { value: "compliance", label: "Compliance Reports", icon: FileText, color: "indigo" }
  ];

  const generateReport = async (reportType: string) => {
    void reportType;
    setIsGenerating(true);
    // Simulate report generation
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsGenerating(false);
    // Here you would implement actual report generation logic
  };

  const getTrendIcon = (direction: string) => {
    return direction === "up" ? 
      <TrendingUp className="w-4 h-4 text-green-500" /> : 
      <TrendingDown className="w-4 h-4 text-red-500" />;
  };

  const getTrendColor = (direction: string) => {
    return direction === "up" ? "text-green-600" : "text-red-600";
  };

  return (
    <div className="space-y-8" style={cssVariables}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-3xl font-bold ${themeClasses.primaryText}`}>Reports & Analytics</h1>
          <p className="text-foreground/70 mt-2">
            Generate comprehensive reports and gain insights into your organization&apos;s HR metrics
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className={themeClasses.secondaryButton}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh Data
          </Button>
          <Button className={themeClasses.primaryButton}>
            <Download className="w-4 h-4 mr-2" />
            Export All
          </Button>
        </div>
      </div>

      {/* Quick Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-[hsl(var(--theme-primary))]`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">{reportData.attendance.attendanceRate}%</p>
                  <p className="text-sm text-foreground/70">Attendance Rate</p>
                  <div className="flex items-center gap-1 mt-1">
                    {getTrendIcon(reportData.attendance.trendDirection)}
                    <span className={`text-xs font-medium ${getTrendColor(reportData.attendance.trendDirection)}`}>
                      {reportData.attendance.trend}
                    </span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center">
                  <Clock className="w-6 h-6 text-[hsl(var(--theme-primary))]" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-[hsl(var(--theme-primary))]`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">{reportData.leave.approvalRate}%</p>
                  <p className="text-sm text-foreground/70">Leave Approval</p>
                  <div className="flex items-center gap-1 mt-1">
                    {getTrendIcon(reportData.leave.trendDirection)}
                    <span className={`text-xs font-medium ${getTrendColor(reportData.leave.trendDirection)}`}>
                      {reportData.leave.trend}
                    </span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-[hsl(var(--theme-primary))]" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-[hsl(var(--theme-primary))]`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">{reportData.performance.averageRating}</p>
                  <p className="text-sm text-foreground/70">Avg Performance</p>
                  <div className="flex items-center gap-1 mt-1">
                    {getTrendIcon(reportData.performance.trendDirection)}
                    <span className={`text-xs font-medium ${getTrendColor(reportData.performance.trendDirection)}`}>
                      {reportData.performance.trend}
                    </span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center">
                  <Target className="w-6 h-6 text-[hsl(var(--theme-primary))]" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-[hsl(var(--theme-primary))]`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">12</p>
                  <p className="text-sm text-foreground/70">Active Reports</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Activity className="w-3 h-3 text-[hsl(var(--theme-primary))]" />
                    <span className="text-xs font-medium text-[hsl(var(--theme-primary))]">Live</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-[hsl(var(--theme-primary))]" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Filters and Controls */}
      <Card className="frosted-glass">
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="period">Time Period</Label>
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select period" />
                  </SelectTrigger>
                  <SelectContent>
                    {periods.map((period) => (
                      <SelectItem key={period.value} value={period.value}>
                        {period.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept.value} value={dept.value}>
                        {dept.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="report-type">Report Type</Label>
                <Select value={selectedReportType} onValueChange={setSelectedReportType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select report type" />
                  </SelectTrigger>
                  <SelectContent>
                    {reportTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className={themeClasses.secondaryButton}>
                <Filter className="w-4 h-4 mr-2" />
                Advanced Filters
              </Button>
              <Button className={themeClasses.primaryButton}>
                <Search className="w-4 h-4 mr-2" />
                Generate
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Categories */}
      <Tabs defaultValue="attendance" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="leave">Leave</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="recruitment">Recruitment</TabsTrigger>
          <TabsTrigger value="payroll">Payroll</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        {/* Attendance Reports */}
        <TabsContent value="attendance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="frosted-glass hover:shadow-lg transition-all duration-300 group">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center">
                        <Clock className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Daily Attendance</CardTitle>
                        <CardDescription>Daily attendance summary</CardDescription>
                      </div>
                    </div>
                    <Badge className="bg-[hsl(var(--theme-primary))]/10 text-[hsl(var(--theme-primary))] hover:bg-[hsl(var(--theme-primary))]/10">
                      <Zap className="w-3 h-3 mr-1" />
                      Live
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Total Employees</span>
                      <span className="font-semibold">{reportData.attendance.totalEmployees}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Present Today</span>
                      <span className="font-semibold text-[hsl(var(--theme-primary))]">{reportData.attendance.presentToday}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Late Arrivals</span>
                      <span className="font-semibold text-[hsl(var(--theme-accent))]">{reportData.attendance.lateToday}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Absent</span>
                      <span className="font-semibold text-[hsl(var(--theme-secondary))]">{reportData.attendance.absentToday}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      className={`flex-1 ${themeClasses.primaryButton}`}
                      onClick={() => generateReport('daily-attendance')}
                      disabled={isGenerating}
                    >
                      {isGenerating ? (
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4 mr-2" />
                      )}
                      Generate
                    </Button>
                    <Button variant="outline" size="icon">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon">
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="frosted-glass hover:shadow-lg transition-all duration-300 group">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center">
                        <BarChart3 className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Monthly Trends</CardTitle>
                        <CardDescription>Monthly attendance patterns</CardDescription>
                      </div>
                    </div>
                    <Badge className="bg-[hsl(var(--theme-primary))]/10 text-[hsl(var(--theme-primary))] hover:bg-[hsl(var(--theme-primary))]/10">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      Trending
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Avg Attendance</span>
                      <span className="font-semibold">{reportData.attendance.attendanceRate}%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Trend</span>
                      <span className="font-semibold text-[hsl(var(--theme-primary))]">{reportData.attendance.trend}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Best Day</span>
                      <span className="font-semibold">Monday</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Worst Day</span>
                      <span className="font-semibold">Friday</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      className={`flex-1 ${themeClasses.primaryButton}`}
                      onClick={() => generateReport('monthly-trends')}
                      disabled={isGenerating}
                    >
                      {isGenerating ? (
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4 mr-2" />
                      )}
                      Generate
                    </Button>
                    <Button variant="outline" size="icon">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon">
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="frosted-glass hover:shadow-lg transition-all duration-300 group">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center">
                        <Users className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Department Analysis</CardTitle>
                        <CardDescription>Department-wise breakdown</CardDescription>
                      </div>
                    </div>
                    <Badge className="bg-[hsl(var(--theme-primary))]/10 text-[hsl(var(--theme-primary))] hover:bg-[hsl(var(--theme-primary))]/10">
                      <PieChart className="w-3 h-3 mr-1" />
                      Analytics
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Engineering</span>
                      <span className="font-semibold">94.2%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Sales</span>
                      <span className="font-semibold">89.7%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Marketing</span>
                      <span className="font-semibold">87.3%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">HR</span>
                      <span className="font-semibold">92.1%</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      className={`flex-1 ${themeClasses.primaryButton}`}
                      onClick={() => generateReport('department-analysis')}
                      disabled={isGenerating}
                    >
                      {isGenerating ? (
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4 mr-2" />
                      )}
                      Generate
                    </Button>
                    <Button variant="outline" size="icon">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon">
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        {/* Leave Reports */}
        <TabsContent value="leave" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="frosted-glass hover:shadow-lg transition-all duration-300 group">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Leave Summary</CardTitle>
                        <CardDescription>Monthly leave overview</CardDescription>
                      </div>
                    </div>
                    <Badge className="bg-[hsl(var(--theme-primary))]/10 text-[hsl(var(--theme-primary))] hover:bg-[hsl(var(--theme-primary))]/10">
                      <FileText className="w-3 h-3 mr-1" />
                      Summary
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Total Requests</span>
                      <span className="font-semibold">{reportData.leave.totalRequests}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Approved</span>
                      <span className="font-semibold text-[hsl(var(--theme-primary))]">{reportData.leave.approved}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Pending</span>
                      <span className="font-semibold text-[hsl(var(--theme-accent))]">{reportData.leave.pending}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Rejected</span>
                      <span className="font-semibold text-[hsl(var(--theme-secondary))]">{reportData.leave.rejected}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      className={`flex-1 ${themeClasses.primaryButton}`}
                      onClick={() => generateReport('leave-summary')}
                      disabled={isGenerating}
                    >
                      {isGenerating ? (
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4 mr-2" />
                      )}
                      Generate
                    </Button>
                    <Button variant="outline" size="icon">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon">
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="frosted-glass hover:shadow-lg transition-all duration-300 group">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center">
                        <UserCheck className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Employee Balances</CardTitle>
                        <CardDescription>Individual leave balances</CardDescription>
                      </div>
                    </div>
                    <Badge className="bg-[hsl(var(--theme-primary))]/10 text-[hsl(var(--theme-primary))] hover:bg-[hsl(var(--theme-primary))]/10">
                      <Users className="w-3 h-3 mr-1" />
                      Individual
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Avg Balance</span>
                      <span className="font-semibold">18.5 days</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Lowest Balance</span>
                      <span className="font-semibold text-[hsl(var(--theme-secondary))]">2 days</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Highest Balance</span>
                      <span className="font-semibold text-[hsl(var(--theme-primary))]">25 days</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Expiring Soon</span>
                      <span className="font-semibold text-[hsl(var(--theme-accent))]">5 employees</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      className={`flex-1 ${themeClasses.primaryButton}`}
                      onClick={() => generateReport('employee-balances')}
                      disabled={isGenerating}
                    >
                      {isGenerating ? (
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4 mr-2" />
                      )}
                      Generate
                    </Button>
                    <Button variant="outline" size="icon">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon">
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="frosted-glass hover:shadow-lg transition-all duration-300 group">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center">
                        <BarChart3 className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Leave Trends</CardTitle>
                        <CardDescription>Historical leave patterns</CardDescription>
                      </div>
                    </div>
                    <Badge className="bg-[hsl(var(--theme-primary))]/10 text-[hsl(var(--theme-primary))] hover:bg-[hsl(var(--theme-primary))]/10">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      Trends
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Peak Season</span>
                      <span className="font-semibold">December</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Low Season</span>
                      <span className="font-semibold">March</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Avg Duration</span>
                      <span className="font-semibold">3.2 days</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Trend</span>
                      <span className="font-semibold text-[hsl(var(--theme-primary))]">{reportData.leave.trend}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      className={`flex-1 ${themeClasses.primaryButton}`}
                      onClick={() => generateReport('leave-trends')}
                      disabled={isGenerating}
                    >
                      {isGenerating ? (
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4 mr-2" />
                      )}
                      Generate
                    </Button>
                    <Button variant="outline" size="icon">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon">
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        {/* Performance Reports */}
        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="frosted-glass hover:shadow-lg transition-all duration-300 group">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center">
                        <Target className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Performance Review</CardTitle>
                        <CardDescription>Employee performance metrics</CardDescription>
                      </div>
                    </div>
                    <Badge className="bg-[hsl(var(--theme-primary))]/10 text-[hsl(var(--theme-primary))] hover:bg-[hsl(var(--theme-primary))]/10">
                      <Award className="w-3 h-3 mr-1" />
                      Review
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Avg Rating</span>
                      <span className="font-semibold">{reportData.performance.averageRating}/5</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">High Performers</span>
                      <span className="font-semibold text-[hsl(var(--theme-primary))]">{reportData.performance.highPerformers}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Needs Improvement</span>
                      <span className="font-semibold text-[hsl(var(--theme-secondary))]">{reportData.performance.needsImprovement}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Completed</span>
                      <span className="font-semibold">{reportData.performance.completedReviews}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      className={`flex-1 ${themeClasses.primaryButton}`}
                      onClick={() => generateReport('performance-review')}
                      disabled={isGenerating}
                    >
                      {isGenerating ? (
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4 mr-2" />
                      )}
                      Generate
                    </Button>
                    <Button variant="outline" size="icon">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon">
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="frosted-glass hover:shadow-lg transition-all duration-300 group">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Goal Tracking</CardTitle>
                        <CardDescription>Employee goal achievements</CardDescription>
                      </div>
                    </div>
                    <Badge className="bg-[hsl(var(--theme-primary))]/10 text-[hsl(var(--theme-primary))] hover:bg-[hsl(var(--theme-primary))]/10">
                      <Target className="w-3 h-3 mr-1" />
                      Goals
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Goals Set</span>
                      <span className="font-semibold">156</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Achieved</span>
                      <span className="font-semibold text-[hsl(var(--theme-primary))]">89</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">In Progress</span>
                      <span className="font-semibold text-[hsl(var(--theme-accent))]">45</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Overdue</span>
                      <span className="font-semibold text-[hsl(var(--theme-secondary))]">22</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      className={`flex-1 ${themeClasses.primaryButton}`}
                      onClick={() => generateReport('goal-tracking')}
                      disabled={isGenerating}
                    >
                      {isGenerating ? (
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4 mr-2" />
                      )}
                      Generate
                    </Button>
                    <Button variant="outline" size="icon">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon">
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="frosted-glass hover:shadow-lg transition-all duration-300 group">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center">
                        <Activity className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">360 Feedback</CardTitle>
                        <CardDescription>Multi-source feedback analysis</CardDescription>
                      </div>
                    </div>
                    <Badge className="bg-[hsl(var(--theme-primary))]/10 text-[hsl(var(--theme-primary))] hover:bg-[hsl(var(--theme-primary))]/10">
                      <Users className="w-3 h-3 mr-1" />
                      360°
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Reviews Completed</span>
                      <span className="font-semibold">78</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Avg Score</span>
                      <span className="font-semibold">4.1/5</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Response Rate</span>
                      <span className="font-semibold text-[hsl(var(--theme-primary))]">92%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground/70">Pending</span>
                      <span className="font-semibold text-[hsl(var(--theme-accent))]">12</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      className={`flex-1 ${themeClasses.primaryButton}`}
                      onClick={() => generateReport('360-feedback')}
                      disabled={isGenerating}
                    >
                      {isGenerating ? (
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4 mr-2" />
                      )}
                      Generate
                    </Button>
                    <Button variant="outline" size="icon">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon">
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        {/* Other tabs would follow similar patterns... */}
        <TabsContent value="recruitment" className="space-y-6">
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Recruitment Reports</h3>
            <p className="text-foreground/70 mb-6">Comprehensive recruitment analytics and insights</p>
            <Button className={themeClasses.primaryButton}>
              <Download className="w-4 h-4 mr-2" />
              Coming Soon
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="payroll" className="space-y-6">
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Payroll Reports</h3>
            <p className="text-foreground/70 mb-6">Detailed payroll analysis and compensation insights</p>
            <Button className={themeClasses.primaryButton}>
              <Download className="w-4 h-4 mr-2" />
              Coming Soon
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-6">
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Compliance Reports</h3>
            <p className="text-foreground/70 mb-6">Regulatory compliance and audit reports</p>
            <Button className={themeClasses.primaryButton}>
              <Download className="w-4 h-4 mr-2" />
              Coming Soon
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
