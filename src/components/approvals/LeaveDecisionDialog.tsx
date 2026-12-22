"use client";

import React, { useEffect, useState } from "react";
import { Check, CheckCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import { useSubmitLock } from "@/hooks/useSubmitLock";
import { personName } from "@/lib/approvals";
import { formatDateOnly } from "@/lib/dateUtils";
import type { ApprovalItem, LeaveApprovalDetails } from "@/types/approval.types";

const COMMENT_MAX = 500;

export type LeaveDecision = { kind: "approve" | "reject"; item: ApprovalItem<LeaveApprovalDetails> };

interface LeaveDecisionDialogProps {
  decision: LeaveDecision | null;
  onClose: () => void;
  onDone: () => void | Promise<void>;
}

export function LeaveDecisionDialog({ decision, onClose, onDone }: LeaveDecisionDialogProps) {
  const { toast } = useToast();
  const [comment, setComment] = useState("");
  const submitLock = useSubmitLock();
  const submitting = submitLock.pending;

  useEffect(() => {
    setComment("");
  }, [decision]);

  const confirm = async () => {
    if (!decision) return;
    const approving = decision.kind === "approve";
    try {
      const res = await apiClient.approveLeave(decision.item.id, {
        status: approving ? "approved" : "rejected",
        comments: comment.trim() || undefined,
      });
      toast({ title: "Leave updated", description: res.message || "Done." });
      onClose();
    } catch (e) {
      toast({
        variant: "destructive",
        title: approving ? "Approval failed" : "Rejection failed",
        description: e instanceof Error ? e.message : "The action could not be completed.",
      });
    }
    await onDone();
  };

  const details = decision?.item.details;

  return (
    <Dialog open={!!decision} onOpenChange={(open) => { if (!open && !submitting) onClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {decision?.kind === "reject" ? <X className="w-5 h-5 text-destructive" /> : <CheckCircle className="w-5 h-5 text-chart-2" />}
            {decision?.kind === "reject" ? "Reject leave" : "Approve leave"}
          </DialogTitle>
          <DialogDescription>Add an optional comment for the record.</DialogDescription>
        </DialogHeader>
        {decision && details && (
          <div className="space-y-4">
            <div className="p-4 bg-muted/50 rounded-lg space-y-1 text-sm">
              <p><strong>Employee:</strong> {personName(decision.item.requested_by)}</p>
              <p><strong>Leave type:</strong> {details.leave_type ?? "-"}</p>
              <p><strong>Dates:</strong> {formatDateOnly(details.start_date)} - {formatDateOnly(details.end_date)}</p>
            </div>
            <div className="space-y-1">
              <Textarea
                aria-label="Comment"
                placeholder="Comment (optional)"
                maxLength={COMMENT_MAX}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                disabled={submitting}
              />
              <p className="text-xs text-foreground/70 text-right">{comment.length}/{COMMENT_MAX}</p>
            </div>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          {decision?.kind === "reject" ? (
            <Button variant="destructive" onClick={() => void submitLock.run(confirm)} disabled={submitting}>
              <X className="w-4 h-4 mr-2" />
              {submitting ? "Rejecting..." : "Confirm rejection"}
            </Button>
          ) : (
            <Button onClick={() => void submitLock.run(confirm)} disabled={submitting} className="bg-chart-2 text-primary-foreground hover:bg-chart-2/90">
              <Check className="w-4 h-4 mr-2" />
              {submitting ? "Working..." : "Confirm approval"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
