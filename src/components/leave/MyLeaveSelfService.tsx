"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  CalendarDays,
  Clock3,
  CheckCircle2,
  X,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/data-states";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTheme } from "@/hooks/useTheme";
import { useToast } from "@/components/ui/use-toast";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchLeaveTypes,
  fetchMyLeaves,
  submitLeaveRequest,
  cancelMyLeave,
  fetchMyLeaveBalances,
} from "@/store/slices/leaveSlice";
import { toErrorMessage } from "@/lib/utils";
import { mergeLeaveTypesWithBalanceRecords } from "@/lib/leaveBalanceApi";
import { LeaveDurationSelect } from "@/components/leave/LeaveDurationSelect";
import { halfDayEndDate, halfDayLabel, type LeaveHalfDaySession } from "@/lib/leaveHalfDay";

export interface MyLeaveSelfServiceProps {
  /** Shorter layout for embedding under HR/Admin leave management. */
  compact?: boolean;
  /** Extra line under the title. */
  subtitle?: string;
}

export function MyLeaveSelfService({ compact, subtitle }: MyLeaveSelfServiceProps) {
  const { themeClasses, cssVariables } = useTheme();
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const leaveTypes = useAppSelector((state) => state.leave.leaveTypes) ?? [];
  const leaveTypesLoading = useAppSelector((state) => state.leave.isLoading);
  const myLeaves = useAppSelector((state) => state.leave.myLeaves) ?? [];
  const myLeavesLoading = useAppSelector((state) => state.leave.myLeavesLoading);
  const myLeavesError = useAppSelector((state) => state.leave.myLeavesError);
  const myLeavesPagination = useAppSelector((state) => state.leave.myLeavesPagination);
  const myLeaveBalances = useAppSelector((state) => state.leave.myLeaveBalances) ?? [];
  const myLeaveBalancesLoading = useAppSelector((state) => state.leave.myLeaveBalancesLoading);
  const myLeaveBalancesError = useAppSelector((state) => state.leave.myLeaveBalancesError);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedType, setSelectedType] = useState("All");
  const [cancelTarget, setCancelTarget] = useState<{
    id: number;
    start_date: string;
    end_date: string;
    leave_types?: { name?: string } | null;
  } | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [newRequest, setNewRequest] = useState({
    leaveTypeId: "",
    startDate: "",
    endDate: "",
    reason: "",
    halfDaySession: "" as LeaveHalfDaySession | "",
  });

  const balanceYear = new Date().getFullYear();

  const refreshMine = useCallback(() => {
    dispatch(fetchMyLeaves(undefined));
    dispatch(fetchMyLeaveBalances(balanceYear));
  }, [dispatch, balanceYear]);

  useEffect(() => {
    dispatch(fetchLeaveTypes());
    refreshMine();
  }, [dispatch, refreshMine]);

  const mergedMyLeaveBalances = useMemo(
    () =>
      mergeLeaveTypesWithBalanceRecords(
        leaveTypes,
        myLeaveBalances,
        balanceYear,
      ),
    [leaveTypes, myLeaveBalances, balanceYear],
  );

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

  const leaveTypeOptions = ["All", ...leaveTypes.map((lt) => lt.name)];
  const statuses = ["All", "pending", "approved", "rejected"];

  const filteredRequests = myLeaves.filter((request: any) => {
    const typeName = request.leave_types?.name ?? "";
    const matchesSearch =
      typeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (request.reason ?? "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      selectedStatus === "All" ||
      (request.status ?? "").toLowerCase() === selectedStatus.toLowerCase();
    const matchesType = selectedType === "All" || typeName === selectedType;
    return matchesSearch && matchesStatus && matchesType;
  });

  const totalRequests = myLeaves.length;
  const serverTotal = myLeavesPagination.total;
  const pendingRequests = myLeaves.filter((r: any) => r.status === "pending").length;

  const getStatusBadge = (status: string) => {
    const s = status?.toLowerCase();
    switch (s) {
      case "pending":
        return (
          <Badge
            variant="outline"
            className="border-transparent bg-transparent font-bold text-yellow-800 shadow-none hover:bg-transparent"
          >
            <Clock3 className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case "approved":
        return (
          <Badge
            variant="outline"
            className="border-transparent bg-transparent font-bold text-green-800 shadow-none hover:bg-transparent"
          >
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        );
      case "rejected":
        return (
          <Badge
            variant="outline"
            className="border-transparent bg-transparent font-bold text-red-800 shadow-none hover:bg-transparent"
          >
            <X className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const [isSubmittingLeave, setIsSubmittingLeave] = React.useState(false);

  const handleSubmitNewRequest = async () => {
    if (!newRequest.leaveTypeId || !newRequest.startDate || !newRequest.endDate || !newRequest.reason) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    if (isSubmittingLeave) return; // guard against concurrent clicks
    setIsSubmittingLeave(true);
    try {
      const result = await dispatch(
        submitLeaveRequest({
          leave_type_id: Number(newRequest.leaveTypeId),
          start_date: newRequest.startDate,
          end_date: newRequest.endDate,
          reason: newRequest.reason,
          ...(newRequest.halfDaySession ? { half_day_session: newRequest.halfDaySession } : {}),
        }),
      );
      if (submitLeaveRequest.rejected.match(result)) {
        toast({
          title: "Error",
          description: (result.payload as string) || "Failed to submit request",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Leave request submitted",
        description: "Your leave request has been submitted for approval.",
      });
      setShowNewRequestModal(false);
      setNewRequest({ leaveTypeId: "", startDate: "", endDate: "", reason: "", halfDaySession: "" });
      refreshMine();
    } finally {
      setIsSubmittingLeave(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget || cancellingId !== null) return;
    const id = cancelTarget.id;
    setCancellingId(id);
    setCancelOpen(false);
    try {
      const result = await dispatch(cancelMyLeave(id));
      if (cancelMyLeave.rejected.match(result)) {
        toast({
          title: "Error",
          description: toErrorMessage(result.payload, "Failed to cancel leave"),
          variant: "destructive",
        });
      } else {
        toast({ title: "Cancelled", description: "Leave request cancelled." });
      }
      refreshMine();
    } finally {
      setCancellingId(null);
    }
  };

  const calculateDays = () => {
    if (newRequest.startDate && newRequest.endDate) {
      const start = new Date(newRequest.startDate);
      const end = new Date(newRequest.endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }
    return 0;
  };

  return (
    <div className="space-y-6" style={cssVariables}>
      <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle>{compact ? "My leave (self-service)" : "My leave"}</CardTitle>
            <CardDescription className="mt-1 max-w-2xl">
              {subtitle ??
                "Apply for leave, see your requests, and check remaining days by type. You can cancel pending requests from the list."}
            </CardDescription>
          </div>
          <Button
            type="button"
            className={themeClasses.primaryButton}
            onClick={() => setShowNewRequestModal(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            New request
          </Button>
        </CardHeader>
        {compact && !(myLeavesError && myLeaveBalancesError) ? (
          <CardContent className="flex flex-wrap gap-4 border-t border-white/20 bg-white/25 pt-4 text-sm text-muted-foreground backdrop-blur-sm">
            {!myLeavesError && (
              <>
                <span>
                  <strong className="text-foreground">{serverTotal}</strong> total
                </span>
                <span>
                  <strong className="text-foreground">{pendingRequests}</strong> pending
                </span>
              </>
            )}
            {!myLeaveBalancesError && (
              <span>
                <strong className="text-foreground">{leaveBalance.totalRemaining}</strong> days remaining (all types)
              </span>
            )}
          </CardContent>
        ) : null}
      </Card>

      <Tabs defaultValue="requests" className="space-y-6">
        <TabsList className="frosted-glass grid h-auto w-full max-w-md grid-cols-2 gap-1 rounded-2xl border border-white/20 p-1 shadow-lg">
          <TabsTrigger
            value="requests"
            className="rounded-xl px-3 py-2 text-sm data-[state=active]:bg-white/90 data-[state=active]:shadow-md"
          >
            My requests
          </TabsTrigger>
          <TabsTrigger
            value="balance"
            className="rounded-xl px-3 py-2 text-sm data-[state=active]:bg-white/90 data-[state=active]:shadow-md"
          >
            My balance
          </TabsTrigger>
        </TabsList>

        <TabsContent value="requests" className="space-y-6">
          <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
            <CardContent className="p-6">
              <div className="flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative w-full sm:flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-foreground/50" />
                    <Input
                      placeholder="Search…"
                      className="border-white/30 bg-white/60 pl-10 shadow-inner backdrop-blur-sm placeholder:text-foreground/50 focus-visible:ring-[hsl(var(--primary))]/25"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <Select value={selectedType} onValueChange={setSelectedType} disabled={leaveTypesLoading}>
                    <SelectTrigger
                      aria-label="Filter by leave type"
                      className="w-full rounded-xl border-white/30 bg-white/50 shadow-sm backdrop-blur-sm sm:w-[180px]"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {leaveTypeOptions.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                    <SelectTrigger
                      aria-label="Filter by status"
                      className="w-full rounded-xl border-white/30 bg-white/50 shadow-sm backdrop-blur-sm sm:w-[180px]"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {!myLeavesError && (
                  <p className="text-sm text-muted-foreground">
                    Showing {filteredRequests.length} of {totalRequests} requests
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
            <CardContent className="p-0">
              <div className="w-full overflow-x-auto">
                <Table className="min-w-[720px]">
                  <TableHeader>
                    <TableRow className="border-b border-border/60 bg-[hsl(var(--primary))]/5 hover:bg-muted/40">
                      <TableHead className={themeClasses.primaryText}>Leave type</TableHead>
                      <TableHead className={themeClasses.primaryText}>Dates</TableHead>
                      <TableHead className={themeClasses.primaryText}>Duration</TableHead>
                      <TableHead className={themeClasses.primaryText}>Reason</TableHead>
                      <TableHead className={themeClasses.primaryText}>Status</TableHead>
                      <TableHead className={`text-right ${themeClasses.primaryText}`}>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {myLeavesLoading ? (
                      <TableRow>
                        <TableCell colSpan={6}>
                          <LoadingState label="Loading your leave requests..." />
                        </TableCell>
                      </TableRow>
                    ) : myLeavesError ? (
                      <TableRow>
                        <TableCell colSpan={6}>
                          <ErrorState
                            title="Could not load your leave requests."
                            onRetry={() => dispatch(fetchMyLeaves(undefined))}
                          />
                        </TableCell>
                      </TableRow>
                    ) : myLeaves.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6}>
                          <EmptyState icon={CalendarDays} title="No leave requests yet" description="Use New request to apply." />
                        </TableCell>
                      </TableRow>
                    ) : filteredRequests.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6}>
                          <EmptyState
                            icon={Search}
                            title="No requests match your filters"
                            description={
                              serverTotal > totalRequests
                                ? `Filters apply to the ${totalRequests} most recent requests shown.`
                                : "Change the search, type or status filter."
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredRequests.map((request: any) => (
                        <TableRow
                          key={request.id}
                          className="border-b border-border/40 transition-colors hover:bg-white/40"
                        >
                          <TableCell className="font-medium">
                            {request.leave_types?.name ?? "—"}
                          </TableCell>
                          <TableCell>
                            <div className="font-mono text-sm">{formatDate(request.start_date)}</div>
                            <div className="font-mono text-sm text-muted-foreground">
                              to {formatDate(request.end_date)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <CalendarDays className="w-4 h-4 text-muted-foreground" />
                              <span>{halfDayLabel(request.half_day_session) ?? `${request.calculated_days ?? request.days_taken ?? "—"} days`}</span>
                            </div>
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate" title={request.reason}>
                            {request.reason ?? "—"}
                          </TableCell>
                          <TableCell>{getStatusBadge(request.status)}</TableCell>
                          <TableCell className="text-right">
                            {request.status === "pending" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                aria-label="Cancel leave request"
                                title="Cancel leave request"
                                disabled={cancellingId !== null}
                                onClick={() => {
                                  setCancelTarget(request);
                                  setCancelOpen(true);
                                }}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="balance" className="space-y-6">
          {myLeaveBalancesLoading ? (
            <LoadingState label="Loading your leave balances..." />
          ) : myLeaveBalancesError ? (
            <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
              <CardContent>
                <ErrorState
                  title="Could not load your leave balances."
                  onRetry={() => dispatch(fetchMyLeaveBalances(balanceYear))}
                />
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                {mergedMyLeaveBalances.length === 0 ? (
                  <div className="sm:col-span-2 xl:col-span-4">
                    <EmptyState icon={CalendarDays} title="No leave balances yet" />
                  </div>
                ) : (
                  mergedMyLeaveBalances.map((b) => (
                    <Card key={b.id} className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-lg transition-shadow hover:shadow-xl">
                      <CardHeader>
                        <CardTitle className="text-lg">
                          {b.leave_types?.name ?? "Leave"}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold mb-2">
                          {Math.max(0, b.total_allocated + b.carried_forward - b.used)}
                        </div>
                        <p className="text-sm text-muted-foreground">days remaining</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {b.used} used of {b.total_allocated + b.carried_forward} allocated
                        </p>
                        {b.fromPolicy ? (
                          <p className="text-xs text-muted-foreground mt-2">
                            No balance record for {balanceYear} yet: your entitlement for this leave type.
                          </p>
                        ) : null}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>

              <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
                <CardHeader>
                  <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between rounded-xl border border-white/20 bg-white/40 p-4 backdrop-blur-sm">
                    <span className="text-sm font-medium">Total used</span>
                    <span className="text-xl font-bold text-red-600">{leaveBalance.totalUsed}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-white/20 bg-white/40 p-4 backdrop-blur-sm">
                    <span className="text-sm font-medium">Total remaining</span>
                    <span className="text-xl font-bold text-green-600">{leaveBalance.totalRemaining}</span>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={showNewRequestModal} onOpenChange={setShowNewRequestModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>New leave request</DialogTitle>
            <DialogDescription>
              Submit a leave request for yourself. Your manager or HR will review it.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="selfServiceLeaveType">Leave type *</Label>
              <Select
                value={newRequest.leaveTypeId}
                onValueChange={(v) => setNewRequest({ ...newRequest, leaveTypeId: v })}
                disabled={leaveTypesLoading}
              >
                <SelectTrigger id="selfServiceLeaveType">
                  <SelectValue placeholder="Select…" />
                </SelectTrigger>
                <SelectContent>
                  {leaveTypes.map((lt) => (
                    <SelectItem key={lt.id} value={String(lt.id)}>
                      {lt.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <LeaveDurationSelect
              id="selfServiceLeaveDuration"
              value={newRequest.halfDaySession}
              onChange={(halfDaySession) =>
                setNewRequest({
                  ...newRequest,
                  halfDaySession,
                  endDate: halfDayEndDate(halfDaySession, newRequest.startDate, newRequest.endDate),
                })
              }
            />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start *</Label>
                <Input
                  type="date"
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
                <Label>End *</Label>
                <Input
                  type="date"
                  value={newRequest.endDate}
                  min={newRequest.startDate}
                  disabled={Boolean(newRequest.halfDaySession)}
                  aria-describedby={newRequest.halfDaySession ? "selfServiceLeaveDuration-hint" : undefined}
                  onChange={(e) => setNewRequest({ ...newRequest, endDate: e.target.value })}
                />
              </div>
            </div>
            {newRequest.startDate && newRequest.endDate ? (
              <p className="text-sm text-muted-foreground">
                {newRequest.halfDaySession ? (
                  <>Duration: <strong>{halfDayLabel(newRequest.halfDaySession)}</strong></>
                ) : (
                  <>Calendar span: <strong>{calculateDays()}</strong> day(s)</>
                )}
              </p>
            ) : null}
            <div className="space-y-2">
              <Label>Reason *</Label>
              <Textarea
                rows={3}
                value={newRequest.reason}
                onChange={(e) => setNewRequest({ ...newRequest, reason: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewRequestModal(false)}>
              Cancel
            </Button>
            <Button
              className={themeClasses.primaryButton}
              disabled={isSubmittingLeave}
              onClick={() => void handleSubmitNewRequest()}
            >
              {isSubmittingLeave ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Submitting…
                </span>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Submit
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel this leave request?"
        description={
          cancelTarget
            ? `${cancelTarget.leave_types?.name ?? "Leave"}, ${formatDate(cancelTarget.start_date)} to ${formatDate(cancelTarget.end_date)}. This cannot be undone.`
            : ""
        }
        confirmLabel="Cancel request"
        cancelLabel="Keep request"
        onConfirm={() => void handleConfirmCancel()}
      />
    </div>
  );
}
