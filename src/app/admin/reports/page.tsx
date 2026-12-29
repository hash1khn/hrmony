"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Download,
  Users,
  Calendar,
  AlertCircle,
  
  Clock,
  PieChart,
  MoreHorizontal,
  FileText,
  
  RefreshCw,
  DollarSign,
  Briefcase,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchTickets } from "@/store/slices/ticketsSlice";
import { useTicketCounts } from "@/hooks/useTicketCounts";
import { fetchDepartments } from "@/store/slices/organizationSlice";
import { fetchReport } from "@/store/slices/reportsSlice";
import { apiClient } from "@/lib/api";
import { plural } from "@/lib/utils";
import { CATEGORY_LABELS, TICKET_CATEGORY } from "@/types/ticket.types";
import type { ReportSummaries, ReportType } from "@/types/report.types";
import { StatTile } from "@/components/StatTile";
import PayrollDepartmentCharts from "@/components/payroll/PayrollDepartmentCharts";
import { getRange, type DatePreset } from "@/lib/report-range";
import { formatPKR } from "@/lib/format-pkr";
import { useEnabledReportTypes, useFeature } from "@/lib/features";
import { LG_COLS } from "@/lib/grid";

const ALL_REPORT_TYPES: readonly ReportType[] = ["employees", "attendance", "leave", "payroll", "recruitment"];

function num(v: unknown, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export default function Reports() {
  const { toast } = useToast();
  const dispatch = useAppDispatch();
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

  const ticketCounts = useTicketCounts("org");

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
  const money = (v: string | undefined) => formatPKR(num(v));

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
    <div className="space-y-6">
      <div>
        <div>
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Reports</h1>
              <p className="mt-1 text-sm text-muted-foreground">Employees, attendance, leave, payroll and hiring for the period you choose</p>
            </div>
            <div className="flex gap-3 flex-wrap items-end">
              <div className="space-y-1">
                <Label htmlFor="reports-period" className="text-xs text-muted-foreground">Period</Label>
                <Select value={datePreset} onValueChange={(v) => onPresetChange(v as DatePreset)}>
                  <SelectTrigger id="reports-period" className="w-[160px]"><SelectValue /></SelectTrigger>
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
                <Label htmlFor="reports-from" className="text-xs text-muted-foreground">From</Label>
                <Input id="reports-from" type="date" value={from} onChange={(e) => { setFrom(e.target.value); setDatePreset("custom"); }} className="w-[150px]" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="reports-to" className="text-xs text-muted-foreground">To</Label>
                <Input id="reports-to" type="date" value={to} onChange={(e) => { setTo(e.target.value); setDatePreset("custom"); }} className="w-[150px]" />
              </div>
              <Button variant="outline" onClick={handleRefresh} className="hover:bg-muted/50">
                <RefreshCw className="w-4 h-4 mr-2" />Refresh
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button className="bg-primary transition-all">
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
              <Label htmlFor="reports-department-filter" className="text-xs text-muted-foreground">Department filter</Label>
              <Select value={departmentId} onValueChange={setDepartmentId}>
                <SelectTrigger id="reports-department-filter" className="w-[220px]"><SelectValue placeholder="All departments" /></SelectTrigger>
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
      </div>

      {/* Summary Cards */}
      <div className={`grid grid-cols-2 ${LG_COLS[1 + Number(reportOn("attendance")) + 2 * Number(ticketsOn)]} gap-3 sm:gap-6 items-start lg:items-stretch`}>
        <StatTile label="Total Employees" value={totalEmployees} hint="In selected scope" />
        {reportOn("attendance") && (
          <StatTile label="Present (period)" value={presentCount} hint={attendanceRate ? `${attendanceRate}% attendance rate` : "Present or late records"} />
        )}
        {ticketsOn && (
          <>
            <StatTile label="Open Tickets" value={ticketCounts?.open ?? "—"} hint="Not started yet, all dates" />
            <StatTile label="Resolved Tickets" value={ticketCounts?.closed ?? "—"} hint="Closed tickets, all dates" />
          </>
        )}
      </div>

      <Tabs value={currentTab} onValueChange={setActiveTab} className="space-y-6">
        <div>
          <TabsList className={`grid h-auto min-h-11 w-full grid-cols-3 ${LG_COLS[tabs.length]} items-stretch gap-1 overflow-hidden rounded-2xl border border-border/50 bg-muted/50 p-1.5 shadow-lg sm:p-2`}>
            {tabs.map(({ value, label, icon: Icon }) => (
              <TabsTrigger key={value} value={value} className="min-w-0 w-full gap-1.5 rounded-xl px-2 py-2 text-xs sm:px-3 sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all">
                <Icon className="h-4 w-4 shrink-0" /><span className="truncate">{label}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="workforce" className="space-y-6">
          <Card className="p-5 transition-all rounded-2xl">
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
                    <StatTile inset label="Total employees" value={totalEmployees} />
                    <StatTile inset label="New joiners in range" value={num(empSummary?.new_joiners_in_range)} />
                    <StatTile inset label="On probation" value={num(empSummary?.employees_in_probation)} />
                    <StatTile inset label="Departments" value={deptDistribution.length} />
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
                                <span className="text-sm text-foreground/70">{plural(dept.count, "employee")}</span>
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
            <Card>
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
            <Card>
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
          <Card>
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
                  <StatTile inset label="Approved leaves" value={num(leaveSummary?.total_leaves)} />
                  <StatTile inset label="Leave days" value={num(leaveSummary?.total_days)} />
                  <StatTile inset label="Employees on leave" value={employeesOnLeave} />
                  <StatTile inset label="Leave types used" value={leaveTypeCount} />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        )}

        {reportOn("payroll") && (
        <TabsContent value="payroll" className="space-y-6">
          <Card>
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
                    <StatTile inset label="Gross salary" value={money(payrollSummary?.total_gross_salary)} />
                    <StatTile inset label="Deductions" value={money(payrollSummary?.total_deductions)} />
                    <StatTile inset label="Tax" value={money(payrollSummary?.total_tax_amount)} />
                    <StatTile inset label="Net salary" value={money(payrollSummary?.total_net_salary)} />
                  </div>
                  {payrollSummary && (
                    <div className="space-y-2">
                      <h4 className="font-medium">By department</h4>
                      <PayrollDepartmentCharts rows={payrollSummary.by_department} />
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
          <Card>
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
                  <StatTile inset label="Jobs" value={totalJobs} />
                  <StatTile inset label="Applications" value={num(recruitSummary?.applications_received_in_range)} />
                  <StatTile inset label="Shortlisted or further" value={num(recruitSummary?.conversion.shortlisted)} />
                  <StatTile inset label="Interviews scheduled" value={num(recruitSummary?.interviews_scheduled_in_range)} />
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
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><BarChart3 className="w-5 h-5" />Ticket Overview</CardTitle>
                <CardDescription>All support tickets, whatever dates are selected above</CardDescription>
              </CardHeader>
              <CardContent>
                {tickets.length === 0 ? <p className="text-muted-foreground text-sm py-4 text-center">No ticket data available.</p> : (
                  <div className="grid grid-cols-1 gap-4 mb-6 sm:grid-cols-3">
                    <StatTile inset label="Total Tickets" value={ticketCounts?.total ?? "—"} />
                    <StatTile inset label="Resolved" value={ticketCounts?.closed ?? "—"} />
                    <StatTile inset label="Open" value={ticketCounts?.open ?? "—"} />
                  </div>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><PieChart className="w-5 h-5" />Tickets by Category</CardTitle>
                <CardDescription>{ticketTotal > tickets.length ? `The latest ${tickets.length} tickets by type` : "All tickets by type"}</CardDescription>
              </CardHeader>
              <CardContent>
                {tickets.length === 0 ? <p className="text-muted-foreground text-sm py-4 text-center">No ticket data available.</p> : (
                  <div className="space-y-4">
                    {Object.entries(tickets.reduce<Record<string, number>>((acc, t) => { acc[t.category] = (acc[t.category] ?? 0) + 1; return acc; }, {})).map(([cat, count]) => {
                      const pct = tickets.length > 0 ? Math.round((count / tickets.length) * 100) : 0;
                      return (
                        <div key={cat} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                          <span className="font-medium capitalize">{CATEGORY_LABELS[cat as TICKET_CATEGORY] ?? cat.replace(/_/g, " ")}</span>
                          <div className="flex items-center gap-4">
                            <span className="text-sm text-foreground/70">{plural(count, "ticket")}</span>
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
              <Label htmlFor="reports-report-type">Report type</Label>
              <Select value={exportType} onValueChange={(v) => setExportType(v as ReportType)}>
                <SelectTrigger id="reports-report-type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="employees">Employees</SelectItem>
                  {reportOn("attendance") && <SelectItem value="attendance">Attendance</SelectItem>}
                  {reportOn("leave") && <SelectItem value="leave">Leave</SelectItem>}
                  {reportOn("payroll") && <SelectItem value="payroll">Payroll</SelectItem>}
                  {reportOn("recruitment") && <SelectItem value="recruitment">Recruitment</SelectItem>}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reports-format">Format</Label>
              <Select value={exportFormat} onValueChange={(v) => setExportFormat(v as "csv" | "xlsx")}>
                <SelectTrigger id="reports-format"><SelectValue /></SelectTrigger>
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
