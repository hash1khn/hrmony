"use client";

import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  Download,
  Plus,
  CalendarDays,
  Send,
  
  
  X,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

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
import { useToast } from '@/components/ui/use-toast';
import { useConfirm } from '@/components/ui/confirm-provider';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useSubmitLock } from '@/hooks/useSubmitLock';
import { fetchLeaveTypes } from '@/store/slices/leaveSlice';
import { fetchMyLeaves, submitLeaveRequest, cancelMyLeave, fetchMyLeaveBalances } from '@/store/slices/leaveSlice';
import { fetchMyEmployee } from '@/store/slices/employeesSlice';
import { TeamLeaveApprovalsPanel } from '@/components/leave/TeamLeaveApprovalsPanel';
import { leaveAllocated, leaveRemaining, leaveTotals, mergeLeaveTypesWithBalanceRecords } from '@/lib/leaveBalanceApi';
import { StatTile } from "@/components/StatTile";
import { LeaveDurationSelect } from '@/components/leave/LeaveDurationSelect';
import { LeaveCalendar } from '@/components/leave/LeaveCalendar';
import { halfDayEndDate, halfDayLabel, myLeaveDurationLabel, type LeaveHalfDaySession } from '@/lib/leaveHalfDay';
import { downloadMyLeaveRequestsCsv, type MyLeaveRequestCsvRow } from '@/lib/leaveCsvExport';
import { apiClient } from '@/lib/api';
import { StatusBadge } from "@/components/StatusBadge";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/data-states";

/** Without a limit the server sends only the latest 10 requests. */
const MY_LEAVES_LIMIT = 100;

export default function EmployeeLeaveRequests() {
  const confirm = useConfirm();
  const { toast } = useToast();
  const submitLock = useSubmitLock();
  const dispatch = useAppDispatch();
  const leaveTypes = useAppSelector((state) => state.leave.leaveTypes) ?? [];
  const leaveTypesLoading = useAppSelector((state) => state.leave.isLoading);
  const myLeaves = useAppSelector((state) => state.leave.myLeaves) ?? [];
  const myLeavesLoading = useAppSelector((state) => state.leave.myLeavesLoading);
  const myLeavesError = useAppSelector((state) => state.leave.myLeavesError);
  const serverTotal = useAppSelector((state) => state.leave.myLeavesPagination.total);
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

  const loadLeaves = React.useCallback(() => dispatch(fetchMyLeaves({ page: 1, limit: MY_LEAVES_LIMIT })), [dispatch]);

  React.useEffect(() => {
    const year = new Date().getFullYear();
    dispatch(fetchLeaveTypes());
    loadLeaves();
    dispatch(fetchMyLeaveBalances(year));
    dispatch(fetchMyEmployee());
  }, [dispatch, loadLeaves]);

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
  const leaveBalance = useMemo(() => leaveTotals(mergedMyLeaveBalances), [mergedMyLeaveBalances]);

  // Get leave types from API, with "All" option for filtering
  const leaveTypeOptions = ["All", ...leaveTypes.map(lt => lt.name)];
  const statuses = ["All", "pending", "approved", "rejected"];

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
    loadLeaves();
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

  const glassPanel = `bg-card border rounded-2xl shadow-sm`;
  const glassInput =
    'bg-card shadow-sm rounded-xl focus-visible:ring-primary/30';

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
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
            className="w-full sm:w-auto"
            disabled={isExporting || leaveRequests.length === 0}
            onClick={handleExportCsv}
          >
            <Download className="w-4 h-4 mr-2" aria-hidden="true" />
            {isExporting ? "Exporting…" : "Export CSV"}
          </Button>
          <Button 
            className="w-full sm:w-auto"
            onClick={() => setShowNewRequestModal(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            New Request
          </Button>
        </div>
      </div>

      {/* KPI cards — dashboard style */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-6">
        <StatTile
          label="Total Requests"
          value={myLeavesLoading && leaveRequests.length === 0 ? '—' : serverTotal}
          hint="All submitted requests"
        />
        <StatTile
          label="Pending"
          value={myLeavesLoading && leaveRequests.length === 0 ? '—' : pendingRequests}
          hint="Awaiting approval"
        />
        <StatTile
          label="Approved"
          value={myLeavesLoading && leaveRequests.length === 0 ? '—' : approvedRequests}
          hint="Approved requests"
        />
        <StatTile
          label="Days Remaining"
          value={
            myLeaveBalancesLoading && mergedMyLeaveBalances.length === 0
              ? '—'
              : leaveBalance.totalRemaining
          }
          hint="Balance this year"
        />
      </div>

      {/* Main Content Tabs */}
      <Tabs value={mainTab} onValueChange={setMainTab} className="space-y-6">
        <TabsList
          className={`grid bg-card h-auto w-full gap-1.5 rounded-2xl border p-1.5 shadow-sm ${
            isManager ? "grid-cols-4" : "grid-cols-3"
          }`}
        >
          <TabsTrigger
            value="requests"
            className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4"
          >
            My Requests
          </TabsTrigger>
          {isManager ? (
            <TabsTrigger
              value="team"
              className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4"
            >
              Team approvals
            </TabsTrigger>
          ) : null}
          <TabsTrigger
            value="calendar"
            className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4"
          >
            Calendar
          </TabsTrigger>
          <TabsTrigger
            value="balance"
            className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4"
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
                    <Input aria-label="Search leave requests"
                      placeholder="Search leave requests..."
                      className={`pl-10 ${glassInput}`}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <select aria-label="Filter by leave type"
                    className={`w-full sm:w-auto min-h-10 px-3 py-2 border text-base md:text-sm text-foreground ${glassInput}`}
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    disabled={leaveTypesLoading}
                  >
                    {leaveTypeOptions.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <select aria-label="Filter by status"
                    className={`w-full sm:w-auto min-h-10 px-3 py-2 border text-base md:text-sm text-foreground ${glassInput}`}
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
                  {serverTotal > totalRequests ? `. Only your ${totalRequests} latest requests are listed; Export CSV has all ${serverTotal}.` : ""}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Leave Requests Table */}
          <Card className={`${glassPanel} overflow-hidden`}>
            <CardContent className="p-0">
              <Table containerLabel="My leave requests table" className="md:min-w-[980px]">
                <TableHeader>
                  <TableRow className="border-b bg-muted/40 hover:bg-muted">
                    <TableHead className="text-primary font-semibold">Leave Type</TableHead>
                    <TableHead className="text-primary font-semibold">Dates</TableHead>
                    <TableHead className="hidden text-primary font-semibold md:table-cell">Duration</TableHead>
                    <TableHead className="hidden text-primary font-semibold md:table-cell">Reason</TableHead>
                    <TableHead className="text-primary font-semibold">Status</TableHead>
                    <TableHead className="hidden text-primary font-semibold md:table-cell">Submitted</TableHead>
                    <TableHead className="hidden text-primary font-semibold md:table-cell">Manager</TableHead>
                    <TableHead className="text-right text-primary font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {myLeavesLoading && leaveRequests.length === 0 ? (
                    <TableRow><TableCell colSpan={8}><LoadingState label="Loading your leave requests..." /></TableCell></TableRow>
                  ) : myLeavesError ? (
                    <TableRow><TableCell colSpan={8}><ErrorState title="Could not load your leave requests." onRetry={loadLeaves} /></TableCell></TableRow>
                  ) : leaveRequests.length === 0 ? (
                    <TableRow><TableCell colSpan={8}><EmptyState icon={CalendarDays} title="No leave requests yet" description="Use New Request to apply." /></TableCell></TableRow>
                  ) : filteredRequests.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                        <p className="mb-4">No requests match your filters</p>
                        <Button variant="outline" onClick={() => { setSearchTerm(""); setSelectedStatus(""); setSelectedType(""); }}>Clear filters</Button>
                      </TableCell>
                    </TableRow>
                  ) : filteredRequests.map((request: any) => (
                    <TableRow
                      key={request.id}
                      className="border-b bg-card hover:bg-muted transition-colors"
                    >
                      <TableCell>
                        <div className="font-medium">{request.leave_types?.name ?? '-'}</div>
                        <p className="mt-1 text-sm text-muted-foreground md:hidden">
                          {myLeaveDurationLabel(request)}{request.reason ? ` · ${request.reason}` : ""}
                        </p>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-mono text-sm">{formatDate(request.start_date)}</div>
                          <div className="font-mono text-sm text-foreground/70">to {formatDate(request.end_date)}</div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="flex items-center gap-1">
                          <CalendarDays className="w-4 h-4 text-foreground/50" />
                          <span className="font-medium">{myLeaveDurationLabel(request)}</span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="max-w-xs truncate" title={request.reason}>
                          {request.reason ?? '-'}
                        </div>
                      </TableCell>
                      <TableCell><StatusBadge status={request.status} /></TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="text-sm">{formatDate(request.created_at)}</div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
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
                              aria-label="Cancel leave request"
                              onClick={async () => {
                                if (!(await confirm({ title: 'Cancel this leave request?', description: 'This cannot be undone.', confirmLabel: 'Cancel request', cancelLabel: 'Keep request' }))) return;
                                const result = await dispatch(cancelMyLeave(request.id));
                                if (cancelMyLeave.rejected.match(result)) {
                                  toast({ title: 'Error', description: 'Failed to cancel leave', variant: 'destructive' });
                                } else {
                                  toast({ title: 'Cancelled', description: 'Leave request cancelled' });
                                  loadLeaves();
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
            </CardContent>
          </Card>
        </TabsContent>

        {isManager ? (
          <TabsContent value="team" className="space-y-6">
            <TeamLeaveApprovalsPanel />
          </TabsContent>
        ) : null}

        <TabsContent value="calendar" className="space-y-6">
          <LeaveCalendar showDepartmentFilter={false} includeOwnLeave={isManager} />
        </TabsContent>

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
                  <div className="sm:col-span-2 xl:col-span-4 text-center py-8 text-muted-foreground">
                    No leave balance data available
                  </div>
                ) : (
                  mergedMyLeaveBalances.map((b) => (
                    <Card key={b.id} className={`${glassPanel}`}>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg text-primary">{b.leave_types?.name ?? "Leave"}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-foreground mb-2">
                          {leaveRemaining(b)}
                        </div>
                        <p className="text-sm text-foreground/70">days remaining</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {b.used} used of {leaveAllocated(b)} allocated
                          {b.carried_forward > 0 ? ` (${b.carried_forward} carried)` : ""}
                        </p>
                        {b.fromPolicy ? (
                          <p className="text-xs text-muted-foreground mt-2">
                            Based on your {balanceYear} entitlement. HR has not recorded a balance yet.
                          </p>
                        ) : null}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>

              <Card className={glassPanel}>
                <CardHeader>
                  <CardTitle className="text-primary">Leave Summary</CardTitle>
                  <CardDescription>Overview of your leave balance and usage</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between rounded-xl border bg-muted/40 p-4">
                      <span className="text-sm font-medium text-foreground/80">Total Used</span>
                      <span className="text-xl font-bold text-destructive">{leaveBalance.totalUsed}</span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border bg-muted/40 p-4">
                      <span className="text-sm font-medium text-foreground/80">Total Remaining</span>
                      <span className="text-xl font-bold text-primary">{leaveBalance.totalRemaining}</span>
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
                className={`w-full min-h-10 px-3 py-2 border text-base md:text-sm text-foreground ${glassInput}`}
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
              <div className="rounded-xl border border-primary/25 bg-primary/10 p-3">
                <div className="text-sm font-medium text-primary">
                  {newRequest.halfDaySession ? `Duration: ${halfDayLabel(newRequest.halfDaySession)}` : `Calendar days: ${calculateDays()}`}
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
            <Button variant="outline" onClick={() => setShowNewRequestModal(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => submitLock.run(handleSubmitNewRequest)}
              disabled={submitLock.pending}
            >
              {submitLock.pending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
              {submitLock.pending ? 'Submitting…' : 'Submit Request'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

