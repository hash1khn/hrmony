"use client";

import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  Download,
  Plus,
  CalendarDays,
  Send,
  Clock3,
  CheckCircle2,
  X,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
} from "@/components/ui/dialog";
import { useTheme } from '@/hooks/useTheme';
import { useToast } from '@/components/ui/use-toast';
import { useConfirm } from '@/components/ui/confirm-provider';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useSubmitLock } from '@/hooks/useSubmitLock';
import { fetchLeaveTypes } from '@/store/slices/leaveSlice';
import { fetchMyLeaves, submitLeaveRequest, cancelMyLeave, fetchMyLeaveBalances } from '@/store/slices/leaveSlice';
import { fetchMyEmployee } from '@/store/slices/employeesSlice';
import { TeamLeaveApprovalsPanel } from '@/components/leave/TeamLeaveApprovalsPanel';
import { DepartmentApprovalsList } from '@/components/leave/DepartmentApprovalsList';
import { mergeLeaveTypesWithBalanceRecords } from '@/lib/leaveBalanceApi';
import KPICard from '@/components/KPICard';
import { LeaveDurationSelect } from '@/components/leave/LeaveDurationSelect';
import { halfDayEndDate, halfDayLabel, type LeaveHalfDaySession } from '@/lib/leaveHalfDay';
import { downloadMyLeaveRequestsCsv, type MyLeaveRequestCsvRow } from '@/lib/leaveCsvExport';
import { apiClient } from '@/lib/api';

export default function EmployeeLeaveRequests() {
  const { themeClasses, cssVariables } = useTheme();
  const confirm = useConfirm();
  const { toast } = useToast();
  const submitLock = useSubmitLock();
  const dispatch = useAppDispatch();
  const leaveTypes = useAppSelector((state) => state.leave.leaveTypes) ?? [];
  const leaveTypesLoading = useAppSelector((state) => state.leave.isLoading);
  const myLeaves = useAppSelector((state) => state.leave.myLeaves) ?? [];
  const myLeavesLoading = useAppSelector((state) => state.leave.myLeavesLoading);
  const myLeaveBalances = useAppSelector((state) => state.leave.myLeaveBalances) ?? [];
  const myLeaveBalancesLoading = useAppSelector((state) => state.leave.myLeaveBalancesLoading);
  
  const myEmployee = useAppSelector((state) => state.employees.myEmployee);
  const myEmployeeLoading = useAppSelector((state) => state.employees.myEmployeeLoading);

  const isManager = Boolean(
    myEmployee &&
      ((myEmployee as Record<string, unknown>).ismanager === true ||
        (myEmployee as Record<string, unknown>).is_manager === true),
  );

  const searchParams = useSearchParams();
  const [mainTab, setMainTab] = useState("requests");
  const [teamRefresh, setTeamRefresh] = useState(0);
  const [departmentRefresh, setDepartmentRefresh] = useState(0);

  React.useEffect(() => {
    if (searchParams.get("tab") === "team") setMainTab("team");
  }, [searchParams]);

  React.useEffect(() => {
    if (mainTab === "team" && !isManager && !myEmployeeLoading) {
      setMainTab("requests");
    }
  }, [mainTab, isManager, myEmployeeLoading]);
  
  // State management
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [newRequest, setNewRequest] = useState({
    leaveTypeId: "",
    startDate: "",
    endDate: "",
    reason: "",
    halfDaySession: "" as LeaveHalfDaySession | "",
  });

  React.useEffect(() => {
    const year = new Date().getFullYear();
    dispatch(fetchLeaveTypes());
    dispatch(fetchMyLeaves(undefined));
    dispatch(fetchMyLeaveBalances(year));
    dispatch(fetchMyEmployee());
  }, [dispatch]);

  // Use real API data
  const leaveRequests = myLeaves;

  const balanceYear = new Date().getFullYear();

  const mergedMyLeaveBalances = useMemo(
    () =>
      mergeLeaveTypesWithBalanceRecords(
        leaveTypes,
        myLeaveBalances,
        balanceYear,
      ),
    [leaveTypes, myLeaveBalances, balanceYear],
  );

  // Leave balance derived from API + org leave types (policy defaults when no DB row)
  const leaveBalance = useMemo(() => {
    const totalUsed = mergedMyLeaveBalances.reduce((sum, b) => sum + b.used, 0);
    const totalAllowed = mergedMyLeaveBalances.reduce(
      (sum, b) => sum + b.total_allocated + b.carried_forward,
      0,
    );
    const totalRemaining = mergedMyLeaveBalances.reduce(
      (sum, b) => sum + Math.max(0, b.total_allocated + b.carried_forward - b.used),
      0,
    );
    return { totalUsed, totalRemaining, totalAllowed };
  }, [mergedMyLeaveBalances]);

  // Get leave types from API, with "All" option for filtering
  const leaveTypeOptions = ["All", ...leaveTypes.map(lt => lt.name)];
  const statuses = ["All", "pending", "approved", "rejected"];

  // Helper to normalise status capitalisation for display
  const normaliseStatus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

  // Filter leave requests (shared by the table and the CSV export)
  const matchesFilters = (request: any) => {
    const typeName = request.leave_types?.name ?? '';
    const matchesSearch =
      typeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (request.reason ?? '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      !selectedStatus || selectedStatus === 'All' ||
      (request.status ?? '').toLowerCase() === selectedStatus.toLowerCase();
    const matchesType =
      !selectedType || selectedType === 'All' || typeName === selectedType;
    return matchesSearch && matchesStatus && matchesType;
  };
  const filteredRequests = leaveRequests.filter(matchesFilters);

  // The list above holds one API page; the export fetches every page so nothing is cut off.
  const [isExporting, setIsExporting] = useState(false);
  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      const all: MyLeaveRequestCsvRow[] = [];
      for (let page = 1, pages = 1; page <= pages && page <= 50; page++) {
        const res = await apiClient.getMyLeaves({ page, limit: 100 });
        const data = res?.data as { items?: MyLeaveRequestCsvRow[]; pagination?: { pages?: number } } | undefined;
        all.push(...(data?.items ?? []));
        pages = data?.pagination?.pages ?? 1;
      }
      const rows = all.filter(matchesFilters);
      if (rows.length === 0) {
        toast({ title: "Nothing to export", description: "No leave requests match the current filters." });
        return;
      }
      downloadMyLeaveRequestsCsv(rows);
    } catch (err) {
      toast({
        title: "Export failed",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  // Calculate statistics
  const totalRequests = leaveRequests.length;
  const pendingRequests = leaveRequests.filter((r: any) => r.status === 'pending').length;
  const approvedRequests = leaveRequests.filter((r: any) => r.status === 'approved').length;

  const getStatusBadge = (status: string) => {
    const s = status?.toLowerCase();
    switch (s) {
      case "pending":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-yellow-800 shadow-none hover:bg-transparent"><Clock3 className="w-3 h-3 mr-1" />Pending</Badge>;
      case "approved":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-green-800 shadow-none hover:bg-transparent"><CheckCircle2 className="w-3 h-3 mr-1" />Approved</Badge>;
      case "rejected":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-red-800 shadow-none hover:bg-transparent"><X className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const handleSubmitNewRequest = async () => {
    if (!newRequest.leaveTypeId || !newRequest.startDate || !newRequest.endDate || !newRequest.reason) {
      toast({ title: "Validation Error", description: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    const result = await dispatch(submitLeaveRequest({
      leave_type_id: Number(newRequest.leaveTypeId),
      start_date: newRequest.startDate,
      end_date: newRequest.endDate,
      reason: newRequest.reason,
      ...(newRequest.halfDaySession ? { half_day_session: newRequest.halfDaySession } : {}),
    }));
    if (submitLeaveRequest.rejected.match(result)) {
      toast({ title: "Error", description: (result.payload as string) || "Failed to submit request", variant: "destructive" });
      return;
    }
    toast({ title: "Leave Request Submitted", description: "Your leave request has been submitted for approval" });
    setShowNewRequestModal(false);
    setNewRequest({ leaveTypeId: "", startDate: "", endDate: "", reason: "", halfDaySession: "" });
    dispatch(fetchMyLeaves(undefined));
    dispatch(fetchMyLeaveBalances(new Date().getFullYear()));
  };

  const calculateDays = () => {
    if (newRequest.startDate && newRequest.endDate) {
      const start = new Date(newRequest.startDate);
      const end = new Date(newRequest.endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return diffDays;
    }
    return 0;
  };

  const glassPanel = `frosted-glass ${themeClasses.gradientCard} rounded-2xl border border-white/20 shadow-xl`;
  const glassInput =
    'bg-white/50 border-white/40 backdrop-blur-md shadow-sm rounded-xl focus-visible:ring-[hsl(var(--theme-primary))]/30';

  return (
    <div className="space-y-6 sm:space-y-8" style={cssVariables}>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={`text-2xl sm:text-3xl font-bold ${themeClasses.primaryText}`}>
            {isManager ? "Leave" : "My Leave Requests"}
          </h1>
          <p className="text-foreground/70 mt-2">
            {isManager
              ? "Manage your own leave and approve requests from your team."
              : "View and manage your leave requests"}
          </p>
        </div>
        <div className="flex w-full sm:w-auto flex-col sm:flex-row gap-3">
          <Button
            variant="outline"
            className={`w-full sm:w-auto ${themeClasses.secondaryButton}`}
            disabled={isExporting || leaveRequests.length === 0}
            onClick={handleExportCsv}
          >
            <Download className="w-4 h-4 mr-2" aria-hidden="true" />
            {isExporting ? "Exporting…" : "Export CSV"}
          </Button>
          <Button 
            className={`w-full sm:w-auto ${themeClasses.primaryButton}`}
            onClick={() => setShowNewRequestModal(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            New Request
          </Button>
        </div>
      </div>

      {/* KPI cards — dashboard style */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-6">
        <KPICard
          title="Total Requests"
          value={myLeavesLoading && leaveRequests.length === 0 ? '—' : totalRequests}
          description="All submitted requests"
          trend="Leave history"
          interactiveImage="requests"
          animationDelay={0}
        />
        <KPICard
          title="Pending"
          value={myLeavesLoading && leaveRequests.length === 0 ? '—' : pendingRequests}
          description="Awaiting approval"
          trend="In queue"
          interactiveImage="calendar"
          animationDelay={200}
        />
        <KPICard
          title="Approved"
          value={myLeavesLoading && leaveRequests.length === 0 ? '—' : approvedRequests}
          description="Approved requests"
          trend="Confirmed"
          interactiveImage="present"
          animationDelay={400}
        />
        <KPICard
          title="Days Remaining"
          value={
            myLeaveBalancesLoading && mergedMyLeaveBalances.length === 0
              ? '—'
              : leaveBalance.totalRemaining
          }
          description="Balance this year"
          trend="Available days"
          interactiveImage="leave-requests"
          animationDelay={600}
        />
      </div>

      {/* Main Content Tabs */}
      <Tabs value={mainTab} onValueChange={setMainTab} className="space-y-6">
        <TabsList
          className={`frosted-glass ${themeClasses.gradientCard} grid h-auto w-full gap-1.5 rounded-2xl border border-white/20 p-1.5 shadow-lg ${
            isManager ? "grid-cols-3" : "grid-cols-2"
          }`}
        >
          <TabsTrigger
            value="requests"
            className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-white/90 data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4"
          >
            My Requests
          </TabsTrigger>
          {isManager ? (
            <TabsTrigger
              value="team"
              className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-white/90 data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4"
            >
              Team approvals
            </TabsTrigger>
          ) : null}
          <TabsTrigger
            value="balance"
            className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-white/90 data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4"
          >
            Leave Balance
          </TabsTrigger>
        </TabsList>

        {/* Leave Requests Tab */}
        <TabsContent value="requests" className="space-y-6">
          {/* Filters */}
          <Card className={glassPanel}>
            <CardContent className="p-5 sm:p-6">
              <div className="flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative w-full sm:flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-foreground/50" />
                    <Input
                      placeholder="Search leave requests..."
                      className={`pl-10 ${glassInput}`}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <select
                    className={`w-full sm:w-auto min-h-10 px-3 py-2 border text-sm text-foreground ${glassInput}`}
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    disabled={leaveTypesLoading}
                  >
                    {leaveTypeOptions.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <select
                    className={`w-full sm:w-auto min-h-10 px-3 py-2 border text-sm text-foreground ${glassInput}`}
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
                <p className="text-sm text-muted-foreground">
                  Showing {filteredRequests.length} of {totalRequests} requests
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Leave Requests Table */}
          <Card className={`${glassPanel} overflow-hidden`}>
            <CardContent className="p-0">
              <div className="w-full overflow-x-auto">
                <Table className="min-w-[980px]">
                  <TableHeader>
                    <TableRow className="border-b border-white/25 bg-white/20 backdrop-blur-md hover:bg-white/25">
                      <TableHead className={`${themeClasses.primaryText} font-semibold`}>Leave Type</TableHead>
                      <TableHead className={`${themeClasses.primaryText} font-semibold`}>Dates</TableHead>
                      <TableHead className={`${themeClasses.primaryText} font-semibold`}>Duration</TableHead>
                      <TableHead className={`${themeClasses.primaryText} font-semibold`}>Reason</TableHead>
                      <TableHead className={`${themeClasses.primaryText} font-semibold`}>Status</TableHead>
                      <TableHead className={`${themeClasses.primaryText} font-semibold`}>Submitted</TableHead>
                      <TableHead className={`${themeClasses.primaryText} font-semibold`}>Manager</TableHead>
                      <TableHead className={`text-right ${themeClasses.primaryText} font-semibold`}>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {myLeavesLoading ? (
                      <TableRow><TableCell colSpan={8} className="text-center py-8 text-foreground/50">Loading...</TableCell></TableRow>
                    ) : filteredRequests.length === 0 ? (
                      <TableRow><TableCell colSpan={8} className="text-center py-8 text-foreground/50">No leave requests found</TableCell></TableRow>
                    ) : filteredRequests.map((request: any) => (
                      <TableRow
                        key={request.id}
                        className="border-b border-white/15 bg-white/5 hover:bg-white/25 transition-colors"
                      >
                        <TableCell>
                          <div className="font-medium">{request.leave_types?.name ?? '-'}</div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-mono text-sm">{formatDate(request.start_date)}</div>
                            <div className="font-mono text-sm text-foreground/70">to {formatDate(request.end_date)}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <CalendarDays className="w-4 h-4 text-foreground/50" />
                            <span className="font-medium">{halfDayLabel(request.half_day_session) ?? `${request.days_taken ?? '-'} days`}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs truncate" title={request.reason}>
                            {request.reason ?? '-'}
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(request.status)}</TableCell>
                        <TableCell>
                          <div className="text-sm">{formatDate(request.created_at)}</div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {request.users ? `${request.users.first_name ?? ''} ${request.users.last_name ?? ''}`.trim() || '-' : '-'}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center gap-2 justify-end">
                            {request.status === 'pending' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={async () => {
                                  if (!(await confirm({ title: 'Cancel this leave request?', description: 'This cannot be undone.', confirmLabel: 'Cancel request', cancelLabel: 'Keep request' }))) return;
                                  const result = await dispatch(cancelMyLeave(request.id));
                                  if (cancelMyLeave.rejected.match(result)) {
                                    toast({ title: 'Error', description: 'Failed to cancel leave', variant: 'destructive' });
                                  } else {
                                    toast({ title: 'Cancelled', description: 'Leave request cancelled' });
                                    dispatch(fetchMyLeaves(undefined));
                                    dispatch(fetchMyLeaveBalances(new Date().getFullYear()));
                                  }
                                }}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            )}
                            {request.status === 'rejected' && request.comments && (
                              <div className="text-xs text-red-600 max-w-xs" title={request.comments}>
                                {request.comments}
                              </div>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {isManager ? (
          <TabsContent value="team" className="space-y-6">
            <DepartmentApprovalsList onDecided={() => setTeamRefresh((n) => n + 1)} refreshSignal={departmentRefresh} />
            <TeamLeaveApprovalsPanel refreshSignal={teamRefresh} onDecided={() => setDepartmentRefresh((n) => n + 1)} />
          </TabsContent>
        ) : null}

        {/* Leave Balance Tab */}
        <TabsContent value="balance" className="space-y-6">
          {myLeaveBalancesLoading ? (
            <div className="flex justify-center py-12 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-6">
                {mergedMyLeaveBalances.length === 0 ? (
                  <div className="sm:col-span-2 xl:col-span-4 text-center py-8 text-foreground/50">
                    No leave balance data available
                  </div>
                ) : (
                  mergedMyLeaveBalances.map((b) => (
                    <Card key={b.id} className={`${glassPanel} hover:shadow-xl transition-shadow`}>
                      <CardHeader className="pb-2">
                        <CardTitle className={`text-lg ${themeClasses.primaryText}`}>{b.leave_types?.name ?? "Leave"}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-foreground mb-2">
                          {Math.max(0, b.total_allocated + b.carried_forward - b.used)}
                        </div>
                        <p className="text-sm text-foreground/70">days remaining</p>
                        <p className="text-xs text-foreground/50 mt-1">
                          {b.used} used of {b.total_allocated + b.carried_forward} allocated
                          {b.carried_forward > 0 ? ` (${b.carried_forward} carried)` : ""}
                        </p>
                        {b.fromPolicy ? (
                          <p className="text-xs text-muted-foreground mt-2">
                            No balance record for {balanceYear} yet: your entitlement for this leave type. HR can
                            record your official balance.
                          </p>
                        ) : null}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>

              <Card className={glassPanel}>
                <CardHeader>
                  <CardTitle className={themeClasses.primaryText}>Leave Summary</CardTitle>
                  <CardDescription>Overview of your leave balance and usage</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between rounded-xl border border-white/25 bg-white/25 backdrop-blur-sm p-4">
                      <span className="text-sm font-medium text-foreground/80">Total Used</span>
                      <span className="text-xl font-bold text-destructive">{leaveBalance.totalUsed}</span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-white/25 bg-white/25 backdrop-blur-sm p-4">
                      <span className="text-sm font-medium text-foreground/80">Total Remaining</span>
                      <span className={`text-xl font-bold ${themeClasses.primaryText}`}>{leaveBalance.totalRemaining}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>

      {/* New Request Modal */}
      <Dialog open={showNewRequestModal} onOpenChange={setShowNewRequestModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>New Leave Request</DialogTitle>
            <DialogDescription>
              Submit a new leave request for approval
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="leaveType">Leave Type *</Label>
              <select
                id="leaveType"
                className={`w-full min-h-10 px-3 py-2 border text-sm text-foreground ${glassInput}`}
                value={newRequest.leaveTypeId}
                onChange={(e) => setNewRequest({ ...newRequest, leaveTypeId: e.target.value })}
                disabled={leaveTypesLoading}
              >
                <option value="">Select leave type</option>
                {leaveTypes.map((leaveType) => (
                  <option key={leaveType.id} value={leaveType.id}>
                    {leaveType.name}
                  </option>
                ))}
              </select>
            </div>

            <LeaveDurationSelect
              id="leaveDuration"
              value={newRequest.halfDaySession}
              onChange={(halfDaySession) =>
                setNewRequest({
                  ...newRequest,
                  halfDaySession,
                  endDate: halfDayEndDate(halfDaySession, newRequest.startDate, newRequest.endDate),
                })
              }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date *</Label>
                <Input
                  id="startDate"
                  type="date"
                  className={glassInput}
                  value={newRequest.startDate}
                  onChange={(e) =>
                    setNewRequest({
                      ...newRequest,
                      startDate: e.target.value,
                      endDate: halfDayEndDate(newRequest.halfDaySession, e.target.value, newRequest.endDate),
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date *</Label>
                <Input
                  id="endDate"
                  type="date"
                  className={glassInput}
                  value={newRequest.endDate}
                  onChange={(e) => setNewRequest({ ...newRequest, endDate: e.target.value })}
                  min={newRequest.startDate}
                  disabled={Boolean(newRequest.halfDaySession)}
                  aria-describedby={newRequest.halfDaySession ? 'leaveDuration-hint' : undefined}
                />
              </div>
            </div>

            {newRequest.startDate && newRequest.endDate && (
              <div className="rounded-xl border border-[hsl(var(--theme-primary))]/25 bg-[hsl(var(--theme-primary))]/10 p-3 backdrop-blur-sm">
                <div className={`text-sm font-medium ${themeClasses.primaryText}`}>
                  {newRequest.halfDaySession ? `Duration: ${halfDayLabel(newRequest.halfDaySession)}` : `Total Days: ${calculateDays()} day${calculateDays() !== 1 ? 's' : ''}`}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="reason">Reason *</Label>
              <Textarea
                id="reason"
                placeholder="Please provide a reason for your leave request..."
                className={glassInput}
                value={newRequest.reason}
                onChange={(e) => setNewRequest({ ...newRequest, reason: e.target.value })}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" className={themeClasses.secondaryButton} onClick={() => setShowNewRequestModal(false)}>
              Cancel
            </Button>
            <Button 
              className={themeClasses.primaryButton}
              onClick={() => submitLock.run(handleSubmitNewRequest)}
              disabled={submitLock.pending}
            >
              <Send className="w-4 h-4 mr-2" />
              {submitLock.pending ? 'Submitting...' : 'Submit Request'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

