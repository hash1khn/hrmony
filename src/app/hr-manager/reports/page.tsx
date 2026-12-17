"use client";

import React, { useCallback, useEffect, useState } from 'react';
import { motion } from "framer-motion";
import {
  Download,
  Calendar,
  Users,
  BarChart3,
  FileText,
  Clock,
  UserCheck,
  Filter,
  Search,
  Award,
  Activity,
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
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchAttendances } from '@/store/slices/attendanceSlice';
import { fetchLeaveReport, fetchLeaveBalances } from '@/store/slices/leaveSlice';
import { fetchDepartments } from '@/store/slices/organizationSlice';
import { useFeature } from '@/lib/features';

const MD_COLS: Record<number, string> = { 1: 'md:grid-cols-1', 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'md:grid-cols-4' };
const GRID_COLS: Record<number, string> = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' };

export default function HRManagerReports() {
  const { themeClasses, cssVariables } = useTheme();
  const dispatch = useAppDispatch();
  const attendanceOn = useFeature('attendance');
  const leaveOn = useFeature('leave');
  const payrollOn = useFeature('payroll');

  // Redux state
  const attendances = useAppSelector((state) => state.attendance?.attendances ?? []);
  const attendanceLoading = useAppSelector((state) => state.attendance?.listLoading ?? false);
  const leaveReport = useAppSelector((state) => state.leave?.leaveReport);
  const leaveReportLoading = useAppSelector((state) => state.leave?.leaveReportLoading ?? false);
  const leaveBalances = useAppSelector((state) => state.leave?.leaveBalances ?? []);
  const apiDepartments = useAppSelector((state) => state.organization?.departments ?? []);

  // State management
  const [selectedPeriod, setSelectedPeriod] = useState("this-month");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const firstTab = attendanceOn ? "attendance" : leaveOn ? "leave" : "performance";
  const [selectedReportType, setSelectedReportType] = useState(firstTab);

  // Modules switched off for the organization answer 403, so skip their requests
  const loadReports = useCallback(() => {
    if (attendanceOn) dispatch(fetchAttendances({ page: 1, limit: 100 }));
    if (leaveOn) {
      dispatch(fetchLeaveReport());
      dispatch(fetchLeaveBalances());
    }
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
  }, [dispatch, attendanceOn, leaveOn]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  // Derive attendance stats from real data
  const today = new Date().toISOString().split('T')[0];
  const todayAttendances = attendances.filter((a: any) => {
    const d = a.date || a.check_in_time || '';
    return d.startsWith(today);
  });
  const presentToday = todayAttendances.filter((a: any) => a.status === 'present' || a.check_in_time).length;
  const lateToday = todayAttendances.filter((a: any) => a.status === 'late').length;
  const absentToday = todayAttendances.filter((a: any) => a.status === 'absent').length;
  const totalAttendanceRecords = attendances.length;
  const attendanceRate = totalAttendanceRecords > 0
    ? Math.round((attendances.filter((a: any) => a.status === 'present' || a.check_in_time).length / totalAttendanceRecords) * 1000) / 10
    : null;

  // Derive leave stats from real data (leaveReport shape: {leaves, summary, period})
  const leaves: any[] = leaveReport?.leaves ?? [];
  const leaveSummary = leaveReport?.summary;
  const totalLeaveRequests = leaveSummary?.total_requests ?? leaves.length;
  const approvedLeaves = leaveSummary?.approved ?? leaves.filter((l: any) => l.status === 'approved').length;
  const pendingLeaves = leaveSummary?.pending ?? leaves.filter((l: any) => l.status === 'pending').length;
  const rejectedLeaves = leaveSummary?.rejected ?? leaves.filter((l: any) => l.status === 'rejected').length;
  const leaveApprovalRate = totalLeaveRequests > 0
    ? Math.round((approvedLeaves / totalLeaveRequests) * 1000) / 10
    : null;

  // Leave balance stats
  const balanceValues = leaveBalances.map((b: any) => Number(b.balance ?? 0)).filter((n) => !isNaN(n));
  const avgBalance = balanceValues.length > 0
    ? Math.round((balanceValues.reduce((a, b) => a + b, 0) / balanceValues.length) * 10) / 10
    : null;
  const minBalance = balanceValues.length > 0 ? Math.min(...balanceValues) : null;
  const maxBalance = balanceValues.length > 0 ? Math.max(...balanceValues) : null;

  const periods = [
    { value: "today", label: "Today" },
    { value: "this-week", label: "This Week" },
    { value: "this-month", label: "This Month" },
    { value: "last-month", label: "Last Month" },
    { value: "this-quarter", label: "This Quarter" },
    { value: "this-year", label: "This Year" },
  ];

  const reportTypes = [
    ...(attendanceOn ? [{ value: "attendance", label: "Attendance Reports", icon: Clock }] : []),
    ...(leaveOn ? [{ value: "leave", label: "Leave Reports", icon: Calendar }] : []),
    { value: "performance", label: "Performance Reports (coming soon)", icon: Activity },
    ...(payrollOn ? [{ value: "payroll", label: "Payroll Reports (coming soon)", icon: Award }] : []),
  ];
  const tabCount = Number(attendanceOn) + Number(leaveOn) + 1 + Number(payrollOn);

  const handleRefresh = () => {
    loadReports();
  };

  const noData = (label: string) => (
    <span className="text-muted-foreground text-xs">({label}: no data)</span>
  );

  return (
    <div className="space-y-8" style={cssVariables}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-3xl font-bold ${themeClasses.primaryText}`}>Reports & Analytics</h1>
          <p className="text-foreground/70 mt-2">
            Insights into your organization&apos;s HR metrics
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className={themeClasses.secondaryButton} onClick={handleRefresh} disabled={attendanceLoading || leaveReportLoading}>
            <Download className="w-4 h-4 mr-2" />
            Refresh Data
          </Button>
        </div>
      </div>

      {/* Quick Stats Overview */}
      <div className={`grid grid-cols-1 ${MD_COLS[Number(attendanceOn) + 1 + (leaveOn ? 2 : 0)]} gap-6`}>
        {attendanceOn && <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.5 }}>
          <Card className={`frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-[hsl(var(--theme-primary))]`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {attendanceRate !== null ? `${attendanceRate}%` : noData('attendance')}
                  </p>
                  <p className="text-sm text-foreground/70">Attendance Rate</p>
                  <p className="text-xs text-muted-foreground mt-1">{totalAttendanceRecords} records loaded</p>
                </div>
                <div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center">
                  <Clock className="w-6 h-6 text-[hsl(var(--theme-primary))]" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>}

        {leaveOn && <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }}>
          <Card className={`frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-[hsl(var(--theme-primary))]`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {leaveApprovalRate !== null ? `${leaveApprovalRate}%` : noData('leave')}
                  </p>
                  <p className="text-sm text-foreground/70">Leave Approval</p>
                  <p className="text-xs text-muted-foreground mt-1">{totalLeaveRequests} total requests</p>
                </div>
                <div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-[hsl(var(--theme-primary))]" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>}

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}>
          <Card className={`frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-[hsl(var(--theme-primary))]`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {apiDepartments.length > 0 ? apiDepartments.length : noData('departments')}
                  </p>
                  <p className="text-sm text-foreground/70">Departments</p>
                  <p className="text-xs text-muted-foreground mt-1">from org data</p>
                </div>
                <div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-[hsl(var(--theme-primary))]" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {leaveOn && <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.5 }}>
          <Card className={`frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-[hsl(var(--theme-primary))]`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {leaveBalances.length > 0 ? leaveBalances.length : noData('balances')}
                  </p>
                  <p className="text-sm text-foreground/70">Leave Balance Records</p>
                  <p className="text-xs text-muted-foreground mt-1">employees tracked</p>
                </div>
                <div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center">
                  <Activity className="w-6 h-6 text-[hsl(var(--theme-primary))]" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>}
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
                    <SelectItem value="all">All Departments</SelectItem>
                    {apiDepartments.map((dept) => (
                      <SelectItem key={dept.id} value={String(dept.id)}>
                        {dept.name}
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
            <div className="flex gap-2 items-end">
              <Button variant="outline" className={themeClasses.secondaryButton} disabled title="Coming soon">
                <Filter className="w-4 h-4 mr-2" />
                Advanced Filters
              </Button>
              <Button className={themeClasses.primaryButton} onClick={handleRefresh} disabled={attendanceLoading || leaveReportLoading}>
                <Search className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Tabs */}
      <Tabs defaultValue={firstTab} className="space-y-6">
        <TabsList className={`grid w-full ${GRID_COLS[tabCount]}`}>
          {attendanceOn && <TabsTrigger value="attendance">Attendance</TabsTrigger>}
          {leaveOn && <TabsTrigger value="leave">Leave</TabsTrigger>}
          <TabsTrigger value="performance">Performance</TabsTrigger>
          {payrollOn && <TabsTrigger value="payroll">Payroll</TabsTrigger>}
        </TabsList>

        {/* Attendance Reports */}
        {attendanceOn && <TabsContent value="attendance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
              <Card className="frosted-glass hover:shadow-lg transition-all duration-300">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center">
                      <Clock className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Today&apos;s Attendance</CardTitle>
                      <CardDescription>Real-time today summary</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-foreground/70">Present Today</span>
                    <span className="font-semibold text-[hsl(var(--theme-primary))]">{presentToday || '—'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-foreground/70">Late Arrivals</span>
                    <span className="font-semibold">{lateToday || '—'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-foreground/70">Absent</span>
                    <span className="font-semibold">{absentToday || '—'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-foreground/70">All-time Records</span>
                    <span className="font-semibold">{totalAttendanceRecords}</span>
                  </div>
                  {totalAttendanceRecords === 0 && (
                    <p className="text-xs text-muted-foreground pt-2">No attendance data available.</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
              <Card className="frosted-glass hover:shadow-lg transition-all duration-300">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center">
                      <BarChart3 className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Overall Rate</CardTitle>
                      <CardDescription>Attendance across all records</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-foreground/70">Attendance Rate</span>
                    <span className="font-semibold">{attendanceRate !== null ? `${attendanceRate}%` : '—'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-foreground/70">Total Records</span>
                    <span className="font-semibold">{totalAttendanceRecords}</span>
                  </div>
                  {attendanceRate === null && (
                    <p className="text-xs text-muted-foreground pt-2">No attendance data available.</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
              <Card className="frosted-glass hover:shadow-lg transition-all duration-300">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Departments</CardTitle>
                      <CardDescription>Department-wise breakdown</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  {apiDepartments.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No department data available.</p>
                  ) : (
                    apiDepartments.slice(0, 4).map((dept) => (
                      <div key={dept.id} className="flex justify-between items-center">
                        <span className="text-sm text-foreground/70">{dept.name}</span>
                        <Badge variant="outline" className="text-xs">{dept._count?.employees ?? '—'} emp</Badge>
                      </div>
                    ))
                  )}
                  {apiDepartments.length > 4 && (
                    <p className="text-xs text-muted-foreground">+{apiDepartments.length - 4} more departments</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>}

        {/* Leave Reports */}
        {leaveOn && <TabsContent value="leave" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
              <Card className="frosted-glass hover:shadow-lg transition-all duration-300">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Leave Summary</CardTitle>
                      <CardDescription>Current period overview</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-foreground/70">Total Requests</span>
                    <span className="font-semibold">{totalLeaveRequests || '—'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-foreground/70">Approved</span>
                    <span className="font-semibold text-[hsl(var(--theme-primary))]">{approvedLeaves || '—'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-foreground/70">Pending</span>
                    <span className="font-semibold">{pendingLeaves || '—'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-foreground/70">Rejected</span>
                    <span className="font-semibold">{rejectedLeaves || '—'}</span>
                  </div>
                  {totalLeaveRequests === 0 && !leaveReportLoading && (
                    <p className="text-xs text-muted-foreground pt-2">No leave report data. Use Leave Requests page to generate a report.</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
              <Card className="frosted-glass hover:shadow-lg transition-all duration-300">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center">
                      <UserCheck className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Employee Balances</CardTitle>
                      <CardDescription>Individual leave balances</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-foreground/70">Avg Balance</span>
                    <span className="font-semibold">{avgBalance !== null ? `${avgBalance} days` : '—'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-foreground/70">Lowest Balance</span>
                    <span className="font-semibold">{minBalance !== null ? `${minBalance} days` : '—'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-foreground/70">Highest Balance</span>
                    <span className="font-semibold">{maxBalance !== null ? `${maxBalance} days` : '—'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-foreground/70">Records</span>
                    <span className="font-semibold">{leaveBalances.length}</span>
                  </div>
                  {leaveBalances.length === 0 && (
                    <p className="text-xs text-muted-foreground pt-2">No balance data available.</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
              <Card className="frosted-glass hover:shadow-lg transition-all duration-300">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Approval Rate</CardTitle>
                      <CardDescription>Leave approval metrics</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-foreground/70">Approval Rate</span>
                    <span className="font-semibold">{leaveApprovalRate !== null ? `${leaveApprovalRate}%` : '—'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-foreground/70">Total Processed</span>
                    <span className="font-semibold">{(approvedLeaves + rejectedLeaves) || '—'}</span>
                  </div>
                  {leaveApprovalRate === null && (
                    <p className="text-xs text-muted-foreground pt-2">No leave data available.</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>}

        {/* Performance — No backend data */}
        <TabsContent value="performance" className="space-y-6">
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-full flex items-center justify-center mx-auto mb-4">
              <Activity className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Performance Reports</h3>
            <p className="text-foreground/70 mb-2">Performance tracking is not yet available.</p>
            <p className="text-sm text-muted-foreground">No data available — this feature is coming soon.</p>
          </div>
        </TabsContent>

        {/* Payroll — No backend data */}
        {payrollOn && <TabsContent value="payroll" className="space-y-6">
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Payroll Reports</h3>
            <p className="text-foreground/70 mb-2">Payroll report aggregation is not yet available.</p>
            <p className="text-sm text-muted-foreground">No data available — this feature is coming soon.</p>
          </div>
        </TabsContent>}
      </Tabs>
    </div>
  );
}
