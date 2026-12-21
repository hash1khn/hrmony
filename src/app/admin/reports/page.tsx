"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  Download,
  Users,
  Calendar,
  AlertCircle,
  Building2,
  Clock,
  PieChart,
  MoreHorizontal,
  FileText,
  Filter,
  RefreshCw,
  DollarSign,
  Briefcase,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchTickets } from "@/store/slices/ticketsSlice";
import { fetchDepartments } from "@/store/slices/organizationSlice";
import { fetchReport } from "@/store/slices/reportsSlice";
import { apiClient } from "@/lib/api";
import { TICKET_STATUS } from "@/types/ticket.types";
import type { ReportSummaries, ReportType } from "@/types/report.types";
import KPICard from "@/components/KPICard";
import { useEnabledReportTypes, useFeature } from "@/lib/features";

const ALL_REPORT_TYPES: readonly ReportType[] = ["employees", "attendance", "leave", "payroll", "recruitment"];
const KPI_LG_COLS: Record<number, string> = { 1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" };
const TAB_LG_COLS: Record<number, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
};

type DatePreset = "this-week" | "this-month" | "this-quarter" | "this-year" | "custom";

function fmtDate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getRange(preset: DatePreset): { from: string; to: string } {
  const now = new Date();
  const to = fmtDate(now);
  const start = new Date(now);
  if (preset === "this-week") {
    const day = start.getDay();
    const diff = day === 0 ? 6 : day - 1; // Monday start
    start.setDate(start.getDate() - diff);
  } else if (preset === "this-month") {
    start.setDate(1);
  } else if (preset === "this-quarter") {
    const qStartMonth = Math.floor(start.getMonth() / 3) * 3;
    start.setMonth(qStartMonth, 1);
  } else if (preset === "this-year") {
    start.setMonth(0, 1);
  } else {
    start.setDate(1);
  }
  return { from: fmtDate(start), to };
}

function num(v: unknown, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export default function Reports() {
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  // Modules switched off for the organization answer 403, so skip their requests
  const ticketsOn = useFeature("tickets");
  const reportTypes = useEnabledReportTypes(ALL_REPORT_TYPES);
  const reportOn = (type: ReportType) => reportTypes.includes(type);

  const [datePreset, setDatePreset] = useState<DatePreset>("this-month");
  const defaultRange = useMemo(() => getRange("this-month"), []);
  const [from, setFrom] = useState(defaultRange.from);
  const [to, setTo] = useState(defaultRange.to);
  const [departmentId, setDepartmentId] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<string>("workforce");

  const [showExportDialog, setShowExportDialog] = useState(false);
  const [exportType, setExportType] = useState<ReportType>("employees");
  const [exportFormat, setExportFormat] = useState<"csv" | "xlsx">("xlsx");
  const [isExporting, setIsExporting] = useState(false);

  const tickets = useAppSelector((state) => state.tickets.tickets) ?? [];
  const ticketTotal = useAppSelector((state) => state.tickets.pagination.total) ?? 0;
  const departments = useAppSelector((state) => state.organization?.departments ?? []);

  const employeesReport = useAppSelector((s) => s.reports.employees);
  const attendanceReport = useAppSelector((s) => s.reports.attendance);
  const leaveReport = useAppSelector((s) => s.reports.leave);
  const payrollReport = useAppSelector((s) => s.reports.payroll);
  const recruitmentReport = useAppSelector((s) => s.reports.recruitment);

  const reportQuery = useMemo(() => {
    const q: Record<string, string | number | undefined> = { from, to, limit: 100, page: 1 };
    if (departmentId !== "all") q.department_id = Number(departmentId);
    return q;
  }, [from, to, departmentId]);

  useEffect(() => {
    if (ticketsOn) dispatch(fetchTickets({ limit: 100 }));
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
  }, [dispatch, ticketsOn]);

  const loadAllReports = () => {
    reportTypes.forEach((type) => dispatch(fetchReport({ type, query: reportQuery })));
  };

  useEffect(() => {
    loadAllReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportQuery, reportTypes]);

  const onPresetChange = (value: DatePreset) => {
    setDatePreset(value);
    if (value !== "custom") {
      const r = getRange(value);
      setFrom(r.from);
      setTo(r.to);
    }
  };

  // Ticket stats (left as-is per issue)
  const resolvedTickets = tickets.filter((t) => t.status === TICKET_STATUS.CLOSED).length;
  const pendingTickets = tickets.filter((t) => t.status === TICKET_STATUS.OPEN).length;

  const empSummary = employeesReport.data?.summary as ReportSummaries["employees"] | undefined;
  const attSummary = attendanceReport.data?.summary as ReportSummaries["attendance"] | undefined;
  const leaveSummary = leaveReport.data?.summary as ReportSummaries["leave"] | undefined;
  const payrollSummary = payrollReport.data?.summary as ReportSummaries["payroll"] | undefined;
  const recruitSummary = recruitmentReport.data?.summary as ReportSummaries["recruitment"] | undefined;

  const attByStatus = attSummary?.by_status ?? {};
  const totalEmployees = num(empSummary?.total_headcount);
  const presentCount = num(attByStatus.present) + num(attByStatus.late);
  const attendanceRate = num(attSummary?.attendance_rate);
  const totalAttendance = num(attSummary?.total_records);
  const totalJobs = Object.values(recruitSummary?.jobs_by_status ?? {}).reduce((sum, n) => sum + num(n), 0);
  const leaveTypeCount = Object.keys(leaveSummary?.by_leave_type ?? {}).length;
  const employeesOnLeave = leaveSummary?.by_employee.length ?? 0;
  const money = (v: string | undefined) => num(v).toLocaleString(undefined, { maximumFractionDigits: 2 });

  const deptDistribution: Array<{ name: string; count: number }> = useMemo(
    () =>
      (empSummary?.by_department ?? []).map((d) => ({
        name: d.department_name ?? `Department ${d.department_id ?? ""}`,
        count: num(d.headcount),
      })),
    [empSummary],
  );

  const deptTotal = deptDistribution.reduce((s, d) => s + d.count, 0) || totalEmployees || 0;

  const handleExport = (type: ReportType) => {
    setExportType(type);
    setExportFormat("xlsx");
    setShowExportDialog(true);
  };

  const confirmExport = async () => {
    setIsExporting(true);
    try {
      await apiClient.downloadReport(exportType, exportFormat, reportQuery);
      toast({ title: "Export complete", description: `${exportType} report downloaded as ${exportFormat.toUpperCase()}.` });
      setShowExportDialog(false);
    } catch (err: unknown) {
      toast({
        title: "Export failed",
        description: err instanceof Error ? err.message : "Failed to export report.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleRefresh = () => {
    if (ticketsOn) dispatch(fetchTickets({ limit: 100 }));
    loadAllReports();
    toast({ title: "Data refreshed", description: "Reports updated for the selected period." });
  };

  const tabs = [
    { value: "workforce", label: "Employees", icon: Users, on: true },
    { value: "attendance", label: "Attendance", icon: Calendar, on: reportOn("attendance") },
    { value: "leave", label: "Leave", icon: FileText, on: reportOn("leave") },
    { value: "payroll", label: "Payroll", icon: DollarSign, on: reportOn("payroll") },
    { value: "recruitment", label: "Recruitment", icon: Briefcase, on: reportOn("recruitment") },
    { value: "tickets", label: "Tickets", icon: AlertCircle, on: ticketsOn },
  ].filter((tab) => tab.on);
  const currentTab = tabs.some((tab) => tab.value === activeTab) ? activeTab : "workforce";

  const reportLabel = (t: ReportType) => ({ employees: "Employees", attendance: "Attendance", leave: "Leave", payroll: "Payroll", recruitment: "Recruitment" }[t]);
  return (
    <div className="space-y-8 p-6 bg-gradient-to-br from-background via-background to-muted/20 min-h-screen">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5 rounded-3xl blur-3xl"></div>
        <div className="relative bg-background/60 backdrop-blur-xl border border-border/50 rounded-3xl p-8 shadow-2xl">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center shadow-lg">
                <BarChart3 className="w-8 h-8 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Analytics Dashboard</h1>
                <p className="text-muted-foreground mt-2 text-lg">Comprehensive workforce insights and reports</p>
              </div>
            </div>
            <div className="flex gap-3 flex-wrap items-end">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Period</Label>
                <Select value={datePreset} onValueChange={(v) => onPresetChange(v as DatePreset)}>
                  <SelectTrigger className="w-[160px] bg-background/50"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="this-week">This week</SelectItem>
                    <SelectItem value="this-month">This month</SelectItem>
                    <SelectItem value="this-quarter">This quarter</SelectItem>
                    <SelectItem value="this-year">This year</SelectItem>
                    <SelectItem value="custom">Custom range</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">From</Label>
                <Input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setDatePreset("custom"); }} className="w-[150px] bg-background/50" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">To</Label>
                <Input type="date" value={to} onChange={(e) => { setTo(e.target.value); setDatePreset("custom"); }} className="w-[150px] bg-background/50" />
              </div>
              <Button variant="outline" onClick={handleRefresh} className="hover:bg-muted/50">
                <RefreshCw className="w-4 h-4 mr-2" />Refresh
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button className="bg-gradient-to-r from-primary to-accent hover:shadow-lg hover:shadow-primary/50 transition-all duration-300">
                    <Download className="w-4 h-4 mr-2" />Export Report<MoreHorizontal className="w-4 h-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Export (uses current filters)</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleExport("employees")}><Users className="mr-2 h-4 w-4" />Employees report</DropdownMenuItem>
                  {reportOn("attendance") && <DropdownMenuItem onClick={() => handleExport("attendance")}><Calendar className="mr-2 h-4 w-4" />Attendance report</DropdownMenuItem>}
                  {reportOn("leave") && <DropdownMenuItem onClick={() => handleExport("leave")}><FileText className="mr-2 h-4 w-4" />Leave report</DropdownMenuItem>}
                  {reportOn("payroll") && <DropdownMenuItem onClick={() => handleExport("payroll")}><DollarSign className="mr-2 h-4 w-4" />Payroll report</DropdownMenuItem>}
                  {reportOn("recruitment") && <DropdownMenuItem onClick={() => handleExport("recruitment")}><Briefcase className="mr-2 h-4 w-4" />Recruitment report</DropdownMenuItem>}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3 flex-wrap">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Department filter</Label>
              <Select value={departmentId} onValueChange={setDepartmentId}>
                <SelectTrigger className="w-[220px] bg-background/50"><SelectValue placeholder="All departments" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All departments</SelectItem>
                  {departments.map((d: any) => (
                    <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <p className="text-xs text-muted-foreground mt-5">Showing data for {from} to {to}. Summary totals are computed over the full filtered dataset.</p>
          </div>
        </div>
      </motion.div>

      {/* Summary Cards */}
      <div className={`grid grid-cols-2 ${KPI_LG_COLS[1 + Number(reportOn("attendance")) + 2 * Number(ticketsOn)]} gap-3 sm:gap-6 items-start lg:items-stretch`}>
        <KPICard title="Total Employees" value={totalEmployees} description="In selected scope" interactiveImage="users" animationDelay={100} />
        {reportOn("attendance") && (
          <KPICard title="Present (period)" value={presentCount} description={attendanceRate ? `${attendanceRate}% attendance rate` : "Present or late records"} interactiveImage="calendar" animationDelay={200} />
        )}
        {ticketsOn && (
          <>
            <KPICard title="Open Tickets" value={pendingTickets} description="Awaiting resolution (tickets module)" interactiveImage="requests" animationDelay={300} />
            <KPICard title="Resolved Tickets" value={resolvedTickets} description="Closed tickets (tickets module)" interactiveImage="leave-requests" animationDelay={400} />
          </>
        )}
      </div>

      <Tabs value={currentTab} onValueChange={setActiveTab} className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }}>
          <TabsList className={`grid h-auto min-h-11 w-full grid-cols-3 ${TAB_LG_COLS[tabs.length]} items-stretch gap-1 overflow-hidden rounded-2xl border border-border/50 bg-muted/50 p-1.5 shadow-lg backdrop-blur-sm sm:p-2`}>
            {tabs.map(({ value, label, icon: Icon }) => (
              <TabsTrigger key={value} value={value} className="min-w-0 w-full gap-1.5 rounded-xl px-2 py-2 text-xs sm:px-3 sm:text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all duration-300">
                <Icon className="h-4 w-4 shrink-0" /><span className="truncate">{label}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </motion.div>

        <TabsContent value="workforce" className="space-y-6">
          <Card className="p-5 hover:shadow-xl transition-all duration-300 rounded-2xl frosted-glass">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <CardTitle className="text-xl">Employees report</CardTitle>
                  <CardDescription>Headcount and distribution for the selected period</CardDescription>
                </div>
                <Button variant="outline" onClick={() => handleExport("employees")}><Download className="w-4 h-4 mr-2" />Export</Button>
              </div>
            </CardHeader>
            <CardContent>
              {employeesReport.loading ? <p className="text-sm text-muted-foreground">Loading employee report...</p> : employeesReport.error ? <p className="text-sm text-destructive">{employeesReport.error}</p> : (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 bg-muted/20 rounded-lg"><p className="text-2xl font-bold">{totalEmployees}</p><p className="text-sm text-muted-foreground">Total employees</p></div>
                    <div className="p-4 bg-muted/20 rounded-lg"><p className="text-2xl font-bold">{num(empSummary?.new_joiners_in_range)}</p><p className="text-sm text-muted-foreground">New joiners in range</p></div>
                    <div className="p-4 bg-muted/20 rounded-lg"><p className="text-2xl font-bold">{num(empSummary?.employees_in_probation)}</p><p className="text-sm text-muted-foreground">On probation</p></div>
                    <div className="p-4 bg-muted/20 rounded-lg"><p className="text-2xl font-bold">{deptDistribution.length}</p><p className="text-sm text-muted-foreground">Departments</p></div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-3">By department</h4>
                    {deptDistribution.length === 0 ? <p className="text-sm text-muted-foreground">No department breakdown available.</p> : (
                      <div className="space-y-3">
                        {deptDistribution.map((dept) => {
                          const pct = deptTotal > 0 ? Math.round((dept.count / deptTotal) * 100) : 0;
                          return (
                            <div key={dept.name} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg gap-4">
                              <span className="font-medium">{dept.name}</span>
                              <div className="flex items-center gap-4">
                                <span className="text-sm text-foreground/70">{dept.count} employees</span>
                                <div className="w-20 bg-muted/30 rounded-full h-2"><div className="bg-primary h-2 rounded-full" style={{ width: `${pct}%` }} /></div>
                                <span className="text-sm font-medium w-10 text-right">{pct}%</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {reportOn("attendance") && (
        <TabsContent value="attendance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="frosted-glass">
              <CardHeader>
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <CardTitle className="flex items-center gap-2"><Clock className="w-5 h-5" />Attendance summary</CardTitle>
                    <CardDescription>Computed from full filtered dataset</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleExport("attendance")}><Download className="w-4 h-4 mr-2" />Export</Button>
                </div>
              </CardHeader>
              <CardContent>
                {attendanceReport.loading ? <p className="text-sm text-muted-foreground">Loading...</p> : attendanceReport.error ? <p className="text-sm text-destructive">{attendanceReport.error}</p> : (
                  <div className="space-y-4">
                    {[
                      { label: "Present", value: num(attByStatus.present), color: "bg-chart-2" },
                      { label: "Late", value: num(attByStatus.late), color: "bg-chart-5" },
                      { label: "Half day", value: num(attByStatus.half_day), color: "bg-chart-4" },
                      { label: "Absent", value: num(attByStatus.absent), color: "bg-destructive" },
                      { label: "On leave", value: num(attByStatus.on_leave), color: "bg-primary" },
                    ].map(({ label, value, color }) => {
                      const pct = totalAttendance > 0 ? Math.round((value / totalAttendance) * 100) : 0;
                      return (
                        <div key={label} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                          <span className="font-medium">{label}</span>
                          <div className="flex items-center gap-4">
                            <span className="text-sm text-foreground/70">{value}</span>
                            <div className="w-20 bg-muted/30 rounded-full h-2"><div className={`${color} h-2 rounded-full`} style={{ width: `${pct}%` }} /></div>
                            <span className="text-sm font-medium w-10 text-right">{pct}%</span>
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
                <CardTitle className="flex items-center gap-2"><PieChart className="w-5 h-5" />Attendance rate</CardTitle>
                <CardDescription>Overall rate for selected period</CardDescription>
              </CardHeader>
              <CardContent>
                {attendanceReport.loading ? <p className="text-sm text-muted-foreground">Loading...</p> : attendanceReport.error ? <p className="text-sm text-destructive">{attendanceReport.error}</p> : (
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-5xl font-bold text-foreground mb-2">{attendanceRate ? `${attendanceRate}%` : "—"}</div>
                      <p className="text-sm text-muted-foreground">Attended working days (holidays, weekends and leave not counted)</p>
                    </div>
                    <div className="p-4 bg-muted/20 rounded-xl space-y-1 text-sm">
                      <div className="flex justify-between"><span>Total records</span><span className="font-bold">{totalAttendance}</span></div>
                      <div className="flex justify-between"><span>Average late minutes</span><span className="font-bold">{num(attSummary?.average_late_minutes)}</span></div>
                      <div className="flex justify-between"><span>Total late minutes</span><span className="font-bold">{num(attSummary?.total_late_minutes)}</span></div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        )}

        {reportOn("leave") && (
        <TabsContent value="leave" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <CardTitle>Leave report</CardTitle>
                  <CardDescription>Approved leave overlapping the selected period; days are counted inside the period only</CardDescription>
                </div>
                <Button variant="outline" onClick={() => handleExport("leave")}><Download className="w-4 h-4 mr-2" />Export</Button>
              </div>
            </CardHeader>
            <CardContent>
              {leaveReport.loading ? <p className="text-sm text-muted-foreground">Loading...</p> : leaveReport.error ? <p className="text-sm text-destructive">{leaveReport.error}</p> : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-muted/20 rounded-lg"><p className="text-2xl font-bold">{num(leaveSummary?.total_leaves)}</p><p className="text-sm text-muted-foreground">Approved leaves</p></div>
                  <div className="p-4 bg-muted/20 rounded-lg"><p className="text-2xl font-bold">{num(leaveSummary?.total_days)}</p><p className="text-sm text-muted-foreground">Leave days</p></div>
                  <div className="p-4 bg-muted/20 rounded-lg"><p className="text-2xl font-bold">{employeesOnLeave}</p><p className="text-sm text-muted-foreground">Employees on leave</p></div>
                  <div className="p-4 bg-muted/20 rounded-lg"><p className="text-2xl font-bold">{leaveTypeCount}</p><p className="text-sm text-muted-foreground">Leave types used</p></div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        )}

        {reportOn("payroll") && (
        <TabsContent value="payroll" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <CardTitle>Payroll report</CardTitle>
                  <CardDescription>Payroll totals for pay periods overlapping the selected period</CardDescription>
                </div>
                <Button variant="outline" onClick={() => handleExport("payroll")}><Download className="w-4 h-4 mr-2" />Export</Button>
              </div>
            </CardHeader>
            <CardContent>
              {payrollReport.loading ? <p className="text-sm text-muted-foreground">Loading...</p> : payrollReport.error ? <p className="text-sm text-destructive">{payrollReport.error}</p> : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 bg-muted/20 rounded-lg"><p className="text-2xl font-bold">{money(payrollSummary?.total_gross_salary)}</p><p className="text-sm text-muted-foreground">Gross salary</p></div>
                    <div className="p-4 bg-muted/20 rounded-lg"><p className="text-2xl font-bold">{money(payrollSummary?.total_deductions)}</p><p className="text-sm text-muted-foreground">Deductions</p></div>
                    <div className="p-4 bg-muted/20 rounded-lg"><p className="text-2xl font-bold">{money(payrollSummary?.total_tax_amount)}</p><p className="text-sm text-muted-foreground">Tax</p></div>
                    <div className="p-4 bg-muted/20 rounded-lg"><p className="text-2xl font-bold">{money(payrollSummary?.total_net_salary)}</p><p className="text-sm text-muted-foreground">Net salary</p></div>
                  </div>
                  {(payrollSummary?.by_department.length ?? 0) > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-medium">By department</h4>
                      {payrollSummary?.by_department.map((d) => (
                        <div key={d.department_id ?? "none"} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg gap-4 text-sm">
                          <span className="font-medium">{d.department_name}</span>
                          <span className="text-foreground/70">{d.headcount} employees · net {money(d.net_salary)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        )}

        {reportOn("recruitment") && (
        <TabsContent value="recruitment" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <CardTitle>Recruitment report</CardTitle>
                  <CardDescription>Jobs and applications in the selected period</CardDescription>
                </div>
                <Button variant="outline" onClick={() => handleExport("recruitment")}><Download className="w-4 h-4 mr-2" />Export</Button>
              </div>
            </CardHeader>
            <CardContent>
              {recruitmentReport.loading ? <p className="text-sm text-muted-foreground">Loading...</p> : recruitmentReport.error ? <p className="text-sm text-destructive">{recruitmentReport.error}</p> : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-muted/20 rounded-lg"><p className="text-2xl font-bold">{totalJobs}</p><p className="text-sm text-muted-foreground">Jobs</p></div>
                  <div className="p-4 bg-muted/20 rounded-lg"><p className="text-2xl font-bold">{num(recruitSummary?.applications_received_in_range)}</p><p className="text-sm text-muted-foreground">Applications</p></div>
                  <div className="p-4 bg-muted/20 rounded-lg"><p className="text-2xl font-bold">{num(recruitSummary?.conversion.shortlisted)}</p><p className="text-sm text-muted-foreground">Shortlisted or further</p></div>
                  <div className="p-4 bg-muted/20 rounded-lg"><p className="text-2xl font-bold">{num(recruitSummary?.interviews_scheduled_in_range)}</p><p className="text-sm text-muted-foreground">Interviews scheduled</p></div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        )}

        {/* Ticket Statistics - left as-is (not part of REPORT-01) */}
        {ticketsOn && (
        <TabsContent value="tickets" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><BarChart3 className="w-5 h-5" />Ticket Overview</CardTitle>
                <CardDescription>Summary of support tickets (tickets module, not report API)</CardDescription>
              </CardHeader>
              <CardContent>
                {tickets.length === 0 ? <p className="text-muted-foreground text-sm py-4 text-center">No ticket data available.</p> : (
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="p-4 bg-muted/20 rounded-lg text-center"><p className="text-2xl font-bold">{ticketTotal}</p><p className="text-sm text-foreground/70">Total Tickets</p></div>
                    <div className="p-4 bg-muted/20 rounded-lg text-center"><p className="text-2xl font-bold text-chart-2">{resolvedTickets}</p><p className="text-sm text-foreground/70">Resolved</p></div>
                    <div className="p-4 bg-muted/20 rounded-lg text-center"><p className="text-2xl font-bold text-primary">{pendingTickets}</p><p className="text-sm text-foreground/70">Open</p></div>
                  </div>
                )}
              </CardContent>
            </Card>
            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><PieChart className="w-5 h-5" />Tickets by Category</CardTitle>
                <CardDescription>Distribution by ticket type</CardDescription>
              </CardHeader>
              <CardContent>
                {tickets.length === 0 ? <p className="text-muted-foreground text-sm py-4 text-center">No ticket data available.</p> : (
                  <div className="space-y-4">
                    {Object.entries(tickets.reduce<Record<string, number>>((acc, t) => { acc[t.category] = (acc[t.category] ?? 0) + 1; return acc; }, {})).map(([cat, count]) => {
                      const pct = tickets.length > 0 ? Math.round((count / tickets.length) * 100) : 0;
                      return (
                        <div key={cat} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                          <span className="font-medium capitalize">{cat.replace(/_/g, " ")}</span>
                          <div className="flex items-center gap-4">
                            <span className="text-sm text-foreground/70">{count} tickets</span>
                            <div className="w-20 bg-muted/30 rounded-full h-2"><div className="bg-chart-2 h-2 rounded-full" style={{ width: `${pct}%` }} /></div>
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
        </TabsContent>
        )}
      </Tabs>

      {/* Export Dialog */}
      <Dialog open={showExportDialog} onOpenChange={(open) => { if (!isExporting) setShowExportDialog(open); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Download className="w-5 h-5 text-primary" />Export Report</DialogTitle>
            <DialogDescription>Download a real report file using the current filters.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Report type</Label>
              <Select value={exportType} onValueChange={(v) => setExportType(v as ReportType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="employees">Employees</SelectItem>
                  <SelectItem value="attendance">Attendance</SelectItem>
                  <SelectItem value="leave">Leave</SelectItem>
                  <SelectItem value="payroll">Payroll</SelectItem>
                  <SelectItem value="recruitment">Recruitment</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Format</Label>
              <Select value={exportFormat} onValueChange={(v) => setExportFormat(v as "csv" | "xlsx")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="xlsx">XLSX (Excel)</SelectItem>
                  <SelectItem value="csv">CSV</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg text-sm space-y-1">
              <p><strong>Period:</strong> {from} to {to}</p>
              <p><strong>Department:</strong> {departmentId === "all" ? "All" : (departments.find((d: any) => String(d.id) === departmentId)?.name || departmentId)}</p>
            </div>
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>The export uses the same filters as the report view.</AlertDescription>
            </Alert>
            {isExporting && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Generating report...</span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowExportDialog(false)} disabled={isExporting}>Cancel</Button>
            <Button onClick={confirmExport} disabled={isExporting}>
              <Download className="w-4 h-4 mr-2" />{isExporting ? "Exporting..." : "Export"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
