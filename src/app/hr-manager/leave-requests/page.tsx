"use client";

import Link from "next/link";
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  CheckCircle,
  XCircle,
  Search,
  Download,
  Eye,
  Edit,
  MoreHorizontal,
  CalendarDays,
  Clock3,
  CheckCircle2,
  X,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useTheme } from '@/hooks/useTheme';
import { useHrLeaves, leaveRowDays } from '@/hooks/useHrLeaves';
import { halfDayEndDate, parseHalfDaySession, type LeaveHalfDaySession } from '@/lib/leaveHalfDay';
import { LeaveDurationSelect } from '@/components/leave/LeaveDurationSelect';
import type { HrLeaveRequestRow } from '@/types/leave.types';
import { useToast } from '@/components/ui/use-toast';
import { apiClient } from '@/lib/api';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchLeaveTypes, fetchLeaveBalances, updateLeaveBalance as updateLeaveBalanceThunk, fetchLeaveReport, clearOrgLeaveBalances, submitLeaveRequest } from '@/store/slices/leaveSlice';
import { fetchDepartments } from '@/store/slices/organizationSlice';
import { fetchEmployees } from '@/store/slices/employeesSlice';
import { fetchHRManagers } from '@/store/slices/hrManagersSlice';
import { isEmployeeUserRole } from '@/lib/attendanceScope';
import { MyLeaveSelfService } from '@/components/leave/MyLeaveSelfService';
import { EmployeeLeaveOverridesCard } from '@/components/leave/EmployeeLeaveOverridesCard';
import { downloadLeaveRequestRowCsv } from '@/lib/leaveCsvExport';
import { managerNotRequired, showDepartmentHead } from '@/lib/leaveStages';
import { stageLabel } from '@/lib/approvals';
import { mergeLeaveTypesWithBalanceRecords } from '@/lib/leaveBalanceApi';
import KPICard from '@/components/KPICard';
import { cn } from '@/lib/utils';

function leaveBalanceRemainingDays(bal: {
  total_allocated?: number | null;
  carried_forward?: number | null;
  used?: number | null;
}): number {
  const alloc = (Number(bal.total_allocated) || 0) + (Number(bal.carried_forward) || 0);
  const used = Number(bal.used) || 0;
  return Math.max(0, alloc - used);
}

export default function HRManagerLeaveRequests() {
  const { themeClasses, cssVariables, role } = useTheme();
  const isAdminConsole = role === "admin";
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const leaveTypes = useAppSelector((state) => state.leave.leaveTypes) ?? [];
  const leaveTypesLoading = useAppSelector((state) => state.leave.isLoading);
  const apiDepartments = useAppSelector((state) => state.organization.departments) ?? [];
  const departmentsLoading = useAppSelector((state) => state.organization.isLoading);
  const leaveBalances = useAppSelector((state) => state.leave.leaveBalances) ?? [];
  const leaveBalancesLoading = useAppSelector((state) => state.leave.leaveBalancesLoading);
  const leaveReport = useAppSelector((state) => state.leave.leaveReport);
  const leaveReportLoading = useAppSelector((state) => state.leave.leaveReportLoading);
  const rosterEmployees = useAppSelector((state) => state.employees.employees) ?? [];
  const hrManagers = useAppSelector((state) => state.hrManagers.hrManagers) ?? [];

  // Adjust Balance modal state
  const [showAdjustBalanceModal, setShowAdjustBalanceModal] = useState(false);
  const [adjustBalanceForm, setAdjustBalanceForm] = useState({
    employee_id: '',
    leave_type_id: '',
    year: new Date().getFullYear(),
    total_allocated: '' as number | '',
    carried_forward: '' as number | '',
  });
  const [adjustBalanceSaving, setAdjustBalanceSaving] = useState(false);

  // Report filter state
  const [reportYear, setReportYear] = useState(new Date().getFullYear());
  const [reportMonth, setReportMonth] = useState<number | undefined>(undefined);
  const [reportDeptId, setReportDeptId] = useState<string>('');
  const [reportEmployeeId, setReportEmployeeId] = useState<string>('');
  const [reportLeaveTypeId, setReportLeaveTypeId] = useState<string>('');
  const [reportFrom, setReportFrom] = useState<string>('');
  const [reportTo, setReportTo] = useState<string>('');

  const [balanceEmployeeId, setBalanceEmployeeId] = useState<string>('');
  const [balanceYear, setBalanceYear] = useState(new Date().getFullYear());
  const balanceEmployeeIdRef = useRef(balanceEmployeeId);
  const balanceYearRef = useRef(balanceYear);
  useEffect(() => {
    balanceEmployeeIdRef.current = balanceEmployeeId;
    balanceYearRef.current = balanceYear;
  }, [balanceEmployeeId, balanceYear]);

  const [approvalComment, setApprovalComment] = useState('');

  const [delegatedApply, setDelegatedApply] = useState({
    employee_id: '',
    leave_type_id: '',
    start_date: '',
    end_date: '',
    reason: '',
    half_day_session: '' as LeaveHalfDaySession | '',
  });
  const [delegatedSubmitting, setDelegatedSubmitting] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedType, setSelectedType] = useState("All");
  const [page, setPage] = useState(1);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<HrLeaveRequestRow | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [detailRequest, setDetailRequest] = useState<HrLeaveRequestRow | null>(null);
  const [editLeaveState, setEditLeaveState] = useState<{
    request: HrLeaveRequestRow;
    start_date: string;
    end_date: string;
    leave_type_id: string;
    reason: string;
  } | null>(null);
  const [editLeaveSaving, setEditLeaveSaving] = useState(false);

  React.useEffect(() => {
    dispatch(fetchLeaveTypes());
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
    dispatch(fetchEmployees({ page: 1, pageSize: 500, filters: {} }));
    if (role === "admin") {
      dispatch(fetchHRManagers({ page: 1, pageSize: 200, filters: {} }));
    }
  }, [dispatch, role]);

  React.useEffect(() => {
    dispatch(fetchLeaveReport({ year: new Date().getFullYear() }));
  }, [dispatch]);

  React.useEffect(() => {
    const id = balanceEmployeeId ? Number(balanceEmployeeId) : NaN;
    if (Number.isNaN(id) || id <= 0) {
      dispatch(clearOrgLeaveBalances());
      return;
    }
    void dispatch(fetchLeaveBalances({ employee_id: id, year: balanceYear }));
  }, [dispatch, balanceEmployeeId, balanceYear]);

  const leaveQuery = useMemo(() => {
    const q: {
      department_id?: number;
      leave_type_id?: number;
      status?: "pending" | "approved" | "rejected";
      page: number;
      limit: number;
    } = { page, limit: 100 };

    if (selectedDepartment && selectedDepartment !== "All") {
      const id = Number(selectedDepartment);
      if (!Number.isNaN(id)) q.department_id = id;
    }
    if (selectedStatus && selectedStatus !== "All") {
      const map: Record<string, "pending" | "approved" | "rejected"> = {
        Pending: "pending",
        Approved: "approved",
        Rejected: "rejected",
      };
      const s = map[selectedStatus];
      if (s) q.status = s;
    }
    if (selectedType && selectedType !== "All") {
      const lt = leaveTypes.find((t) => t.name === selectedType);
      if (lt) q.leave_type_id = lt.id;
    }
    return q;
  }, [
    page,
    selectedDepartment,
    selectedStatus,
    selectedType,
    leaveTypes,
  ]);

  const { rows: leaveRequests, pagination, isLoading, error, refetch } =
    useHrLeaves(leaveQuery);

  const balanceFilterOptions = useMemo(() => {
    if (role === "admin") {
      const m = new Map<number, { id: number; name: string; email: string; role?: string }>();
      for (const e of rosterEmployees) {
        m.set(e.id, { id: e.id, name: e.name, email: e.email, role: e.role });
      }
      for (const h of hrManagers) {
        if (!m.has(h.id)) {
          m.set(h.id, { id: h.id, name: h.name, email: h.email, role: "hr_manager" });
        }
      }
      return [...m.values()].sort((a, b) => a.name.localeCompare(b.name));
    }
    return [...rosterEmployees]
      .filter((e) => isEmployeeUserRole(e.role))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [role, rosterEmployees, hrManagers]);

  const selectedBalanceEmployeeName = useMemo(() => {
    if (!balanceEmployeeId) return "";
    const id = Number(balanceEmployeeId);
    const found = balanceFilterOptions.find((o) => o.id === id);
    return found?.name ?? "";
  }, [balanceEmployeeId, balanceFilterOptions]);

  const hrBalanceDisplayRows = useMemo(() => {
    if (!balanceEmployeeId) return [];
    return mergeLeaveTypesWithBalanceRecords(
      leaveTypes,
      leaveBalances,
      balanceYear,
    );
  }, [balanceEmployeeId, leaveTypes, leaveBalances, balanceYear]);

  const leaveReportRows = useMemo(() => {
    if (!leaveReport || typeof leaveReport !== "object") return [];
    const raw = leaveReport as Record<string, unknown>;
    const leaves = raw.leaves;
    return Array.isArray(leaves) ? leaves : [];
  }, [leaveReport]);

  const statuses = ["All", "Pending", "Approved", "Rejected"];
  const leaveTypeOptions = ["All", ...leaveTypes.map((lt) => lt.name)];

  useEffect(() => {
    setPage(1);
  }, [selectedDepartment, selectedStatus, selectedType]);

  const filteredRequests = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return leaveRequests;
    return leaveRequests.filter((request) => {
      const matchesSearch =
        request.name.toLowerCase().includes(q) ||
        request.contact.toLowerCase().includes(q) ||
        request.employeeId.toLowerCase().includes(q) ||
        request.leaveType.toLowerCase().includes(q);
      return matchesSearch;
    });
  }, [leaveRequests, searchTerm]);

  const totalRequests = pagination?.total ?? leaveRequests.length;
  const pendingRequests = leaveRequests.filter(
    (r) => r.statusRaw === "pending"
  ).length;
  const approvedRequests = leaveRequests.filter(
    (r) => r.statusRaw === "approved"
  ).length;
  const rejectedRequests = leaveRequests.filter(
    (r) => r.statusRaw === "rejected"
  ).length;
  const showPageScopedStats = Boolean(
    pagination && (pagination.hasNext || pagination.hasPrev)
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Pending":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-yellow-800 shadow-none hover:bg-transparent"><Clock3 className="w-3 h-3 mr-1" />Pending</Badge>;
      case "Approved":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-green-800 shadow-none hover:bg-transparent"><CheckCircle2 className="w-3 h-3 mr-1" />Approved</Badge>;
      case "Rejected":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-red-800 shadow-none hover:bg-transparent"><X className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const handleApprove = (request: HrLeaveRequestRow) => {
    setSelectedRequest(request);
    setShowApprovalModal(true);
  };

  const handleReject = (request: HrLeaveRequestRow) => {
    setSelectedRequest(request);
    setShowRejectionModal(true);
  };

  const handleAdjustBalance = async () => {
    if (!adjustBalanceForm.employee_id || !adjustBalanceForm.leave_type_id) {
      toast({ title: 'Error', description: 'Employee and leave type are required.', variant: 'destructive' });
      return;
    }
    const totalAllocated =
      adjustBalanceForm.total_allocated === '' || adjustBalanceForm.total_allocated === undefined
        ? undefined
        : Number(adjustBalanceForm.total_allocated);
    const carried =
      adjustBalanceForm.carried_forward === '' || adjustBalanceForm.carried_forward === undefined
        ? undefined
        : Number(adjustBalanceForm.carried_forward);
    if (totalAllocated === undefined && carried === undefined) {
      toast({
        title: 'Error',
        description: 'Provide at least total allocated days and/or carried forward.',
        variant: 'destructive',
      });
      return;
    }
    setAdjustBalanceSaving(true);
    try {
      const result = await dispatch(
        updateLeaveBalanceThunk({
          employee_id: Number(adjustBalanceForm.employee_id),
          leave_type_id: Number(adjustBalanceForm.leave_type_id),
          year: adjustBalanceForm.year,
          ...(totalAllocated !== undefined ? { total_allocated: totalAllocated } : {}),
          ...(carried !== undefined ? { carried_forward: carried } : {}),
        }),
      );
      if (updateLeaveBalanceThunk.rejected.match(result)) {
        throw new Error(result.payload as string);
      }
      toast({ title: 'Balance Updated', description: 'Employee leave balance has been adjusted.' });
      setShowAdjustBalanceModal(false);
      if (balanceEmployeeId) {
        void dispatch(
          fetchLeaveBalances({
            employee_id: Number(balanceEmployeeId),
            year: balanceYear,
          }),
        );
      }
    } catch (error) {
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to update balance', variant: 'destructive' });
    } finally {
      setAdjustBalanceSaving(false);
    }
  };

  const handleFetchReport = () => {
    if ((reportFrom && !reportTo) || (!reportFrom && reportTo)) {
      toast({
        title: 'Date range',
        description: 'Provide both From and To, or clear both to use year/month.',
        variant: 'destructive',
      });
      return;
    }
    const q: {
      year?: number;
      month?: number;
      department_id?: number;
      employee_id?: number;
      leave_type_id?: number;
      from?: string;
      to?: string;
    } = {
      year: reportYear,
      month: reportMonth,
      department_id: reportDeptId ? Number(reportDeptId) : undefined,
      employee_id: reportEmployeeId ? Number(reportEmployeeId) : undefined,
      leave_type_id: reportLeaveTypeId ? Number(reportLeaveTypeId) : undefined,
    };
    if (reportFrom && reportTo) {
      q.from = reportFrom;
      q.to = reportTo;
    }
    void dispatch(fetchLeaveReport(q));
  };

  const submitApprove = async () => {
    if (!selectedRequest) return;
    try {
      setActionLoading(true);
      await apiClient.approveLeave(selectedRequest.id, {
        status: "approved",
        comments: approvalComment.trim() || undefined,
      });
      toast({ title: "Leave updated", description: "The request was approved." });
      setShowApprovalModal(false);
      setSelectedRequest(null);
      setApprovalComment("");
      await refetch();
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Approval failed",
        description: e instanceof Error ? e.message : "Could not approve leave.",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const submitReject = async () => {
    if (!selectedRequest) return;
    try {
      setActionLoading(true);
      await apiClient.approveLeave(selectedRequest.id, {
        status: "rejected",
        comments: rejectionReason.trim() || undefined,
      });
      toast({ title: "Leave updated", description: "The request was rejected." });
      setShowRejectionModal(false);
      setRejectionReason("");
      setSelectedRequest(null);
      await refetch();
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Rejection failed",
        description: e instanceof Error ? e.message : "Could not reject leave.",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelLeaveForUser = async (request: HrLeaveRequestRow) => {
    if (request.statusRaw !== "pending") return;
    try {
      setActionLoading(true);
      await apiClient.cancelLeave(request.id);
      toast({ title: "Cancelled", description: "Leave application was cancelled." });
      await refetch();
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Cancel failed",
        description: e instanceof Error ? e.message : "Could not cancel leave.",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const submitEditLeave = async () => {
    if (!editLeaveState) return;
    const ltid = Number(editLeaveState.leave_type_id);
    if (!editLeaveState.start_date || !editLeaveState.end_date || Number.isNaN(ltid) || ltid <= 0) {
      toast({
        title: "Validation",
        description: "Start date, end date, and leave type are required.",
        variant: "destructive",
      });
      return;
    }
    try {
      setEditLeaveSaving(true);
      await apiClient.updatePendingLeave(editLeaveState.request.id, {
        start_date: editLeaveState.start_date,
        end_date: editLeaveState.end_date,
        leave_type_id: ltid,
        reason: editLeaveState.reason.trim() || undefined,
      });
      toast({ title: "Updated", description: "Pending leave was updated." });
      setEditLeaveState(null);
      await refetch();
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Update failed",
        description: e instanceof Error ? e.message : "Could not update leave.",
      });
    } finally {
      setEditLeaveSaving(false);
    }
  };

  const handleDelegatedApplySubmit = async () => {
    if (!delegatedApply.employee_id || !delegatedApply.leave_type_id || !delegatedApply.start_date || !delegatedApply.end_date) {
      toast({ title: 'Missing fields', description: 'Employee, leave type, start and end dates are required.', variant: 'destructive' });
      return;
    }
    setDelegatedSubmitting(true);
    try {
      const result = await dispatch(
        submitLeaveRequest({
          leave_type_id: Number(delegatedApply.leave_type_id),
          start_date: delegatedApply.start_date,
          end_date: delegatedApply.end_date,
          reason: delegatedApply.reason.trim() || undefined,
          employee_id: Number(delegatedApply.employee_id),
          ...(delegatedApply.half_day_session ? { half_day_session: delegatedApply.half_day_session } : {}),
        }),
      );
      if (submitLeaveRequest.rejected.match(result)) {
        throw new Error(result.payload as string);
      }
      toast({ title: 'Leave submitted', description: 'Leave was submitted for the selected employee.' });
      setDelegatedApply({ employee_id: '', leave_type_id: '', start_date: '', end_date: '', reason: '', half_day_session: '' });
      await refetch();
    } catch (e) {
      toast({
        variant: 'destructive',
        title: 'Apply failed',
        description: e instanceof Error ? e.message : 'Could not apply leave.',
      });
    } finally {
      setDelegatedSubmitting(false);
    }
  };

  return (
    <div className="space-y-8" style={cssVariables}>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-3xl border border-white/20 bg-white/60 p-6 shadow-xl backdrop-blur-sm sm:p-8">
        <div className="min-w-0">
          <h1 className={cn('text-2xl font-bold sm:text-3xl', themeClasses.primaryText)}>
            {role === "admin" ? "Leave management (Admin)" : "Leave request management (HR)"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-foreground/70 sm:text-base">
            {role === "admin"
              ? "Review organization-wide leave requests, adjust balances, and run reports."
              : "Review employee leave requests, balances, and reports for your organization."}
          </p>
        </div>
        <div className="flex shrink-0 gap-3">
          <Button variant="outline" className={cn(themeClasses.secondaryButton, 'rounded-xl border-white/40 bg-white/50 shadow-sm backdrop-blur-sm')} disabled title="Coming soon">
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Statistics — same KPI pattern as HR dashboard */}
      <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-4">
        <KPICard
          title="Total Requests"
          value={totalRequests}
          description="All matching records"
          trend="Organization leave"
          interactiveImage="requests"
          animationDelay={0}
        />
        <KPICard
          title="Pending"
          value={pendingRequests}
          description="Awaiting decision"
          trend="Current page"
          interactiveImage="late"
          animationDelay={200}
        />
        <KPICard
          title="Approved"
          value={approvedRequests}
          description="Signed off"
          trend="Current page"
          interactiveImage="present"
          animationDelay={400}
        />
        <KPICard
          title="Rejected"
          value={rejectedRequests}
          description="Declined"
          trend="Current page"
          interactiveImage="escalations"
          animationDelay={600}
        />
      </div>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      {showPageScopedStats ? (
        <p className="text-xs text-muted-foreground">
          Pending, approved, and rejected counts reflect the current page of
          results. Total counts all matching records.
        </p>
      ) : null}

      {/* Main Content Tabs */}
      <Tabs defaultValue={isAdminConsole ? "team-requests" : "my-leave"} className="space-y-6">
        <TabsList
          className={cn(
            "frosted-glass h-auto w-full gap-1.5 rounded-2xl border border-white/20 p-1.5 shadow-lg",
            isAdminConsole ? "grid grid-cols-3" : "grid grid-cols-2 sm:grid-cols-4",
          )}
        >
          {!isAdminConsole ? (
            <TabsTrigger
              value="my-leave"
              className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-white/90 data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4"
            >
              My leave
            </TabsTrigger>
          ) : null}
          <TabsTrigger
            value="team-requests"
            className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-white/90 data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4"
          >
            Team requests
          </TabsTrigger>
          <TabsTrigger
            value="calendar"
            className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-white/90 data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4"
          >
            Calendar
          </TabsTrigger>
          <TabsTrigger
            value="reports"
            className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-white/90 data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4"
          >
            Reports
          </TabsTrigger>
        </TabsList>
        {isAdminConsole ? (
          <p className="text-sm text-muted-foreground">
            Leave types and policies are managed in{" "}
            <Link
              href="/admin/organization?tab=leave-policies"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Organization → Leave Policies
            </Link>
            .
          </p>
        ) : null}

        {!isAdminConsole ? (
          <TabsContent value="my-leave" className="space-y-6">
            <MyLeaveSelfService
              compact
              subtitle="Apply and track your own leave here. Use Team requests to approve or manage employee leave. Use Apply on behalf only for employee accounts."
            />
          </TabsContent>
        ) : null}

        {/* Team leave requests */}
        <TabsContent value="team-requests" className="space-y-6">
          {/* Filters */}
          <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
            <CardContent className="p-6">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-foreground/50" />
                    <Input
                      placeholder="Search employees or requests..."
                      className="border-white/30 bg-white/60 pl-10 shadow-inner backdrop-blur-sm placeholder:text-foreground/50 focus-visible:ring-[hsl(var(--primary))]/25"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <select
                    className="min-w-[150px] rounded-xl border border-white/30 bg-white/50 px-3 py-2 text-sm shadow-sm backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/25 disabled:opacity-60"
                    value={selectedDepartment}
                    onChange={(e) => setSelectedDepartment(e.target.value)}
                    disabled={departmentsLoading}
                  >
                    <option value="All">All departments</option>
                    {apiDepartments.map((dept) => (
                      <option key={dept.id} value={String(dept.id)}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                  <select
                    className="min-w-[120px] rounded-xl border border-white/30 bg-white/50 px-3 py-2 text-sm shadow-sm backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/25"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                  <select
                    className="min-w-[150px] rounded-xl border border-white/30 bg-white/50 px-3 py-2 text-sm shadow-sm backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]/25 disabled:opacity-60"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    disabled={leaveTypesLoading}
                  >
                    {leaveTypeOptions.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <p className="text-sm text-muted-foreground">
                  {isLoading ? (
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading…
                    </span>
                  ) : (
                    <>
                      Showing {filteredRequests.length} row
                      {filteredRequests.length === 1 ? "" : "s"} (search) ·{" "}
                      {totalRequests} total matching
                      {pagination
                        ? ` · page ${pagination.page} of ${pagination.pages || 1}`
                        : ""}
                    </>
                  )}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="frosted-glass overflow-hidden rounded-2xl border border-dashed border-white/30 bg-white/30 shadow-xl backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-lg">Apply leave on behalf</CardTitle>
              <CardDescription>
                Submit a leave request for someone else when they cannot do it themselves. HR can only select employees; admins can select anyone shown in the list.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label>Employee</Label>
                <Select
                  value={delegatedApply.employee_id || 'none'}
                  onValueChange={(v) => setDelegatedApply((p) => ({ ...p, employee_id: v === 'none' ? '' : v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select employee" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Select…</SelectItem>
                    {balanceFilterOptions.map((emp) => (
                      <SelectItem key={emp.id} value={String(emp.id)}>
                        {emp.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Leave type</Label>
                <Select
                  value={delegatedApply.leave_type_id || 'none'}
                  onValueChange={(v) => setDelegatedApply((p) => ({ ...p, leave_type_id: v === 'none' ? '' : v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Select…</SelectItem>
                    {leaveTypes.map((lt) => (
                      <SelectItem key={lt.id} value={String(lt.id)}>{lt.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <LeaveDurationSelect
                id="delegatedLeaveDuration"
                value={delegatedApply.half_day_session}
                onChange={(half_day_session) =>
                  setDelegatedApply((p) => ({
                    ...p,
                    half_day_session,
                    end_date: halfDayEndDate(half_day_session, p.start_date, p.end_date),
                  }))
                }
              />
              <div className="space-y-2">
                <Label>Start date</Label>
                <Input
                  type="date"
                  value={delegatedApply.start_date}
                  onChange={(e) =>
                    setDelegatedApply((p) => ({
                      ...p,
                      start_date: e.target.value,
                      end_date: halfDayEndDate(p.half_day_session, e.target.value, p.end_date),
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>End date</Label>
                <Input
                  type="date"
                  disabled={Boolean(delegatedApply.half_day_session)}
                  aria-describedby={delegatedApply.half_day_session ? 'delegatedLeaveDuration-hint' : undefined}
                  value={delegatedApply.end_date}
                  onChange={(e) => setDelegatedApply((p) => ({ ...p, end_date: e.target.value }))}
                />
              </div>
              <div className="space-y-2 md:col-span-2 lg:col-span-3">
                <Label>Reason</Label>
                <Input
                  placeholder="Optional"
                  value={delegatedApply.reason}
                  onChange={(e) => setDelegatedApply((p) => ({ ...p, reason: e.target.value }))}
                />
              </div>
              <div className="md:col-span-2 lg:col-span-3 flex justify-end">
                <Button type="button" className={themeClasses.primaryButton} disabled={delegatedSubmitting} onClick={() => void handleDelegatedApplySubmit()}>
                  {delegatedSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Submit application
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Leave Requests Table */}
          <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border/60 bg-[hsl(var(--primary))]/5 hover:bg-muted/40">
                    <TableHead className={`${themeClasses.primaryText} font-semibold rounded-tl-lg`}>Employee</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Leave Type</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Dates</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Duration</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Status</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Manager</TableHead>
                    <TableHead className={`text-right ${themeClasses.primaryText} font-semibold rounded-tr-lg`}>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading && leaveRequests.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                      </TableCell>
                    </TableRow>
                  ) : null}
                  {!isLoading && filteredRequests.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="h-24 text-center text-muted-foreground"
                      >
                        No leave requests found.
                      </TableCell>
                    </TableRow>
                  ) : null}
                  {filteredRequests.map((request) => (
                    <TableRow
                      key={request.id}
                      className="border-b border-border/40 transition-colors hover:bg-white/40"
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={request.avatar} />
                            <AvatarFallback className="text-xs">
                              {request.name.split(' ').map((n: string) => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{request.name}</div>
                            <div className="text-sm text-foreground/70">{request.department}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{request.leaveType}</div>
                          <div className="text-sm text-foreground/70">{request.reason}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-mono text-sm">{request.startDate}</div>
                          <div className="font-mono text-sm text-foreground/70">to {request.endDate}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <CalendarDays className="w-4 h-4 text-foreground/50" />
                          <span className="font-medium">{request.durationLabel}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          {getStatusBadge(request.status)}
                          {/* Show approval chain for pending requests */}
                          {request.statusRaw === "pending" && (
                            <div className="flex gap-1 flex-wrap mt-0.5">
                              <Badge
                                variant="outline"
                                className={`text-[10px] px-1.5 py-0 ${
                                  request.approvedByManager
                                    ? "border-green-300 text-green-700 bg-green-50"
                                    : "border-gray-300 text-gray-400"
                                }`}
                              >
                                <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" />
                                {managerNotRequired(request)
                                  ? "Mgr not required"
                                  : `Mgr ${request.approvedByManager ? "✓" : "…"}`}
                              </Badge>
                              {showDepartmentHead(request) && (
                                <Badge
                                  variant="outline"
                                  className={`text-[10px] px-1.5 py-0 ${
                                    request.approvedByDepartmentHead
                                      ? "border-green-300 text-green-700 bg-green-50"
                                      : "border-gray-300 text-gray-400"
                                  }`}
                                >
                                  <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" />
                                  Dept head {request.approvedByDepartmentHead ? "✓" : "…"}
                                </Badge>
                              )}
                              <Badge
                                variant="outline"
                                className={`text-[10px] px-1.5 py-0 ${
                                  request.approvedByHr
                                    ? "border-green-300 text-green-700 bg-green-50"
                                    : "border-gray-300 text-gray-400"
                                }`}
                              >
                                <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" />
                                HR {request.approvedByHr ? "✓" : "…"}
                              </Badge>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{request.manager}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center gap-2 justify-end">
                          {request.statusRaw === "pending" && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => handleApprove(request)}
                                aria-label="Approve leave"
                                className="bg-primary hover:bg-primary/90 text-primary-foreground"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleReject(request)}
                              >
                                <XCircle className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                title="Cancel this pending leave request"
                                disabled={actionLoading}
                                onClick={() => void handleCancelLeaveForUser(request)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setDetailRequest(request)}>
                                <Eye className="w-4 h-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                disabled={request.statusRaw !== "pending"}
                                onClick={() =>
                                  setEditLeaveState({
                                    request,
                                    start_date: request.startDate,
                                    end_date: request.endDate,
                                    leave_type_id: String(request.leaveTypeId),
                                    reason: request.reason === "—" ? "" : request.reason,
                                  })
                                }
                              >
                                <Edit className="w-4 h-4 mr-2" />
                                Edit Request
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => downloadLeaveRequestRowCsv(request)}>
                                <Download className="w-4 h-4 mr-2" />
                                Export Data
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {pagination && pagination.pages > 1 ? (
                <div className="flex items-center justify-end gap-2 border-t border-white/20 bg-white/30 p-4 backdrop-blur-sm">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!pagination.hasPrev || isLoading}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground px-2">
                    Page {pagination.page} / {pagination.pages}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!pagination.hasNext || isLoading}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Calendar Tab */}
        <TabsContent value="calendar" className="space-y-6">
          <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
            <CardHeader>
              <CardTitle>Leave Calendar</CardTitle>
              <CardDescription>
                Leave requests for the current period — calendar view coming soon
              </CardDescription>
            </CardHeader>
            <CardContent>
              {leaveRequests.length === 0 ? (
                <div className="text-center py-12 text-foreground/50">
                  <Calendar className="w-12 h-12 mx-auto mb-4" />
                  <p className="font-medium">No leave requests found</p>
                  <p className="text-sm">Adjust filters on the Leave Requests tab to load data</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {leaveRequests.map((req) => (
                    <div
                      key={req.id}
                      className="flex items-center justify-between p-3 bg-muted/20 rounded-lg border"
                    >
                      <div>
                        <p className="font-medium text-sm">{req.name}</p>
                        <p className="text-xs text-muted-foreground">{req.leaveType} · {req.department}</p>
                      </div>
                      <div className="text-right text-xs text-muted-foreground">
                        <p>{req.startDate} — {req.endDate}</p>
                        <p>{req.durationLabel} · {req.status}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-6">
          {/* Leave Report Section */}
          <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Leave Report</CardTitle>
                  <CardDescription>Filter and view leave data by year, month, or department</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-3 items-end">
                <div className="space-y-1">
                  <Label>Year</Label>
                  <Input
                    type="number"
                    className="w-28"
                    value={reportYear}
                    onChange={(e) => setReportYear(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Month (optional)</Label>
                  <Select
                    value={reportMonth ? String(reportMonth) : 'all'}
                    onValueChange={(v) => setReportMonth(v === 'all' ? undefined : Number(v))}
                  >
                    <SelectTrigger className="w-36">
                      <SelectValue placeholder="All months" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Months</SelectItem>
                      {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => (
                        <SelectItem key={i+1} value={String(i+1)}>{m}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Department (optional)</Label>
                  <Select
                    value={reportDeptId || 'all'}
                    onValueChange={(v) => setReportDeptId(v === 'all' ? '' : v)}
                  >
                    <SelectTrigger className="w-44">
                      <SelectValue placeholder="All departments" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      {apiDepartments.map((dept) => (
                        <SelectItem key={dept.id} value={String(dept.id)}>{dept.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Employee (optional)</Label>
                  <Select
                    value={reportEmployeeId || 'all'}
                    onValueChange={(v) => setReportEmployeeId(v === 'all' ? '' : v)}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All employees</SelectItem>
                      {balanceFilterOptions.map((emp) => (
                        <SelectItem key={emp.id} value={String(emp.id)}>
                          {emp.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Leave type (optional)</Label>
                  <Select
                    value={reportLeaveTypeId || 'all'}
                    onValueChange={(v) => setReportLeaveTypeId(v === 'all' ? '' : v)}
                  >
                    <SelectTrigger className="w-44">
                      <SelectValue placeholder="All types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All types</SelectItem>
                      {leaveTypes.map((lt) => (
                        <SelectItem key={lt.id} value={String(lt.id)}>{lt.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>From (optional)</Label>
                  <Input type="date" className="w-40" value={reportFrom} onChange={(e) => setReportFrom(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>To (optional)</Label>
                  <Input type="date" className="w-40" value={reportTo} onChange={(e) => setReportTo(e.target.value)} />
                </div>
                <Button onClick={handleFetchReport} disabled={leaveReportLoading}>
                  {leaveReportLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                  Generate Report
                </Button>
              </div>

              {leaveReport?.summary && (
                <div className="flex flex-wrap gap-4 mt-4 p-4 bg-muted/20 rounded-lg border text-sm">
                  {leaveReport.summary.total_requests != null && (
                    <span><span className="font-medium">Total Requests:</span> {leaveReport.summary.total_requests}</span>
                  )}
                  {leaveReport.summary.approved != null && (
                    <span><span className="font-medium">Approved:</span> {leaveReport.summary.approved}</span>
                  )}
                  {leaveReport.summary.pending != null && (
                    <span><span className="font-medium">Pending:</span> {leaveReport.summary.pending}</span>
                  )}
                  {leaveReport.summary.rejected != null && (
                    <span><span className="font-medium">Rejected:</span> {leaveReport.summary.rejected}</span>
                  )}
                  {leaveReport.summary.total_days != null && (
                    <span><span className="font-medium">Total Days:</span> {leaveReport.summary.total_days}</span>
                  )}
                  {leaveReport.period && (
                    <span className="ml-auto text-muted-foreground">
                      Period: {leaveReport.period.start || leaveReport.period.year || ''}{leaveReport.period.end ? ` – ${leaveReport.period.end}` : ''}
                    </span>
                  )}
                </div>
              )}
              {leaveReport && (
                <div className="mt-4 space-y-3 rounded-xl border border-white/25 bg-white/35 p-3 backdrop-blur-sm">
                  {(() => {
                    const summary =
                      typeof leaveReport === 'object' && leaveReport !== null && 'summary' in leaveReport
                        ? (leaveReport as { summary?: { total_leaves?: number; total_days?: number } }).summary
                        : undefined;
                    return summary ? (
                      <div className="px-4 pt-3 text-sm text-muted-foreground flex flex-wrap gap-4">
                        <span>Approved records: <strong className="text-foreground">{summary.total_leaves ?? 0}</strong></span>
                        <span>Total leave days (net): <strong className="text-foreground">{summary.total_days ?? 0}</strong></span>
                      </div>
                    ) : null;
                  })()}
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Employee</TableHead>
                        <TableHead>Leave Type</TableHead>
                        <TableHead>Dates</TableHead>
                        <TableHead>Days (calendar, half day = 0.5)</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leaveReportRows.length > 0 ? (
                        leaveReportRows.map((raw: unknown, idx: number) => {
                          const row = raw as Record<string, unknown>;
                          const emp = row.employees as Record<string, unknown> | undefined;
                          const u = emp?.users_employees_user_idTousers as Record<string, unknown> | undefined;
                          const name = u ? `${String(u.first_name ?? '')} ${String(u.last_name ?? '')}`.trim() : '—';
                          const lt = row.leave_types as { name?: string } | undefined;
                          const sd =
                            typeof row.start_date === 'string'
                              ? row.start_date.slice(0, 10)
                              : '';
                          const ed =
                            typeof row.end_date === 'string'
                              ? row.end_date.slice(0, 10)
                              : '';
                          const days =
                            sd && ed ? leaveRowDays(sd, ed, parseHalfDaySession(row.half_day_session)) : '—';
                          const st = String(row.status ?? '—');
                          const id = typeof row.id === 'number' ? row.id : idx;
                          return (
                            <TableRow key={id}>
                              <TableCell>{name || '—'}</TableCell>
                              <TableCell>{lt?.name ?? '—'}</TableCell>
                              <TableCell className="font-mono text-sm">{sd} → {ed}</TableCell>
                              <TableCell>{days}</TableCell>
                              <TableCell>
                                <Badge variant="outline" className="border-transparent bg-transparent font-bold text-gray-700 shadow-none hover:bg-transparent">{st}</Badge>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      ) : (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">
                            No approved leave rows in this period. Adjust filters and click Generate Report.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Employee Leave Balances Section */}
          <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Employee Leave Balances</CardTitle>
                  <CardDescription>View and adjust individual employee leave balances</CardDescription>
                </div>
                <Button
                  onClick={() => {
                    setAdjustBalanceForm((prev) => ({
                      ...prev,
                      employee_id: balanceEmployeeId || prev.employee_id,
                      year: balanceYear,
                    }));
                    setShowAdjustBalanceModal(true);
                  }}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Adjust Balance
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4 items-end mb-4">
                <div className="space-y-1 min-w-[220px]">
                  <Label>Employee</Label>
                  <Select
                    value={balanceEmployeeId || 'none'}
                    onValueChange={(v) => setBalanceEmployeeId(v === 'none' ? '' : v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select employee" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Select employee…</SelectItem>
                      {balanceFilterOptions.map((emp) => (
                        <SelectItem key={emp.id} value={String(emp.id)}>
                          {emp.name} ({emp.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Year</Label>
                  <Input
                    type="number"
                    className="w-28"
                    value={balanceYear}
                    onChange={(e) => setBalanceYear(Number(e.target.value))}
                  />
                </div>
              </div>
              {balanceEmployeeId ? (
                <p className="text-sm text-muted-foreground mb-2">
                  Balances for <strong className="text-foreground">{selectedBalanceEmployeeName || `user #${balanceEmployeeId}`}</strong> for the selected year.
                </p>
              ) : (
                <p className="text-sm text-muted-foreground mb-2">
                  Select an employee to load leave balances (HR: employees only; Admin: organization users with profiles).
                </p>
              )}
              <div className="overflow-hidden rounded-xl border border-white/25 bg-white/35 backdrop-blur-sm">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Leave type</TableHead>
                      <TableHead>Year</TableHead>
                      <TableHead>Allocated</TableHead>
                      <TableHead>Carried</TableHead>
                      <TableHead>Used</TableHead>
                      <TableHead>Remaining</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leaveBalancesLoading ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8">
                          <div className="flex items-center justify-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Loading balances...
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : !balanceEmployeeId ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          No employee selected.
                        </TableCell>
                      </TableRow>
                    ) : hrBalanceDisplayRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          No leave types configured for this organization, and no balance rows for this year.
                        </TableCell>
                      </TableRow>
                    ) : (
                      hrBalanceDisplayRows.map((bal, idx: number) => (
                        <TableRow key={bal.id ?? idx}>
                          <TableCell>
                            <div className="flex flex-col gap-0.5">
                              <span>{bal.leave_types?.name ?? bal.leave_type_id ?? "—"}</span>
                              {bal.fromPolicy ? (
                                <span className="text-xs text-muted-foreground">
                                  No balance record yet: entitlement from this employee&apos;s override or the leave type default.
                                </span>
                              ) : null}
                            </div>
                          </TableCell>
                          <TableCell>{bal.year ?? '—'}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{bal.total_allocated ?? 0}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{bal.carried_forward ?? 0}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{bal.used ?? 0}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{leaveBalanceRemainingDays(bal)}</Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <EmployeeLeaveOverridesCard
            employeeId={balanceEmployeeId ? Number(balanceEmployeeId) : null}
            leaveTypes={leaveTypes}
            onChanged={(id) => {
              if (id !== Number(balanceEmployeeIdRef.current)) return;
              void dispatch(
                fetchLeaveBalances({
                  employee_id: id,
                  year: balanceYearRef.current,
                }),
              );
            }}
          />
        </TabsContent>

      </Tabs>

      {/* Adjust Balance Modal */}
      <Dialog open={showAdjustBalanceModal} onOpenChange={(v) => !v && setShowAdjustBalanceModal(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="w-5 h-5 text-primary" />
              Adjust Leave Balance
            </DialogTitle>
            <DialogDescription>Manually update an employee's leave balance for a specific year</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Employee <span className="text-red-500">*</span></Label>
              <Select
                value={adjustBalanceForm.employee_id || 'none'}
                onValueChange={(v) =>
                  setAdjustBalanceForm({ ...adjustBalanceForm, employee_id: v === 'none' ? '' : v })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select employee (user id)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Select…</SelectItem>
                  {balanceFilterOptions.map((emp) => (
                    <SelectItem key={emp.id} value={String(emp.id)}>
                      {emp.name} ({emp.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Leave Type <span className="text-red-500">*</span></Label>
              <Select
                value={adjustBalanceForm.leave_type_id || 'none'}
                onValueChange={(v) =>
                  setAdjustBalanceForm({ ...adjustBalanceForm, leave_type_id: v === 'none' ? '' : v })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select leave type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Select…</SelectItem>
                  {leaveTypes.map((lt) => (
                    <SelectItem key={lt.id} value={String(lt.id)}>{lt.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Year <span className="text-red-500">*</span></Label>
              <Input
                type="number"
                value={adjustBalanceForm.year}
                onChange={(e) => setAdjustBalanceForm({ ...adjustBalanceForm, year: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>Total allocated (days)</Label>
              <Input
                type="number"
                min={0}
                placeholder="e.g. 20"
                value={adjustBalanceForm.total_allocated === '' ? '' : adjustBalanceForm.total_allocated}
                onChange={(e) => {
                  const t = e.target.value;
                  setAdjustBalanceForm({
                    ...adjustBalanceForm,
                    total_allocated: t === '' ? '' : Number(t),
                  });
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>Carried forward (days)</Label>
              <Input
                type="number"
                min={0}
                placeholder="Optional"
                value={adjustBalanceForm.carried_forward === '' ? '' : adjustBalanceForm.carried_forward}
                onChange={(e) => {
                  const t = e.target.value;
                  setAdjustBalanceForm({
                    ...adjustBalanceForm,
                    carried_forward: t === '' ? '' : Number(t),
                  });
                }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Enter at least total allocated days and/or carried forward. Leave either field blank if you do not want to change it.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAdjustBalanceModal(false)}>Cancel</Button>
            <Button onClick={handleAdjustBalance} disabled={adjustBalanceSaving}>
              {adjustBalanceSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Save Balance
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!detailRequest} onOpenChange={(o) => !o && setDetailRequest(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Leave request details</DialogTitle>
            <DialogDescription>Read-only view of this application.</DialogDescription>
          </DialogHeader>
          {detailRequest ? (
            <div className="grid gap-2 text-sm">
              <p><span className="text-muted-foreground">Employee:</span> {detailRequest.name}</p>
              <p><span className="text-muted-foreground">Ref:</span> {detailRequest.employeeId}</p>
              <p><span className="text-muted-foreground">Department:</span> {detailRequest.department}</p>
              <p><span className="text-muted-foreground">Position:</span> {detailRequest.position}</p>
              <p><span className="text-muted-foreground">Manager:</span> {detailRequest.manager}</p>
              <p><span className="text-muted-foreground">Contact:</span> {detailRequest.contact || "—"}</p>
              <p><span className="text-muted-foreground">Leave type:</span> {detailRequest.leaveType}</p>
              <p>
                <span className="text-muted-foreground">Dates:</span>{" "}
                {detailRequest.startDate} → {detailRequest.endDate} ({detailRequest.durationLabel})
              </p>
              <p><span className="text-muted-foreground">Status:</span> {detailRequest.status}</p>
              <p><span className="text-muted-foreground">Submitted:</span> {detailRequest.submittedDate}</p>
              <p><span className="text-muted-foreground">Reason:</span> {detailRequest.reason}</p>
            </div>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDetailRequest(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editLeaveState} onOpenChange={(o) => !o && !editLeaveSaving && setEditLeaveState(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit pending leave</DialogTitle>
            <DialogDescription>
              Saving changes resets the approval workflow for this request. Only pending requests can be edited.
            </DialogDescription>
          </DialogHeader>
          {editLeaveState ? (
            <div className="grid gap-3 py-2">
              <div className="grid gap-2">
                <Label>Leave type</Label>
                <Select
                  value={editLeaveState.leave_type_id || "none"}
                  onValueChange={(v) =>
                    setEditLeaveState((s) =>
                      s ? { ...s, leave_type_id: v === "none" ? "" : v } : s,
                    )
                  }
                  disabled={leaveTypesLoading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Select…</SelectItem>
                    {leaveTypes.map((lt) => (
                      <SelectItem key={lt.id} value={String(lt.id)}>{lt.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label>Start</Label>
                  <Input
                    type="date"
                    value={editLeaveState.start_date}
                    onChange={(e) =>
                      setEditLeaveState((s) => (s ? { ...s, start_date: e.target.value } : s))
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label>End</Label>
                  <Input
                    type="date"
                    value={editLeaveState.end_date}
                    onChange={(e) =>
                      setEditLeaveState((s) => (s ? { ...s, end_date: e.target.value } : s))
                    }
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Reason</Label>
                <Textarea
                  rows={3}
                  value={editLeaveState.reason}
                  onChange={(e) =>
                    setEditLeaveState((s) => (s ? { ...s, reason: e.target.value } : s))
                  }
                />
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={editLeaveSaving} onClick={() => setEditLeaveState(null)}>
              Cancel
            </Button>
            <Button type="button" disabled={editLeaveSaving} onClick={() => void submitEditLeave()}>
              {editLeaveSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approval Modal */}
      {showApprovalModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="frosted-glass mx-4 w-full max-w-md overflow-hidden rounded-2xl border border-white/20 shadow-2xl backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <CheckCircle className="h-5 w-5" />
                Approve Leave Request
              </CardTitle>
              <CardDescription>
                Approve leave request for {selectedRequest.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-primary/5 rounded-lg space-y-1">
                <div className="font-medium">{selectedRequest.leaveType}</div>
                <div className="text-sm text-primary">
                  {selectedRequest.startDate} to {selectedRequest.endDate} ({selectedRequest.durationLabel})
                </div>
                <div className="text-sm text-primary/80">{selectedRequest.reason}</div>
              </div>

              {/* Approval chain status */}
              <div className="rounded-lg border px-4 py-3 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Approval chain</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Manager ({selectedRequest.manager})</span>
                  {selectedRequest.approvedByManager ? (
                    <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-100">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Approved
                    </Badge>
                  ) : managerNotRequired(selectedRequest) ? (
                    <Badge variant="outline" className="text-gray-400 border-gray-300">Not required</Badge>
                  ) : (
                    <Badge variant="outline" className="text-gray-400 border-gray-300">
                      <Clock3 className="w-3 h-3 mr-1" /> Pending
                    </Badge>
                  )}
                </div>
                {showDepartmentHead(selectedRequest) && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Department head</span>
                    {selectedRequest.approvedByDepartmentHead ? (
                      <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-100">
                        <CheckCircle2 className="w-3 h-3 mr-1" /> Approved
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-gray-400 border-gray-300">
                        <Clock3 className="w-3 h-3 mr-1" /> Pending
                      </Badge>
                    )}
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm">HR / Admin</span>
                  {selectedRequest.approvedByHr ? (
                    <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-100">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Approved
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-yellow-600 border-yellow-400 bg-yellow-50">
                      <Clock3 className="w-3 h-3 mr-1" /> Awaiting your decision
                    </Badge>
                  )}
                </div>
                {selectedRequest.pendingStages.some((stage) => stage !== "hr") && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1.5 mt-1">
                    Still waiting on: {selectedRequest.pendingStages.filter((stage) => stage !== "hr").map(stageLabel).join(", ")}. Your approval records the HR stage. The leave is approved once every required stage is approved. If department approval has been escalated to HR, your approval also completes it.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="approvalComment">Comments (optional)</Label>
                <Textarea
                  id="approvalComment"
                  placeholder="Optional note for the employee…"
                  value={approvalComment}
                  onChange={(e) => setApprovalComment(e.target.value)}
                  rows={2}
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button
                  variant="outline"
                  disabled={actionLoading}
                  onClick={() => {
                    setShowApprovalModal(false);
                    setSelectedRequest(null);
                    setApprovalComment("");
                  }}
                >
                  Cancel
                </Button>
                <Button
                  className="bg-primary hover:bg-primary/90"
                  disabled={actionLoading}
                  onClick={() => void submitApprove()}
                >
                  {actionLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Approve Request"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Rejection Modal */}
      {showRejectionModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="frosted-glass mx-4 w-full max-w-md overflow-hidden rounded-2xl border border-white/20 shadow-2xl backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600">
                <XCircle className="h-5 w-5" />
                Reject Leave Request
              </CardTitle>
              <CardDescription>
                Reject leave request for {selectedRequest.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-red-50 rounded-lg">
                <div className="font-medium">{selectedRequest.leaveType}</div>
                <div className="text-sm text-red-700">
                  {selectedRequest.startDate} to {selectedRequest.endDate} ({selectedRequest.durationLabel})
                </div>
                <div className="text-sm text-red-600 mt-1">{selectedRequest.reason}</div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="rejectionReason">Rejection Reason</Label>
                <Textarea
                  id="rejectionReason"
                  placeholder="Please provide a reason for rejection..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button
                  variant="outline"
                  disabled={actionLoading}
                  onClick={() => {
                    setShowRejectionModal(false);
                    setRejectionReason("");
                    setSelectedRequest(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  disabled={actionLoading}
                  onClick={() => void submitReject()}
                >
                  {actionLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Reject Request"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
