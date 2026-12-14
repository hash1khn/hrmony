"use client";

import React, { useEffect, useMemo, useState } from "react";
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
  Briefcase,
  DollarSign,
  RefreshCw,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useTheme } from "@/hooks/useTheme";
import { useToast } from "@/components/ui/use-toast";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchDepartments } from "@/store/slices/organizationSlice";
import { fetchLeaveTypes } from "@/store/slices/leaveSlice";
import { fetchJobs } from "@/store/slices/jobsSlice";
import { fetchPayrollRuns } from "@/store/slices/payrollSlice";
import { fetchReport } from "@/store/slices/reportsSlice";
import { apiClient } from "@/lib/api";
import type { ReportType } from "@/types/report.types";

type DatePreset = "this-week" | "this-month" | "last-month" | "this-quarter" | "this-year" | "custom";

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
    const diff = day === 0 ? 6 : day - 1;
    start.setDate(start.getDate() - diff);
  } else if (preset === "this-month") {
    start.setDate(1);
  } else if (preset === "last-month") {
    start.setMonth(start.getMonth() - 1, 1);
    const end = new Date(now.getFullYear(), now.getMonth(), 0);
    return { from: fmtDate(start), to: fmtDate(end) };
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
function num(v: unknown, fallback = 0) { const n = Number(v); return Number.isFinite(n) ? n : fallback; }

type EmployeeOption = { id: number; name: string };

export default function HRManagerReports() {
  const { themeClasses, cssVariables } = useTheme();
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  const departments = useAppSelector((s) => s.organization?.departments ?? []);
  const leaveTypes = useAppSelector((s) => s.leave?.leaveTypes ?? []);
  const jobs = useAppSelector((s) => s.jobs?.jobs ?? []);
  const payrollRuns = useAppSelector((s) => s.payroll?.runs ?? []);

  const attendanceReport = useAppSelector((s) => s.reports.attendance);
  const leaveReport = useAppSelector((s) => s.reports.leave);
  const payrollReport = useAppSelector((s) => s.reports.payroll);
  const recruitmentReport = useAppSelector((s) => s.reports.recruitment);
  const employeesReport = useAppSelector((s) => s.reports.employees);

  const [activeTab, setActiveTab] = useState<ReportType>("attendance");
  const [datePreset, setDatePreset] = useState<DatePreset>("this-month");
  const defaultRange = useMemo(() => getRange("this-month"), []);
  const [from, setFrom] = useState(defaultRange.from);
  const [to, setTo] = useState(defaultRange.to);

  // Filters
  const [showFilters, setShowFilters] = useState(false);
  const [departmentId, setDepartmentId] = useState("all");
  const [employeeId, setEmployeeId] = useState("all");
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [employeeOptions, setEmployeeOptions] = useState<EmployeeOption[]>([]);
  const [employeeSearchLoading, setEmployeeSearchLoading] = useState(false);
  // tab-specific
  const [leaveTypeId, setLeaveTypeId] = useState("all");
  const [leaveStatus, setLeaveStatus] = useState("all");
  const [attendanceStatus, setAttendanceStatus] = useState("all");
  const [payrollStatus, setPayrollStatus] = useState("all");
  const [payrollRunId, setPayrollRunId] = useState("all");
  const [recruitmentJobId, setRecruitmentJobId] = useState("all");
  const [recruitmentStatus, setRecruitmentStatus] = useState("all");

  // export
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [exportFormat, setExportFormat] = useState<"csv" | "xlsx">("xlsx");
  const [isExporting, setIsExporting] = useState(false);
  const [exportType, setExportType] = useState<ReportType>("attendance");

  useEffect(() => {
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
    dispatch(fetchLeaveTypes());
    dispatch(fetchJobs({ page: 1, limit: 100 } as any));
    dispatch(fetchPayrollRuns({ page: 1, limit: 100 } as any));
  }, [dispatch]);

  // Async employee search (simple debounce)
  useEffect(() => {
    const q = employeeSearch.trim();
    if (!q) { setEmployeeOptions([]); return; }
    let cancelled = false;
    const t = setTimeout(async () => {
      setEmployeeSearchLoading(true);
      try {
        const res: any = await apiClient.searchEmployees({ search: q, page: 1, limit: 20 } as any);
        const list = res?.data?.items || res?.data?.employees || res?.data || [];
        const mapped: EmployeeOption[] = (Array.isArray(list) ? list : []).map((e: any) => {
          const name = [e.first_name, e.last_name].filter(Boolean).join(" ") || e.name || e.email || `Employee ${e.id}`;
          return { id: Number(e.id), name };
        }).filter((e: EmployeeOption) => Number.isFinite(e.id));
        if (!cancelled) setEmployeeOptions(mapped);
      } catch {
        if (!cancelled) setEmployeeOptions([]);
      } finally {
        if (!cancelled) setEmployeeSearchLoading(false);
      }
    }, 300);
    return () => { cancelled = true; clearTimeout(t); };
  }, [employeeSearch]);

  const baseQuery = useMemo(() => {
    const q: Record<string, string | number | undefined> = { from, to, page: 1, limit: 100 };
    if (departmentId !== "all") q.department_id = Number(departmentId);
    if (employeeId !== "all") q.employee_id = Number(employeeId);
    return q;
  }, [from, to, departmentId, employeeId]);

  const queryFor = (type: ReportType): Record<string, string | number | undefined> => {
    const q = { ...baseQuery };
    if (type === "leave") {
      if (leaveTypeId !== "all") q.leave_type_id = Number(leaveTypeId);
      if (leaveStatus !== "all") q.status = leaveStatus;
    }
    if (type === "attendance") {
      if (attendanceStatus !== "all") q.status = attendanceStatus;
    }
    if (type === "payroll") {
      if (payrollStatus !== "all") q.status = payrollStatus;
      if (payrollRunId !== "all") q.run_id = Number(payrollRunId);
    }
    if (type === "recruitment") {
      if (recruitmentJobId !== "all") q.job_id = Number(recruitmentJobId);
      if (recruitmentStatus !== "all") q.status = recruitmentStatus;
    }
    return q;
  };

  const loadActive = (tab: ReportType = activeTab) => {
    dispatch(fetchReport({ type: tab, query: queryFor(tab) }));
    // also keep employees summary fresh for the top cards
    if (tab !== "employees") dispatch(fetchReport({ type: "employees", query: baseQuery }));
  };

  useEffect(() => {
    loadActive(activeTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, baseQuery, leaveTypeId, leaveStatus, attendanceStatus, payrollStatus, payrollRunId, recruitmentJobId, recruitmentStatus]);

  const onPresetChange = (value: DatePreset) => {
    setDatePreset(value);
    if (value !== "custom") {
      const r = getRange(value);
      setFrom(r.from);
      setTo(r.to);
    }
  };

  const resetFilters = () => {
    const r = getRange("this-month");
    setDatePreset("this-month");
    setFrom(r.from);
    setTo(r.to);
    setDepartmentId("all");
    setEmployeeId("all");
    setEmployeeSearch("");
    setEmployeeOptions([]);
    setLeaveTypeId("all");
    setLeaveStatus("all");
    setAttendanceStatus("all");
    setPayrollStatus("all");
    setPayrollRunId("all");
    setRecruitmentJobId("all");
    setRecruitmentStatus("all");
  };

  const openExport = (type: ReportType) => {
    setExportType(type);
    setExportFormat("xlsx");
    setShowExportDialog(true);
  };

  const confirmExport = async () => {
    setIsExporting(true);
    try {
      await apiClient.downloadReport(exportType, exportFormat, queryFor(exportType));
      toast({ title: "Export complete", description: `${exportType} report downloaded as ${exportFormat.toUpperCase()}.` });
      setShowExportDialog(false);
    } catch (err: unknown) {
      toast({ title: "Export failed", description: err instanceof Error ? err.message : "Failed to export report.", variant: "destructive" });
    } finally {
      setIsExporting(false);
    }
  };

  const att = (attendanceReport.data?.summary || {}) as any;
  const leave = (leaveReport.data?.summary || {}) as any;
  const payroll = (payrollReport.data?.summary || {}) as any;
  const recruit = (recruitmentReport.data?.summary || {}) as any;
  const emp = (employeesReport.data?.summary || {}) as any;

  const attendanceRate = num(att.attendanceRate ?? att.attendance_rate ?? att.rate);
  const totalAttendance = num(att.total ?? att.totalRecords ?? att.total_records);
  const leaveTotal = num(leave.total ?? leave.totalRequests ?? leave.total_requests);
  const leaveApproved = num(leave.approved ?? leave.approvedCount);
  const leavePending = num(leave.pending ?? leave.pendingCount);
  const leaveRejected = num(leave.rejected ?? leave.rejectedCount);
  const leaveApprovalRate = leaveTotal > 0 ? Math.round((leaveApproved / leaveTotal) * 1000) / 10 : null;

  const selectedEmployeeLabel = employeeId === "all"
    ? null
    : employeeOptions.find((e) => String(e.id) === employeeId)?.name || `Employee #${employeeId}`;
  const reportLoading = (type: ReportType) => {
    const map: any = { attendance: attendanceReport, leave: leaveReport, payroll: payrollReport, recruitment: recruitmentReport, employees: employeesReport };
    return !!map[type]?.loading;
  };
  const reportError = (type: ReportType) => {
    const map: any = { attendance: attendanceReport, leave: leaveReport, payroll: payrollReport, recruitment: recruitmentReport, employees: employeesReport };
    return map[type]?.error as string | null;
  };

  return (
    <div className="space-y-8" style={cssVariables}>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className={`text-3xl font-bold ${themeClasses.primaryText}`}>Reports & Analytics</h1>
          <p className="text-foreground/70 mt-2">Insights into your organization&apos;s HR metrics</p>
          <p className="text-xs text-muted-foreground mt-1">Period: {from} to {to}</p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <Button variant="outline" className={themeClasses.secondaryButton} onClick={() => openExport(activeTab)}>
            <Download className="w-4 h-4 mr-2" />Export {activeTab}
          </Button>
          <Button className={themeClasses.primaryButton} onClick={() => loadActive(activeTab)} disabled={reportLoading(activeTab)}>
            <RefreshCw className={`w-4 h-4 mr-2 ${reportLoading(activeTab) ? "animate-spin" : ""}`} />Refresh
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.5 }}>
          <Card className={`frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-[hsl(var(--theme-primary))]`}>
            <CardContent className="p-6"><div className="flex items-center justify-between"><div>
              <p className="text-2xl font-bold text-foreground">{attendanceRate ? `${attendanceRate}%` : "—"}</p>
              <p className="text-sm text-foreground/70">Attendance Rate</p>
              <p className="text-xs text-muted-foreground mt-1">{totalAttendance} records</p>
            </div><div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center"><Clock className="w-6 h-6 text-[hsl(var(--theme-primary))]" /></div></div></CardContent>
          </Card>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }}>
          <Card className={`frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-[hsl(var(--theme-primary))]`}>
            <CardContent className="p-6"><div className="flex items-center justify-between"><div>
              <p className="text-2xl font-bold text-foreground">{leaveApprovalRate !== null ? `${leaveApprovalRate}%` : "—"}</p>
              <p className="text-sm text-foreground/70">Leave Approval</p>
              <p className="text-xs text-muted-foreground mt-1">{leaveTotal} requests</p>
            </div><div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center"><Calendar className="w-6 h-6 text-[hsl(var(--theme-primary))]" /></div></div></CardContent>
          </Card>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}>
          <Card className={`frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-[hsl(var(--theme-primary))]`}>
            <CardContent className="p-6"><div className="flex items-center justify-between"><div>
              <p className="text-2xl font-bold text-foreground">{num(payroll.totalNet ?? payroll.net_salary ?? payroll.total_net).toLocaleString()}</p>
              <p className="text-sm text-foreground/70">Net Payroll</p>
              <p className="text-xs text-muted-foreground mt-1">selected period</p>
            </div><div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center"><DollarSign className="w-6 h-6 text-[hsl(var(--theme-primary))]" /></div></div></CardContent>
          </Card>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.5 }}>
          <Card className={`frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-[hsl(var(--theme-primary))]`}>
            <CardContent className="p-6"><div className="flex items-center justify-between"><div>
              <p className="text-2xl font-bold text-foreground">{num(recruit.totalApplications ?? recruit.total_applications ?? recruit.applications)}</p>
              <p className="text-sm text-foreground/70">Applications</p>
              <p className="text-xs text-muted-foreground mt-1">recruitment in period</p>
            </div><div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center"><Briefcase className="w-6 h-6 text-[hsl(var(--theme-primary))]" /></div></div></CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Filters */}
      <Card className="frosted-glass">
        <CardContent className="p-6 space-y-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Period</Label>
                <Select value={datePreset} onValueChange={(v) => onPresetChange(v as DatePreset)}>
                  <SelectTrigger><SelectValue placeholder="Select period" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="this-week">This Week</SelectItem>
                    <SelectItem value="this-month">This Month</SelectItem>
                    <SelectItem value="last-month">Last Month</SelectItem>
                    <SelectItem value="this-quarter">This Quarter</SelectItem>
                    <SelectItem value="this-year">This Year</SelectItem>
                    <SelectItem value="custom">Custom range</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>From</Label>
                <Input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setDatePreset("custom"); }} />
              </div>
              <div className="space-y-2">
                <Label>To</Label>
                <Input type="date" value={to} onChange={(e) => { setTo(e.target.value); setDatePreset("custom"); }} />
              </div>
              <div className="space-y-2">
                <Label>Department</Label>
                <Select value={departmentId} onValueChange={setDepartmentId}>
                  <SelectTrigger><SelectValue placeholder="All departments" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    {departments.map((dept: any) => (<SelectItem key={dept.id} value={String(dept.id)}>{dept.name}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2 items-end">
              <Button variant="outline" className={themeClasses.secondaryButton} onClick={() => setShowFilters((v) => !v)}>
                <Filter className="w-4 h-4 mr-2" />{showFilters ? "Hide Filters" : "Advanced Filters"}
              </Button>
              <Button variant="outline" onClick={resetFilters}><X className="w-4 h-4 mr-2" />Reset</Button>
              <Button className={themeClasses.primaryButton} onClick={() => loadActive(activeTab)} disabled={reportLoading(activeTab)}>
                <Search className="w-4 h-4 mr-2" />Apply
              </Button>
            </div>
          </div>

          {showFilters && (
            <div className="border-t pt-4 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Employee (search)</Label>
                <Input placeholder="Search employee name..." value={employeeSearch} onChange={(e) => setEmployeeSearch(e.target.value)} />
                {employeeSearchLoading && <p className="text-xs text-muted-foreground">Searching...</p>}
                {employeeOptions.length > 0 && (
                  <div className="max-h-40 overflow-auto border rounded-md bg-background">
                    {employeeOptions.map((empOpt) => (
                      <button key={empOpt.id} type="button" className={`w-full text-left px-3 py-2 text-sm hover:bg-muted ${employeeId === String(empOpt.id) ? "bg-muted" : ""}`} onClick={() => { setEmployeeId(String(empOpt.id)); setEmployeeSearch(empOpt.name); }}>
                        {empOpt.name}
                      </button>
                    ))}
                  </div>
                )}
                {employeeId !== "all" && (
                  <div className="flex items-center gap-2 text-xs">
                    <Badge variant="secondary">Selected: {selectedEmployeeLabel}</Badge>
                    <button type="button" className="underline text-muted-foreground" onClick={() => { setEmployeeId("all"); setEmployeeSearch(""); }}>Clear</button>
                  </div>
                )}
              </div>

              {/* Leave-specific */}
              <div className="space-y-2">
                <Label>Leave type (leave tab)</Label>
                <Select value={leaveTypeId} onValueChange={setLeaveTypeId}>
                  <SelectTrigger><SelectValue placeholder="All types" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All types</SelectItem>
                    {leaveTypes.map((lt: any) => (<SelectItem key={lt.id} value={String(lt.id)}>{lt.name}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Leave status (leave tab)</Label>
                <Select value={leaveStatus} onValueChange={setLeaveStatus}>
                  <SelectTrigger><SelectValue placeholder="Default (approved)" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Default (approved)</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Attendance-specific */}
              <div className="space-y-2">
                <Label>Attendance status (attendance tab)</Label>
                <Select value={attendanceStatus} onValueChange={setAttendanceStatus}>
                  <SelectTrigger><SelectValue placeholder="All statuses" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="present">Present</SelectItem>
                    <SelectItem value="absent">Absent</SelectItem>
                    <SelectItem value="late">Late</SelectItem>
                    <SelectItem value="on_leave">On leave</SelectItem>
                    <SelectItem value="half_day">Half day</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Payroll-specific */}
              <div className="space-y-2">
                <Label>Payroll status (payroll tab)</Label>
                <Select value={payrollStatus} onValueChange={setPayrollStatus}>
                  <SelectTrigger><SelectValue placeholder="All statuses" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processed">Processed</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Payroll run (payroll tab)</Label>
                <Select value={payrollRunId} onValueChange={setPayrollRunId}>
                  <SelectTrigger><SelectValue placeholder="All runs" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All runs</SelectItem>
                    {payrollRuns.map((r: any) => (<SelectItem key={r.id} value={String(r.id)}>{r.name || r.title || `Run #${r.id}`}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>

              {/* Recruitment-specific */}
              <div className="space-y-2">
                <Label>Job (recruitment tab)</Label>
                <Select value={recruitmentJobId} onValueChange={setRecruitmentJobId}>
                  <SelectTrigger><SelectValue placeholder="All jobs" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All jobs</SelectItem>
                    {jobs.map((j: any) => (<SelectItem key={j.id} value={String(j.id)}>{j.title || j.name || `Job #${j.id}`}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Recruitment status (recruitment tab)</Label>
                <Select value={recruitmentStatus} onValueChange={setRecruitmentStatus}>
                  <SelectTrigger><SelectValue placeholder="All statuses" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                    <SelectItem value="queued">Queued</SelectItem>
                    <SelectItem value="shortlisted">Shortlisted</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="confirmed_interview">Confirmed interview</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as ReportType)} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="leave">Leave</TabsTrigger>
          <TabsTrigger value="payroll">Payroll</TabsTrigger>
          <TabsTrigger value="recruitment">Recruitment</TabsTrigger>
        </TabsList>

        <TabsContent value="attendance" className="space-y-6">
          <div className="flex justify-end"><Button variant="outline" size="sm" onClick={() => openExport("attendance")}><Download className="w-4 h-4 mr-2" />Export attendance</Button></div>
          {reportError("attendance") && <p className="text-sm text-destructive">{reportError("attendance")}</p>}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="frosted-glass hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-4"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center"><Clock className="w-5 h-5 text-white" /></div><div><CardTitle className="text-lg">Attendance Summary</CardTitle><CardDescription>Selected period</CardDescription></div></div></CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between items-center"><span className="text-sm text-foreground/70">Present</span><span className="font-semibold">{num(att.present ?? att.presentCount)}</span></div>
                <div className="flex justify-between items-center"><span className="text-sm text-foreground/70">Late</span><span className="font-semibold">{num(att.late ?? att.lateCount)}</span></div>
                <div className="flex justify-between items-center"><span className="text-sm text-foreground/70">Absent</span><span className="font-semibold">{num(att.absent ?? att.absentCount)}</span></div>
                <div className="flex justify-between items-center"><span className="text-sm text-foreground/70">On leave</span><span className="font-semibold">{num(att.onLeave ?? att.on_leave)}</span></div>
              </CardContent>
            </Card>
            <Card className="frosted-glass hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-4"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center"><BarChart3 className="w-5 h-5 text-white" /></div><div><CardTitle className="text-lg">Overall Rate</CardTitle><CardDescription>Full filtered dataset</CardDescription></div></div></CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between items-center"><span className="text-sm text-foreground/70">Attendance Rate</span><span className="font-semibold">{attendanceRate ? `${attendanceRate}%` : "—"}</span></div>
                <div className="flex justify-between items-center"><span className="text-sm text-foreground/70">Total Records</span><span className="font-semibold">{totalAttendance}</span></div>
                <div className="flex justify-between items-center"><span className="text-sm text-foreground/70">Avg late minutes</span><span className="font-semibold">{num(att.averageLateMinutes ?? att.average_late_minutes ?? att.avg_late_minutes)}</span></div>
                <div className="flex justify-between items-center"><span className="text-sm text-foreground/70">Total late minutes</span><span className="font-semibold">{num(att.totalLateMinutes ?? att.total_late_minutes)}</span></div>
              </CardContent>
            </Card>
            <Card className="frosted-glass hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-4"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center"><Users className="w-5 h-5 text-white" /></div><div><CardTitle className="text-lg">By status</CardTitle><CardDescription>Record counts</CardDescription></div></div></CardHeader>
              <CardContent className="space-y-2">
                {["present","late","absent","on_leave","half_day"].map((k) => (
                  <div key={k} className="flex justify-between items-center"><span className="text-sm text-foreground/70 capitalize">{k.replace("_"," ")}</span><span className="font-semibold">{num((att as any)[k] ?? (att as any)[`${k}Count`] ?? (att as any)[`${k}_count`])}</span></div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="leave" className="space-y-6">
          <div className="flex justify-end"><Button variant="outline" size="sm" onClick={() => openExport("leave")}><Download className="w-4 h-4 mr-2" />Export leave</Button></div>
          {reportError("leave") && <p className="text-sm text-destructive">{reportError("leave")}</p>}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="frosted-glass hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-4"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center"><Calendar className="w-5 h-5 text-white" /></div><div><CardTitle className="text-lg">Leave Summary</CardTitle><CardDescription>Selected period</CardDescription></div></div></CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between items-center"><span className="text-sm text-foreground/70">Total Requests</span><span className="font-semibold">{leaveTotal}</span></div>
                <div className="flex justify-between items-center"><span className="text-sm text-foreground/70">Approved</span><span className="font-semibold text-[hsl(var(--theme-primary))]">{leaveApproved}</span></div>
                <div className="flex justify-between items-center"><span className="text-sm text-foreground/70">Pending</span><span className="font-semibold">{leavePending}</span></div>
                <div className="flex justify-between items-center"><span className="text-sm text-foreground/70">Rejected</span><span className="font-semibold">{leaveRejected}</span></div>
              </CardContent>
            </Card>
            <Card className="frosted-glass hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-4"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center"><UserCheck className="w-5 h-5 text-white" /></div><div><CardTitle className="text-lg">Approval Rate</CardTitle><CardDescription>Leave decisions</CardDescription></div></div></CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between items-center"><span className="text-sm text-foreground/70">Approval Rate</span><span className="font-semibold">{leaveApprovalRate !== null ? `${leaveApprovalRate}%` : "—"}</span></div>
                <div className="flex justify-between items-center"><span className="text-sm text-foreground/70">Total Processed</span><span className="font-semibold">{leaveApproved + leaveRejected}</span></div>
                <div className="flex justify-between items-center"><span className="text-sm text-foreground/70">Total days</span><span className="font-semibold">{num(leave.totalDays ?? leave.total_days)}</span></div>
              </CardContent>
            </Card>
            <Card className="frosted-glass hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-4"><div className="flex items-center gap-3"><div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center"><FileText className="w-5 h-5 text-white" /></div><div><CardTitle className="text-lg">Report scope</CardTitle><CardDescription>Filters applied</CardDescription></div></div></CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-foreground/70">Department</span><span className="font-medium">{departmentId === "all" ? "All" : (departments.find((d:any)=>String(d.id)===departmentId)?.name || departmentId)}</span></div>
                <div className="flex justify-between"><span className="text-foreground/70">Employee</span><span className="font-medium">{employeeId === "all" ? "All" : selectedEmployeeLabel}</span></div>
                <div className="flex justify-between"><span className="text-foreground/70">Leave type</span><span className="font-medium">{leaveTypeId === "all" ? "All" : (leaveTypes.find((t:any)=>String(t.id)===leaveTypeId)?.name || leaveTypeId)}</span></div>
                <div className="flex justify-between"><span className="text-foreground/70">Status</span><span className="font-medium">{leaveStatus === "all" ? "Default (approved)" : leaveStatus}</span></div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="payroll" className="space-y-6">
          <div className="flex justify-end"><Button variant="outline" size="sm" onClick={() => openExport("payroll")}><Download className="w-4 h-4 mr-2" />Export payroll</Button></div>
          {reportError("payroll") && <p className="text-sm text-destructive">{reportError("payroll")}</p>}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="frosted-glass"><CardHeader className="pb-2"><CardTitle className="text-base">Gross Salary</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{num(payroll.totalGross ?? payroll.gross_salary ?? payroll.total_gross).toLocaleString()}</p></CardContent></Card>
            <Card className="frosted-glass"><CardHeader className="pb-2"><CardTitle className="text-base">Deductions</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{num(payroll.totalDeductions ?? payroll.total_deductions ?? payroll.deductions).toLocaleString()}</p></CardContent></Card>
            <Card className="frosted-glass"><CardHeader className="pb-2"><CardTitle className="text-base">Tax</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{num(payroll.totalTax ?? payroll.tax_amount ?? payroll.total_tax).toLocaleString()}</p></CardContent></Card>
            <Card className="frosted-glass"><CardHeader className="pb-2"><CardTitle className="text-base">Net Salary</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{num(payroll.totalNet ?? payroll.net_salary ?? payroll.total_net).toLocaleString()}</p></CardContent></Card>
          </div>
          <Card className="frosted-glass">
            <CardHeader><CardTitle className="text-lg">Payroll status counts</CardTitle><CardDescription>Runs/payrolls in selected period</CardDescription></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-muted/20 rounded-lg"><p className="text-xl font-bold">{num(payroll.pendingCount ?? payroll.pending ?? payroll.pending_count)}</p><p className="text-sm text-muted-foreground">Pending</p></div>
              <div className="p-4 bg-muted/20 rounded-lg"><p className="text-xl font-bold">{num(payroll.processedCount ?? payroll.processed ?? payroll.processed_count)}</p><p className="text-sm text-muted-foreground">Processed</p></div>
              <div className="p-4 bg-muted/20 rounded-lg"><p className="text-xl font-bold">{num(payroll.paidCount ?? payroll.paid ?? payroll.paid_count)}</p><p className="text-sm text-muted-foreground">Paid</p></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recruitment" className="space-y-6">
          <div className="flex justify-end"><Button variant="outline" size="sm" onClick={() => openExport("recruitment")}><Download className="w-4 h-4 mr-2" />Export recruitment</Button></div>
          {reportError("recruitment") && <p className="text-sm text-destructive">{reportError("recruitment")}</p>}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="frosted-glass"><CardHeader className="pb-2"><CardTitle className="text-base">Jobs</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{num(recruit.totalJobs ?? recruit.total_jobs ?? recruit.jobs)}</p><p className="text-xs text-muted-foreground">Open: {num(recruit.openJobs ?? recruit.open_jobs)} / Closed: {num(recruit.closedJobs ?? recruit.closed_jobs)}</p></CardContent></Card>
            <Card className="frosted-glass"><CardHeader className="pb-2"><CardTitle className="text-base">Applications</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{num(recruit.totalApplications ?? recruit.total_applications ?? recruit.applications)}</p></CardContent></Card>
            <Card className="frosted-glass"><CardHeader className="pb-2"><CardTitle className="text-base">Shortlisted</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{num(recruit.shortlisted ?? recruit.shortlistedCount ?? recruit.shortlisted_count)}</p></CardContent></Card>
            <Card className="frosted-glass"><CardHeader className="pb-2"><CardTitle className="text-base">Interviews scheduled</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{num(recruit.interviewsScheduled ?? recruit.interviews_scheduled ?? recruit.interviews)}</p></CardContent></Card>
          </div>
          <Card className="frosted-glass">
            <CardHeader><CardTitle className="text-lg">Pipeline</CardTitle><CardDescription>Application outcomes in range</CardDescription></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-muted/20 rounded-lg"><p className="text-xl font-bold">{num(recruit.queued ?? recruit.queuedCount ?? recruit.queued_count)}</p><p className="text-sm text-muted-foreground">Queued</p></div>
              <div className="p-4 bg-muted/20 rounded-lg"><p className="text-xl font-bold">{num(recruit.rejected ?? recruit.rejectedCount ?? recruit.rejected_count)}</p><p className="text-sm text-muted-foreground">Rejected</p></div>
              <div className="p-4 bg-muted/20 rounded-lg"><p className="text-xl font-bold">{num(recruit.hired ?? recruit.hiredCount ?? recruit.hired_count ?? recruit.confirmed_interview)}</p><p className="text-sm text-muted-foreground">Hired/Confirmed</p></div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={showExportDialog} onOpenChange={(open) => { if (!isExporting) setShowExportDialog(open); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Download className="w-5 h-5 text-primary" />Export Report</DialogTitle>
            <DialogDescription>Download the real report using the current filters.</DialogDescription>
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
              <p><strong>Employee:</strong> {employeeId === "all" ? "All" : selectedEmployeeLabel}</p>
            </div>
            <Alert><AlertDescription>Export uses the same filters and date range as the screen.</AlertDescription></Alert>
            {isExporting && <div className="flex items-center gap-2 text-sm text-muted-foreground"><RefreshCw className="h-4 w-4 animate-spin" />Generating report...</div>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowExportDialog(false)} disabled={isExporting}>Cancel</Button>
            <Button onClick={confirmExport} disabled={isExporting}><Download className="w-4 h-4 mr-2" />{isExporting ? "Exporting..." : "Export"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
