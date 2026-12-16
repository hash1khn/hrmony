"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LeaveDecisionDialog, type LeaveDecision } from "@/components/approvals/LeaveDecisionDialog";
import { StageBadge } from "@/components/approvals/StageBadge";
import { apiClient } from "@/lib/api";
import { personName } from "@/lib/approvals";
import { formatDateOnly } from "@/lib/dateUtils";
import type { ApprovalItem, LeaveApprovalDetails } from "@/types/approval.types";
import type { LeaveListPaginationMeta } from "@/types/leave.types";

type LeaveItem = ApprovalItem<LeaveApprovalDetails>;

const PAGE_SIZE = 10;

export function DepartmentApprovalsList({ onDecided }: { onDecided?: () => void }) {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<LeaveItem[]>([]);
  const [pagination, setPagination] = useState<LeaveListPaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [decision, setDecision] = useState<LeaveDecision | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.getApprovals<LeaveApprovalDetails>("leave", page, PAGE_SIZE, "department_head");
      const data = res.data;
      if (!data) throw new Error("Could not load department approvals.");
      if (data.items.length === 0 && page > 1) {
        setPage(Math.max(1, data.pagination.pages));
        return;
      }
      setItems(data.items);
      setPagination(data.pagination);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load department approvals.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!error && items.length === 0) return null;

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
        ) : (
          <>
            {items.map((item) => (
              <div key={item.id} className="flex flex-col gap-2 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1 text-sm">
                  <p className="font-medium">{personName(item.requested_by)}</p>
                  <p className="text-muted-foreground">
                    {item.details.leave_type ?? "-"} · {formatDateOnly(item.details.start_date)} - {formatDateOnly(item.details.end_date)}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {item.stages.map((s) => (
                      <StageBadge key={s.stage} stage={s} className="text-[10px]" />
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => setDecision({ kind: "approve", item })}>
                    <Check className="mr-1 h-4 w-4" />
                    Approve
                  </Button>
                  {item.can_reject && (
                    <Button size="sm" variant="destructive" onClick={() => setDecision({ kind: "reject", item })}>
                      <X className="mr-1 h-4 w-4" />
                      Reject
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {pagination && pagination.pages > 1 && (
              <div className="flex items-center justify-end gap-3 pt-2">
                <Button variant="outline" size="sm" disabled={!pagination.hasPrev || loading} onClick={() => setPage(page - 1)}>
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">Page {pagination.page} of {pagination.pages}</span>
                <Button variant="outline" size="sm" disabled={!pagination.hasNext || loading} onClick={() => setPage(page + 1)}>
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </CardContent>

      <LeaveDecisionDialog
        decision={decision}
        onClose={() => setDecision(null)}
        onDone={async () => {
          await load();
          onDecided?.();
        }}
      />
    </Card>
  );
}
