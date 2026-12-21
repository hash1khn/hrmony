"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, User, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { useHrLeaves } from "@/hooks/useHrLeaves";
import { useAppDispatch } from "@/store/hooks";
import { approveLeaveRequest } from "@/store/slices/leaveSlice";
import { useToast } from "@/components/ui/use-toast";

const LeaveManagement = () => {
  const dispatch = useAppDispatch();
  const { toast } = useToast();

  // Track per-leave loading state to disable buttons during in-flight requests
  const [processingIds, setProcessingIds] = useState<Set<number>>(new Set());

  // Fetch pending leave requests using the existing hook
  const { rows: pendingLeaves, pagination, isLoading, error, refetch } = useHrLeaves({
    status: "pending",
    limit: 10,
    page: 1,
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Pending":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-yellow-800 shadow-none hover:bg-transparent"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case "Approved":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-green-800 shadow-none hover:bg-transparent"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case "Rejected":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-red-800 shadow-none hover:bg-transparent"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const handleAction = async (id: number, action: "approved" | "rejected") => {
    setProcessingIds((prev) => new Set(prev).add(id));
    try {
      const result = await dispatch(approveLeaveRequest({ id, status: action }));
      if (approveLeaveRequest.rejected.match(result)) {
        const errMsg =
          typeof result.payload === "string"
            ? result.payload
            : "Failed to update leave request";
        toast({
          title: "Error",
          description: errMsg,
          variant: "destructive",
        });
      } else {
        toast({
          title: action === "approved" ? "Leave Approved" : "Leave Rejected",
          description:
            action === "approved"
              ? "The leave request has been approved."
              : "The leave request has been rejected.",
        });
        refetch();
      }
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to update leave request",
        variant: "destructive",
      });
    } finally {
      setProcessingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Pending Approvals - Compact */}
      <Card className="frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <AlertTriangle className="w-4 h-4" />
            Pending Leave Approvals
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {isLoading ? (
            <div className="py-8 text-center text-gray-400">Loading…</div>
          ) : error ? (
            <div className="py-8 text-center text-red-500 text-sm">{error}</div>
          ) : pendingLeaves.length === 0 ? (
            <div className="py-8 text-center text-gray-400 text-sm">No pending leave requests</div>
          ) : (
            <div className="space-y-2">
              {pendingLeaves.slice(0, 3).map((leave) => {
                const isProcessing = processingIds.has(leave.id);
                return (
                  <div key={leave.id} className="p-3 border-l-4 border-l-[hsl(var(--theme-primary))] bg-[hsl(var(--theme-primary))]/5 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <User className="w-3 h-3 text-gray-600 shrink-0" />
                          <span className="font-medium text-sm text-gray-900">{leave.name}</span>
                          <Badge variant="outline" className="text-xs">{leave.department}</Badge>
                          {leave.approvedByManager && (
                            <Badge className="text-xs bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100">
                              <CheckCircle className="w-2.5 h-2.5 mr-1" />
                              Mgr ✓
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-gray-600 mb-1">
                          {leave.leaveType} • {leave.durationLabel} • {leave.startDate}
                        </div>
                        <p className="text-xs text-gray-500 truncate">{leave.reason}</p>
                      </div>
                      <div className="flex flex-col gap-1 ml-3 items-end">
                        {getStatusBadge(leave.status)}
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            className="bg-[hsl(var(--theme-primary))] hover:bg-[hsl(var(--theme-secondary))] text-xs px-2 py-1 h-6"
                            disabled={isProcessing}
                            aria-label={`Approve leave for ${leave.name}`}
                            onClick={() => handleAction(leave.id, "approved")}
                          >
                            <CheckCircle className="w-3 h-3" aria-hidden="true" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="text-xs px-2 py-1 h-6"
                            disabled={isProcessing}
                            aria-label={`Reject leave for ${leave.name}`}
                            onClick={() => handleAction(leave.id, "rejected")}
                          >
                            <XCircle className="w-3 h-3" aria-hidden="true" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div className="text-center pt-2">
                <Button asChild variant="outline" size="sm" className="text-xs">
                  <Link href="/hr-manager/leave-requests?tab=team-requests&status=Pending">
                    View All ({pagination?.total ?? pendingLeaves.length})
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default LeaveManagement;
