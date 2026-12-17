"use client";

import React, { useCallback, useEffect, useState } from 'react';
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Download, Users, DollarSign, Calendar, AlertCircle, Building2, Clock, PieChart, MoreHorizontal, FileText, Share2, Filter, RefreshCw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/components/ui/use-toast';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchEmployees } from '@/store/slices/employeesSlice';
import { fetchTickets } from '@/store/slices/ticketsSlice';
import { fetchAttendances } from '@/store/slices/attendanceSlice';
import { fetchPayrolls } from '@/store/slices/payrollSlice';
import { TICKET_STATUS } from '@/types/ticket.types';
import KPICard from '@/components/KPICard';
import { useFeature } from '@/lib/features';

const GRID_COLS: Record<number, string> = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' };
const LG_COLS: Record<number, string> = { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' };

export default function Reports() {
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const attendanceOn = useFeature('attendance');
  const ticketsOn = useFeature('tickets');
  const payrollOn = useFeature('payroll');

  const [selectedPeriod, setSelectedPeriod] = useState('monthly');
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [exportType, setExportType] = useState<string>('');
  const [isExporting, setIsExporting] = useState(false);

  // Redux data
  const employees = useAppSelector((state) => state.employees.employees) ?? [];
  const totalEmployees = useAppSelector((state) => state.employees.totalCount) ?? 0;
  const tickets = useAppSelector((state) => state.tickets.tickets) ?? [];
  const ticketTotal = useAppSelector((state) => state.tickets.pagination.total) ?? 0;
  const attendances = useAppSelector((state) => state.attendance.attendances) ?? [];
  const payrolls = useAppSelector((state) => state.payroll?.payrolls ?? []);

  // Modules switched off for the organization answer 403, so skip their requests
  const loadReports = useCallback(() => {
    dispatch(fetchEmployees({ page: 1, pageSize: 100 }));
    if (ticketsOn) dispatch(fetchTickets({ limit: 100 }));
    if (attendanceOn) dispatch(fetchAttendances({ limit: 100 }));
    if (payrollOn) dispatch(fetchPayrolls({ page: 1, limit: 100 }));
  }, [dispatch, ticketsOn, attendanceOn, payrollOn]);

  // Load data on mount
  useEffect(() => {
    loadReports();
  }, [loadReports]);

  // Derived stats
  const resolvedTickets = tickets.filter((t) => t.status === TICKET_STATUS.CLOSED).length;
  const pendingTickets = tickets.filter((t) => t.status === TICKET_STATUS.OPEN).length;

  // Department distribution from real employees
  const deptMap: Record<string, number> = {};
  employees.forEach((emp) => {
    const dept = emp.department || 'Unknown';
    deptMap[dept] = (deptMap[dept] ?? 0) + 1;
  });
  const deptTotal = Object.values(deptMap).reduce((s, c) => s + c, 0);

  // Attendance stats from real data
  const presentCount = attendances.filter((a) => a.status === 'present').length;
  const lateCount = attendances.filter((a) => a.status === 'late').length;
  const absentCount = attendances.filter((a) => a.status === 'absent').length;

  const handleExport = (type: string) => {
    setExportType(type);
    setShowExportDialog(true);
  };

  const confirmExport = () => {
    setIsExporting(true);
    toast({
      title: "Export Started",
      description: `${exportType} report is being generated and will be downloaded shortly.`,
    });
    setTimeout(() => {
      setIsExporting(false);
      setShowExportDialog(false);
      setExportType('');
      toast({
        title: "Export Complete",
        description: `${exportType} report has been successfully downloaded.`,
      });
    }, 2000);
  };

  const handleRefresh = () => {
    loadReports();
    toast({
      title: "Data Refreshed",
      description: "All reports have been updated with the latest data.",
    });
  };

  return (
    <div className="space-y-8 p-6 bg-gradient-to-br from-background via-background to-muted/20 min-h-screen">
      {/* Modern Analytics Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5 rounded-3xl blur-3xl"></div>
        <div className="relative bg-background/60 backdrop-blur-xl border border-border/50 rounded-3xl p-8 shadow-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center shadow-lg">
                <BarChart3 className="w-8 h-8 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Analytics Dashboard
                </h1>
                <p className="text-muted-foreground mt-2 text-lg">Comprehensive workforce insights and reports</p>
              </div>
            </div>
            <div className="flex gap-3">
              <select
                className="px-4 py-2 border border-input rounded-lg bg-background/50 backdrop-blur-sm"
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>
              <Button
                variant="outline"
                onClick={handleRefresh}
                className="hover:bg-muted/50"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button className="bg-gradient-to-r from-primary to-accent hover:shadow-lg hover:shadow-primary/50 transition-all duration-300">
                    <Download className="w-4 h-4 mr-2" />
                    Export Reports
                    <MoreHorizontal className="w-4 h-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Export Options</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleExport('All Reports')}>
                    <FileText className="mr-2 h-4 w-4" />
                    Export All Reports
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport('Workforce Analytics')}>
                    <Users className="mr-2 h-4 w-4" />
                    Workforce Analytics
                  </DropdownMenuItem>
                  {attendanceOn && (
                    <DropdownMenuItem onClick={() => handleExport('Attendance Report')}>
                      <Calendar className="mr-2 h-4 w-4" />
                      Attendance Report
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleExport('Custom Report')}>
                    <Filter className="mr-2 h-4 w-4" />
                    Custom Report
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Summary Cards */}
      <div className={`grid grid-cols-2 ${LG_COLS[1 + Number(attendanceOn) + (ticketsOn ? 2 : 0)]} gap-3 sm:gap-6 items-start lg:items-stretch`}>
        <KPICard
          title="Total Employees"
          value={totalEmployees}
          description="All registered employees"
          interactiveImage="users"
          animationDelay={100}
        />
        {attendanceOn && <KPICard
          title="Present Today"
          value={presentCount}
          description="Checked in today"
          interactiveImage="calendar"
          animationDelay={200}
        />}
        {ticketsOn && <KPICard
          title="Open Tickets"
          value={pendingTickets}
          description="Awaiting resolution"
          interactiveImage="requests"
          animationDelay={300}
        />}
        {ticketsOn && <KPICard
          title="Resolved Tickets"
          value={resolvedTickets}
          description="Closed tickets"
          interactiveImage="leave-requests"
          animationDelay={400}
        />}
      </div>

      <Tabs defaultValue="workforce" className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          <TabsList className={`grid h-auto min-h-11 w-full ${GRID_COLS[2 + Number(attendanceOn) + Number(ticketsOn)]} items-stretch gap-1 overflow-hidden rounded-2xl border border-border/50 bg-muted/50 p-1.5 shadow-lg backdrop-blur-sm sm:p-2`}>
            <TabsTrigger
              value="workforce"
              className="min-w-0 w-full gap-1.5 rounded-xl px-2 py-2 text-xs sm:px-3 sm:text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all duration-300"
            >
              <Users className="h-4 w-4 shrink-0" />
              <span className="truncate">Workforce</span>
            </TabsTrigger>
            <TabsTrigger
              value="departments"
              className="min-w-0 w-full gap-1.5 rounded-xl px-2 py-2 text-xs sm:px-3 sm:text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all duration-300"
            >
              <Building2 className="h-4 w-4 shrink-0" />
              <span className="truncate">Departments</span>
            </TabsTrigger>
            {attendanceOn && <TabsTrigger
              value="attendance"
              className="min-w-0 w-full gap-1.5 rounded-xl px-2 py-2 text-xs sm:px-3 sm:text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all duration-300"
            >
              <Calendar className="h-4 w-4 shrink-0" />
              <span className="truncate">Attendance</span>
            </TabsTrigger>}
            {ticketsOn && <TabsTrigger
              value="tickets"
              className="min-w-0 w-full gap-1.5 rounded-xl px-2 py-2 text-xs sm:px-3 sm:text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all duration-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span className="truncate">Tickets</span>
            </TabsTrigger>}
          </TabsList>
        </motion.div>

        {/* Workforce Analytics */}
        <TabsContent value="workforce" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
          >
            <Card className="p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl">Employees by Department</CardTitle>
                <CardDescription>Distribution of all registered employees</CardDescription>
              </CardHeader>
              <CardContent>
                {deptTotal === 0 ? (
                  <p className="text-muted-foreground text-sm py-4 text-center">No employee data available.</p>
                ) : (
                  <div className="space-y-4">
                    {Object.entries(deptMap).map(([dept, count], index) => {
                      const pct = Math.round((count / deptTotal) * 100);
                      return (
                        <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                          <span className="font-medium">{dept}</span>
                          <div className="flex items-center gap-4">
                            <span className="text-sm text-foreground/70">{count} employees</span>
                            <div className="w-20 bg-muted/30 rounded-full h-2">
                              <div className="bg-primary h-2 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-sm font-medium">{pct}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Department Analytics */}
        <TabsContent value="departments" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
          >
            <div className="flex flex-col lg:flex-row gap-6">
              <Card className="flex-1 p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">Department Distribution</CardTitle>
                      <CardDescription>Employee count by department</CardDescription>
                    </div>
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center shadow-lg">
                      <Building2 className="w-6 h-6 text-primary-foreground" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {deptTotal === 0 ? (
                    <p className="text-muted-foreground text-sm py-4 text-center">No data available.</p>
                  ) : (
                    <div className="space-y-3">
                      {Object.entries(deptMap).map(([dept, count], index) => {
                        const pct = Math.round((count / deptTotal) * 100);
                        return (
                          <div key={index} className="flex items-center justify-between p-2 bg-muted/20 rounded-lg hover:bg-muted/30 transition-colors">
                            <span className="text-sm font-medium">{dept}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground">{count}</span>
                              <span className="text-sm font-bold text-primary">{pct}%</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="flex-1 p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">Department Summary</CardTitle>
                      <CardDescription>Key metrics by department</CardDescription>
                    </div>
                    <div className="w-12 h-12 bg-gradient-to-br from-secondary to-accent rounded-2xl flex items-center justify-center shadow-lg">
                      <TrendingUp className="w-6 h-6 text-primary-foreground" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {deptTotal === 0 ? (
                    <p className="text-muted-foreground text-sm py-4 text-center">No data available.</p>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-4 bg-primary/10 rounded-xl border border-primary/20">
                        <div className="flex items-center gap-2 mb-2">
                          <Users className="w-5 h-5 text-primary" />
                          <span className="font-semibold">Largest Department</span>
                        </div>
                        <div className="text-2xl font-bold">
                          {Object.entries(deptMap).reduce((a, b) => (a[1] > b[1] ? a : b))[0]}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {Math.max(...Object.values(deptMap))} employees
                        </div>
                      </div>
                      <div className="p-4 bg-accent/10 rounded-xl border border-accent/20">
                        <div className="flex items-center gap-2 mb-2">
                          <Building2 className="w-5 h-5 text-accent" />
                          <span className="font-semibold">Department Count</span>
                        </div>
                        <div className="text-2xl font-bold">{Object.keys(deptMap).length}</div>
                        <div className="text-sm text-muted-foreground">Active departments</div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </TabsContent>

        {/* Attendance Reports */}
        {attendanceOn && <TabsContent value="attendance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Today&apos;s Attendance Summary
                </CardTitle>
                <CardDescription>Based on loaded attendance records</CardDescription>
              </CardHeader>
              <CardContent>
                {attendances.length === 0 ? (
                  <p className="text-muted-foreground text-sm py-4 text-center">No attendance data available.</p>
                ) : (
                  <div className="space-y-4">
                    {[
                      { label: 'Present', value: presentCount, color: 'bg-chart-2' },
                      { label: 'Late', value: lateCount, color: 'bg-chart-5' },
                      { label: 'Absent', value: absentCount, color: 'bg-destructive' },
                    ].map(({ label, value, color }) => {
                      const pct = attendances.length > 0 ? Math.round((value / attendances.length) * 100) : 0;
                      return (
                        <div key={label} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                          <span className="font-medium">{label}</span>
                          <div className="flex items-center gap-4">
                            <span className="text-sm text-foreground/70">{value} employees</span>
                            <div className="w-20 bg-muted/30 rounded-full h-2">
                              <div className={`${color} h-2 rounded-full`} style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-sm font-medium">{pct}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="w-5 h-5" />
                  Attendance Rate
                </CardTitle>
                <CardDescription>Overall attendance across loaded records</CardDescription>
              </CardHeader>
              <CardContent>
                {attendances.length === 0 ? (
                  <p className="text-muted-foreground text-sm py-4 text-center">No attendance data available.</p>
                ) : (
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-5xl font-bold text-foreground mb-2">
                        {attendances.length > 0
                          ? `${Math.round(((presentCount + lateCount) / attendances.length) * 100)}%`
                          : '—'}
                      </div>
                      <p className="text-sm text-muted-foreground">Overall attendance rate</p>
                    </div>
                    <div className="p-4 bg-muted/20 rounded-xl">
                      <div className="flex justify-between text-sm mb-1">
                        <span>Total Records</span>
                        <span className="font-bold">{attendances.length}</span>
                      </div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Present + Late</span>
                        <span className="font-bold text-chart-2">{presentCount + lateCount}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Absent</span>
                        <span className="font-bold text-destructive">{absentCount}</span>
                      </div>
                    </div>
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        Attendance data reflects the currently loaded records. Use filters on the Attendance page for precise date-range analysis.
                      </AlertDescription>
                    </Alert>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>}

        {/* Ticket Statistics */}
        {ticketsOn && <TabsContent value="tickets" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Ticket Overview
                </CardTitle>
                <CardDescription>Summary of all support tickets</CardDescription>
              </CardHeader>
              <CardContent>
                {tickets.length === 0 ? (
                  <p className="text-muted-foreground text-sm py-4 text-center">No ticket data available.</p>
                ) : (
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="p-4 bg-muted/20 rounded-lg text-center">
                      <p className="text-2xl font-bold">{ticketTotal}</p>
                      <p className="text-sm text-foreground/70">Total Tickets</p>
                    </div>
                    <div className="p-4 bg-muted/20 rounded-lg text-center">
                      <p className="text-2xl font-bold text-chart-2">{resolvedTickets}</p>
                      <p className="text-sm text-foreground/70">Resolved</p>
                    </div>
                    <div className="p-4 bg-muted/20 rounded-lg text-center">
                      <p className="text-2xl font-bold text-primary">{pendingTickets}</p>
                      <p className="text-sm text-foreground/70">Open</p>
                    </div>
                  </div>
                )}
                <Button variant="outline" className="w-full" onClick={() => handleExport('Ticket Report')}>
                  <Download className="w-4 h-4 mr-2" />
                  Export Ticket Report
                </Button>
              </CardContent>
            </Card>

            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="w-5 h-5" />
                  Tickets by Category
                </CardTitle>
                <CardDescription>Distribution by ticket type</CardDescription>
              </CardHeader>
              <CardContent>
                {tickets.length === 0 ? (
                  <p className="text-muted-foreground text-sm py-4 text-center">No ticket data available.</p>
                ) : (
                  <div className="space-y-4">
                    {Object.entries(
                      tickets.reduce<Record<string, number>>((acc, t) => {
                        acc[t.category] = (acc[t.category] ?? 0) + 1;
                        return acc;
                      }, {})
                    ).map(([cat, count], index) => {
                      const pct = tickets.length > 0 ? Math.round((count / tickets.length) * 100) : 0;
                      return (
                        <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                          <span className="font-medium capitalize">{cat.replace(/_/g, ' ')}</span>
                          <div className="flex items-center gap-4">
                            <span className="text-sm text-foreground/70">{count} tickets</span>
                            <div className="w-20 bg-muted/30 rounded-full h-2">
                              <div className="bg-chart-2 h-2 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-sm font-medium">{pct}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>}
      </Tabs>

      {/* Export Confirmation Dialog */}
      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Download className="w-5 h-5 text-primary" />
              Export Report
            </DialogTitle>
            <DialogDescription>
              Choose the format for your {exportType} report
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-muted/50 rounded-lg">
              <h4 className="font-medium mb-2">Export Details</h4>
              <div className="space-y-1 text-sm">
                <p><strong>Report Type:</strong> {exportType}</p>
                <p><strong>Period:</strong> {selectedPeriod}</p>
                <p><strong>Generated:</strong> {new Date().toLocaleDateString()}</p>
              </div>
            </div>
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                The report will be generated and downloaded automatically. This may take a few moments for large datasets.
              </AlertDescription>
            </Alert>
            {isExporting && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Generating report...</span>
                </div>
                <Progress value={66} className="w-full" />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowExportDialog(false)}>
              Cancel
            </Button>
            <Button onClick={confirmExport} disabled={isExporting}>
              <Download className="w-4 h-4 mr-2" />
              {isExporting ? 'Generating...' : 'Export Report'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
