"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle,
  CheckCircle2,
  Clock3,
  Download,
  Eye,
  Edit,
  Loader2,
  MoreHorizontal,
  Search,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useHrLeaves } from "@/hooks/useHrLeaves";
import type { HrLeaveRequestRow } from "@/types/leave.types";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchLeaveTypes } from "@/store/slices/leaveSlice";
import { downloadLeaveRequestRowCsv } from "@/lib/leaveCsvExport";
import { managerNotRequired, showDepartmentHead } from "@/lib/leaveStages";

export function TeamLeaveApprovalsPanel({ refreshSignal = 0, onDecided }: { refreshSignal?: number; onDecided?: () => void }) {
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const leaveTypes = useAppSelector((s) => s.leave.leaveTypes) ?? [];
  const leaveTypesLoading = useAppSelector((s) => s.leave.isLoading);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [page, setPage] = useState(1);
  const [approvalComment, setApprovalComment] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<HrLeaveRequestRow | null>(null);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [detailRequest, setDetailRequest] = useState<HrLeaveRequestRow | null>(null);
  const [editState, setEditState] = useState<{
    request: HrLeaveRequestRow;
    start_date: string;
    end_date: string;
    leave_type_id: string;
    reason: string;
  } | null>(null);
  const [editSaving, setEditSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  React.useEffect(() => {
    dispatch(fetchLeaveTypes());
  }, [dispatch]);

  const leaveQuery = useMemo(() => {
    const q: {
      status?: "pending" | "approved" | "rejected";
      page: number;
      limit: number;
    } = { page, limit: 100 };
    if (selectedStatus && selectedStatus !== "All") {
      const map: Record<string, "pending" | "approved" | "rejected"> = {
        Pending: "pending",
        Approved: "approved",
        Rejected: "rejected",
      };
      const s = map[selectedStatus];
      if (s) q.status = s;
    }
    return q;
  }, [page, selectedStatus]);

  const { rows, pagination, isLoading, error, refetch } = useHrLeaves(leaveQuery);

  React.useEffect(() => {
    if (refreshSignal > 0) void refetch();
  }, [refreshSignal, refetch]);

  React.useEffect(() => {
    setPage(1);
  }, [selectedStatus]);

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      return (
        r.name.toLowerCase().includes(q) ||
        r.contact.toLowerCase().includes(q) ||
        r.employeeId.toLowerCase().includes(q) ||
        r.leaveType.toLowerCase().includes(q)
      );
    });
  }, [rows, searchTerm]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Pending":
        return (
          <Badge variant="outline" className="border-transparent bg-transparent font-bold text-yellow-800 shadow-none hover:bg-transparent">
            <Clock3 className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case "Approved":
        return (
          <Badge variant="outline" className="border-transparent bg-transparent font-bold text-green-800 shadow-none hover:bg-transparent">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        );
      case "Rejected":
        return (
          <Badge variant="outline" className="border-transparent bg-transparent font-bold text-red-800 shadow-none hover:bg-transparent">
            <X className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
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
      onDecided?.();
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
      onDecided?.();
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

  const handleCancel = async (request: HrLeaveRequestRow) => {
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

  const submitEdit = async () => {
    if (!editState) return;
    const ltid = Number(editState.leave_type_id);
    if (!editState.start_date || !editState.end_date || Number.isNaN(ltid) || ltid <= 0) {
      toast({
        title: "Validation",
        description: "Start date, end date, and leave type are required.",
        variant: "destructive",
      });
      return;
    }
    try {
      setEditSaving(true);
      await apiClient.updatePendingLeave(editState.request.id, {
        start_date: editState.start_date,
        end_date: editState.end_date,
        leave_type_id: ltid,
        reason: editState.reason.trim() || undefined,
      });
      toast({ title: "Updated", description: "Pending leave was updated." });
      setEditState(null);
      await refetch();
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Update failed",
        description: e instanceof Error ? e.message : "Could not update leave.",
      });
    } finally {
      setEditSaving(false);
    }
  };

  const statuses = ["All", "Pending", "Approved", "Rejected"];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Team leave approvals</CardTitle>
          <CardDescription>
            Pending and past requests for people who report to you. Approve or reject pending requests; you can update or cancel while a request is still pending.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Search by name, type, or employee ref…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              className="rounded-md border border-input bg-background px-3 py-2 text-sm min-w-[140px]"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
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
                Showing {filteredRows.length} row{filteredRows.length === 1 ? "" : "s"} (search) ·{" "}
                {pagination?.total ?? rows.length} total matching
              </>
            )}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Leave</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!isLoading && filteredRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    No team leave requests found.
                  </TableCell>
                </TableRow>
              ) : null}
              {filteredRows.map((request) => (
                <TableRow key={request.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={request.avatar} />
                        <AvatarFallback className="text-xs">
                          {request.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{request.name}</div>
                        <div className="text-sm text-muted-foreground">{request.department}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{request.leaveType}</div>
                    <div className="text-sm text-muted-foreground line-clamp-2">{request.reason}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-mono text-sm">{request.startDate}</div>
                    <div className="font-mono text-sm text-muted-foreground">to {request.endDate}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <CalendarDays className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{request.halfDaySession ? request.durationLabel : request.totalDays}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      {getStatusBadge(request.status)}
                      {request.statusRaw === "pending" && (
                        <div className="flex gap-1 flex-wrap">
                          <Badge
                            variant="outline"
                            className={`text-[10px] px-1.5 py-0 ${
                              request.approvedByManager
                                ? "border-green-500 text-green-700 bg-green-50"
                                : managerNotRequired(request)
                                  ? "border-gray-300 text-gray-500 bg-gray-50"
                                  : "border-yellow-400 text-yellow-700 bg-yellow-50"
                            }`}
                          >
                            {request.approvedByManager
                              ? "Mgr ✓ You approved"
                              : managerNotRequired(request)
                                ? "Mgr not required"
                                : "Mgr … Awaiting you"}
                          </Badge>
                          {showDepartmentHead(request) && (
                            <Badge
                              variant="outline"
                              className={`text-[10px] px-1.5 py-0 ${
                                request.approvedByDepartmentHead
                                  ? "border-green-500 text-green-700 bg-green-50"
                                  : "border-gray-300 text-gray-500 bg-gray-50"
                              }`}
                            >
                              Dept head {request.approvedByDepartmentHead ? "✓" : "…"}
                            </Badge>
                          )}
                          <Badge
                            variant="outline"
                            className={`text-[10px] px-1.5 py-0 ${
                              request.approvedByHr
                                ? "border-green-500 text-green-700 bg-green-50"
                                : "border-gray-300 text-gray-500 bg-gray-50"
                            }`}
                          >
                            {request.approvedByHr ? "HR ✓" : "HR …"}
                          </Badge>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      {request.statusRaw === "pending" ? (
                        <>
                          {request.pendingStages.includes("manager") ? (
                            <>
                              <Button
                                size="sm"
                                className="bg-primary text-primary-foreground"
                                disabled={actionLoading}
                                title="Approve this request"
                                onClick={() => {
                                  setSelectedRequest(request);
                                  setShowApprovalModal(true);
                                }}
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                disabled={actionLoading}
                                title="Reject this request"
                                onClick={() => {
                                  setSelectedRequest(request);
                                  setShowRejectionModal(true);
                                }}
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled
                              title="Nothing for you to decide on this request"
                              className="opacity-50 cursor-not-allowed"
                            >
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={actionLoading}
                            onClick={() => void handleCancel(request)}
                            title="Cancel pending request"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      ) : null}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => setDetailRequest(request)}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            View details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            disabled={request.statusRaw !== "pending"}
                            onClick={() =>
                              setEditState({
                                request,
                                start_date: request.startDate,
                                end_date: request.endDate,
                                leave_type_id: String(request.leaveTypeId),
                                reason: request.reason === "—" ? "" : request.reason,
                              })
                            }
                          >
                            <Edit className="mr-2 h-4 w-4" />
                            Edit request
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => downloadLeaveRequestRowCsv(request)}>
                            <Download className="mr-2 h-4 w-4" />
                            Export row (CSV)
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
            <div className="flex items-center justify-end gap-2 border-t p-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!pagination.hasPrev || isLoading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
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
              </Button>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Dialog open={!!detailRequest} onOpenChange={(o) => !o && setDetailRequest(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Leave request details</DialogTitle>
            <DialogDescription>Read-only view of this application.</DialogDescription>
          </DialogHeader>
          {detailRequest ? (
            <div className="grid gap-2 text-sm">
              <p>
                <span className="text-muted-foreground">Employee:</span> {detailRequest.name}
              </p>
              <p>
                <span className="text-muted-foreground">Ref:</span> {detailRequest.employeeId}
              </p>
              <p>
                <span className="text-muted-foreground">Department:</span> {detailRequest.department}
              </p>
              <p>
                <span className="text-muted-foreground">Manager:</span> {detailRequest.manager}
              </p>
              <p>
                <span className="text-muted-foreground">Leave type:</span> {detailRequest.leaveType}
              </p>
              <p>
                <span className="text-muted-foreground">Dates:</span> {detailRequest.startDate} →{" "}
                {detailRequest.endDate} ({detailRequest.durationLabel})
              </p>
              <p>
                <span className="text-muted-foreground">Status:</span> {detailRequest.status}
              </p>
              <p>
                <span className="text-muted-foreground">Submitted:</span> {detailRequest.submittedDate}
              </p>
              <p>
                <span className="text-muted-foreground">Reason:</span> {detailRequest.reason}
              </p>
              {detailRequest.statusRaw === "pending" && (
                <div className="mt-2 rounded-md border p-3 bg-muted/40">
                  <p className="font-medium mb-2">Approval chain</p>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Manager</span>
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          detailRequest.approvedByManager
                            ? "border-green-500 text-green-700 bg-green-50"
                            : managerNotRequired(detailRequest)
                              ? "border-gray-300 text-gray-500 bg-gray-50"
                              : "border-yellow-400 text-yellow-700 bg-yellow-50"
                        }`}
                      >
                        {detailRequest.approvedByManager
                          ? "✓ Approved (you)"
                          : managerNotRequired(detailRequest)
                            ? "Not required"
                            : "… Pending your approval"}
                      </Badge>
                    </div>
                    {showDepartmentHead(detailRequest) && (
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Department head</span>
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            detailRequest.approvedByDepartmentHead
                              ? "border-green-500 text-green-700 bg-green-50"
                              : "border-gray-300 text-gray-500 bg-gray-50"
                          }`}
                        >
                          {detailRequest.approvedByDepartmentHead ? "✓ Approved" : "… Awaiting"}
                        </Badge>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">HR / Admin</span>
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          detailRequest.approvedByHr
                            ? "border-green-500 text-green-700 bg-green-50"
                            : "border-gray-300 text-gray-500 bg-gray-50"
                        }`}
                      >
                        {detailRequest.approvedByHr ? "✓ Approved" : "… Awaiting"}
                      </Badge>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailRequest(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editState} onOpenChange={(o) => !o && !editSaving && setEditState(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit pending leave</DialogTitle>
            <DialogDescription>
              Updates reset the approval workflow for this request. Only pending requests can be edited.
            </DialogDescription>
          </DialogHeader>
          {editState ? (
            <div className="grid gap-3 py-2">
              <div className="grid gap-2">
                <Label>Leave type</Label>
                <Select
                  value={editState.leave_type_id || "none"}
                  onValueChange={(v) =>
                    setEditState((s) => (s ? { ...s, leave_type_id: v === "none" ? "" : v } : s))
                  }
                  disabled={leaveTypesLoading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Select…</SelectItem>
                    {leaveTypes.map((lt) => (
                      <SelectItem key={lt.id} value={String(lt.id)}>
                        {lt.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label>Start</Label>
                  <Input
                    type="date"
                    value={editState.start_date}
                    onChange={(e) =>
                      setEditState((s) => (s ? { ...s, start_date: e.target.value } : s))
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label>End</Label>
                  <Input
                    type="date"
                    value={editState.end_date}
                    onChange={(e) =>
                      setEditState((s) => (s ? { ...s, end_date: e.target.value } : s))
                    }
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Reason</Label>
                <Textarea
                  rows={3}
                  value={editState.reason}
                  onChange={(e) =>
                    setEditState((s) => (s ? { ...s, reason: e.target.value } : s))
                  }
                />
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" disabled={editSaving} onClick={() => setEditState(null)}>
              Cancel
            </Button>
            <Button disabled={editSaving} onClick={() => void submitEdit()}>
              {editSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {showApprovalModal && selectedRequest ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="mx-4 w-full max-w-md">
            <CardHeader>
              <CardTitle>Approve leave</CardTitle>
              <CardDescription>For {selectedRequest.name}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-md border p-3 bg-muted/40 text-sm space-y-1.5">
                <p className="font-medium">Approval chain</p>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Manager (you)</span>
                  <Badge variant="outline" className="text-xs border-yellow-400 text-yellow-700 bg-yellow-50">
                    … Pending — approving now
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">HR / Admin</span>
                  <Badge variant="outline" className="text-xs border-gray-300 text-gray-500 bg-gray-50">
                    … Awaiting after you
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground pt-1">
                  After you approve, HR/Admin must give final approval before the leave is confirmed.
                </p>
              </div>
              <Textarea
                placeholder="Optional comment…"
                value={approvalComment}
                onChange={(e) => setApprovalComment(e.target.value)}
                rows={2}
              />
              <div className="flex justify-end gap-2">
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
                <Button disabled={actionLoading} onClick={() => void submitApprove()}>
                  {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Approve"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {showRejectionModal && selectedRequest ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="mx-4 w-full max-w-md">
            <CardHeader>
              <CardTitle>Reject leave</CardTitle>
              <CardDescription>For {selectedRequest.name}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Reason for rejection…"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={3}
              />
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  disabled={actionLoading}
                  onClick={() => {
                    setShowRejectionModal(false);
                    setSelectedRequest(null);
                    setRejectionReason("");
                  }}
                >
                  Cancel
                </Button>
                <Button variant="destructive" disabled={actionLoading} onClick={() => void submitReject()}>
                  {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Reject"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
