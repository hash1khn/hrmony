"use client";

import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ToastAction } from "@/components/ui/toast";
import { useToast } from "@/components/ui/use-toast";
import { ApiError, apiClient } from "@/lib/api";
import { useTheme } from "@/hooks/useTheme";
import type { Attendance, DecideOvertimeDto, OvertimeStatus } from "@/types/attendance.types";

export const OVERTIME_STATUSES = ["pending", "approved", "rejected"] as const satisfies readonly OvertimeStatus[];

export const OVERTIME_STATUS_LABELS: Record<OvertimeStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

const BADGE_COLORS: Record<OvertimeStatus, string> = {
  pending: "text-yellow-800",
  approved: "text-green-800",
  rejected: "text-red-800",
};

interface Props {
  record: Pick<Attendance, "id" | "overtime_minutes" | "overtime_status">;
  /** False on the viewer's own row: the API refuses self-decisions with 403. */
  canDecide: boolean;
  onDecided: () => void;
}

export function OvertimeCell({ record, canDecide, onDecided }: Props) {
  const { toast } = useToast();
  const { themeClasses } = useTheme();
  const [busy, setBusy] = useState(false);
  const minutes = record.overtime_minutes ?? 0;
  if (minutes <= 0) return <span className="text-sm">-</span>;

  const status = record.overtime_status;

  const decide = async (decision: DecideOvertimeDto["decision"]) => {
    setBusy(true);
    try {
      await apiClient.decideOvertime(record.id, { decision, overtime_minutes: minutes });
      toast({ title: `Overtime ${decision}.` });
      onDecided();
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 409) {
        toast({
          title: "Overtime changed",
          description: err.message,
          variant: "destructive",
          action: (
            <ToastAction altText="Refresh the attendance list" onClick={onDecided}>
              Refresh
            </ToastAction>
          ),
        });
      } else {
        toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to update overtime.", variant: "destructive" });
      }
      onDecided();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <span className="font-mono text-sm">{`${Math.floor(minutes / 60)}h ${minutes % 60}m`}</span>
        {status && (
          <Badge variant="outline" className={`border-transparent bg-transparent px-0 font-bold shadow-none hover:bg-transparent ${BADGE_COLORS[status]}`}>
            {OVERTIME_STATUS_LABELS[status]}
          </Badge>
        )}
      </div>
      {status === "pending" && canDecide && (
        <div className="flex gap-1">
          <Button type="button" size="sm" className={`h-6 px-2 text-xs ${themeClasses.primaryButton}`} disabled={busy} onClick={() => decide("approved")}>
            Approve
          </Button>
          <Button type="button" size="sm" variant="outline" className={`h-6 px-2 text-xs ${themeClasses.secondaryButton}`} disabled={busy} onClick={() => decide("rejected")}>
            Reject
          </Button>
        </div>
      )}
    </div>
  );
}
