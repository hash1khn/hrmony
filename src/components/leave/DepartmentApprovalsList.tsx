"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import { personName, stageLabel } from "@/lib/approvals";
import { formatDateOnly } from "@/lib/dateUtils";
import type { ApprovalItem, LeaveApprovalDetails } from "@/types/approval.types";

type LeaveItem = ApprovalItem<LeaveApprovalDetails>;

const LIST_LIMIT = 50;
const COMMENT_MAX = 500;

export function DepartmentApprovalsList() {
  const { toast } = useToast();
  const [items, setItems] = useState<LeaveItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [decision, setDecision] = useState<{ kind: "approve" | "reject"; item: LeaveItem } | null>(null);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.getApprovals<LeaveApprovalDetails>("leave", 1, LIST_LIMIT);
      if (!res.data) throw new Error("Could not load department approvals.");
      setItems(res.data.items.filter((i) => i.my_stages.includes("department_head")));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load department approvals.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const confirm = async () => {
    if (!decision) return;
    const approving = decision.kind === "approve";
    try {
      setSubmitting(true);
      const res = await apiClient.approveLeave(decision.item.id, {
        status: approving ? "approved" : "rejected",
        comments: comment.trim() || undefined,
      });
      toast({ title: "Leave updated", description: res.message || "Done." });
      setDecision(null);
      setComment("");
    } catch (e) {
      toast({
        variant: "destructive",
        title: approving ? "Approval failed" : "Rejection failed",
        description: e instanceof Error ? e.message : "The action could not be completed.",
      });
    } finally {
      setSubmitting(false);
    }
    await load();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Department approvals</CardTitle>
        <CardDescription>Leave requests from your department waiting for your decision as department head.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {error ? (
          <div className="flex items-center justify-between gap-4 text-sm text-destructive" role="alert">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={() => void load()}>
              Retry
            </Button>
          </div>
        ) : loading && items.length === 0 ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading…
          </p>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No department approvals waiting for you.</p>
        ) : (
          items.map((item) => (
            <div key={item.id} className="flex flex-col gap-2 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1 text-sm">
                <p className="font-medium">{personName(item.requested_by)}</p>
                <p className="text-muted-foreground">
                  {item.details.leave_type ?? "-"} · {formatDateOnly(item.details.start_date)} - {formatDateOnly(item.details.end_date)}
                </p>
                <div className="flex flex-wrap gap-1">
                  {item.stages.map((s) => (
                    <Badge key={s.stage} variant="outline" className="text-[10px]">
                      {stageLabel(s.stage)}: {s.status}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => {
                    setComment("");
                    setDecision({ kind: "approve", item });
                  }}
                >
                  <Check className="mr-1 h-4 w-4" />
                  Approve
                </Button>
                {item.can_reject && (
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      setComment("");
                      setDecision({ kind: "reject", item });
                    }}
                  >
                    <X className="mr-1 h-4 w-4" />
                    Reject
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </CardContent>

      <Dialog open={!!decision} onOpenChange={(open) => { if (!open && !submitting) setDecision(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{decision?.kind === "reject" ? "Reject leave" : "Approve leave"}</DialogTitle>
            <DialogDescription>
              {decision ? `For ${personName(decision.item.requested_by)}. ` : ""}Add an optional comment for the record.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1">
            <Textarea
              aria-label="Comment"
              placeholder="Comment (optional)"
              maxLength={COMMENT_MAX}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              disabled={submitting}
            />
            <p className="text-right text-xs text-muted-foreground">{comment.length}/{COMMENT_MAX}</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDecision(null)} disabled={submitting}>
              Cancel
            </Button>
            <Button
              variant={decision?.kind === "reject" ? "destructive" : "default"}
              onClick={() => void confirm()}
              disabled={submitting}
            >
              {submitting ? "Working..." : decision?.kind === "reject" ? "Confirm rejection" : "Confirm approval"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
