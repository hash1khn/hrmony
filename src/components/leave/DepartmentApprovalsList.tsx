"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LeaveDecisionDialog, type LeaveDecision } from "@/components/approvals/LeaveDecisionDialog";
import { StageBadge } from "@/components/approvals/StageBadge";
import { ApprovalPager } from "@/components/approvals/ApprovalPager";
import { useApprovalList } from "@/hooks/useApprovalList";
import { personName } from "@/lib/approvals";
import { formatDateOnly } from "@/lib/dateUtils";
import type { LeaveApprovalDetails } from "@/types/approval.types";

export function DepartmentApprovalsList({ onDecided, refreshSignal = 0 }: { onDecided?: () => void; refreshSignal?: number }) {
  const { items, pagination, loading, error, page, setPage, reload: load } = useApprovalList<LeaveApprovalDetails>("leave", "department_head", 10);
  const [decision, setDecision] = useState<LeaveDecision | null>(null);

  const seenSignal = useRef(refreshSignal);
  useEffect(() => {
    if (refreshSignal === seenSignal.current) return;
    seenSignal.current = refreshSignal;
    void load();
  }, [refreshSignal, load]);

  useEffect(() => {
    if (decision && !items.some((item) => item.id === decision.item.id)) setDecision(null);
  }, [decision, items]);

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
                      <StageBadge key={s.stage} stage={s} className="text-[12px]" />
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
              <ApprovalPager pagination={pagination} page={page} loading={loading} setPage={setPage} />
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
