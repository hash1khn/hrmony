"use client";

import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import type { Attendance } from "@/types/attendance.types";

const BADGES = {
  pending: { label: "Pending", variant: "secondary" },
  approved: { label: "Approved", variant: "default" },
  rejected: { label: "Rejected", variant: "destructive" },
} as const;

interface Props {
  record: Pick<Attendance, "id" | "overtime_minutes" | "overtime_status">;
  onDecided: () => void;
}

export function OvertimeCell({ record, onDecided }: Props) {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const minutes = record.overtime_minutes ?? 0;
  if (minutes <= 0) return <span className="text-sm">-</span>;

  const badge = record.overtime_status ? BADGES[record.overtime_status] : null;

  const decide = async (decision: "approved" | "rejected") => {
    setBusy(true);
    try {
      await apiClient.decideOvertime(record.id, { decision });
      toast({ title: `Overtime ${decision}.` });
      onDecided();
    } catch (err: unknown) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to update overtime.", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <span className="font-mono text-sm">{`${Math.floor(minutes / 60)}h ${minutes % 60}m`}</span>
        {badge && <Badge variant={badge.variant} className="text-xs">{badge.label}</Badge>}
      </div>
      {record.overtime_status === "pending" && (
        <div className="flex gap-1">
          <Button type="button" size="sm" className="h-6 px-2 text-xs" disabled={busy} onClick={() => decide("approved")}>
            Approve
          </Button>
          <Button type="button" size="sm" variant="outline" className="h-6 px-2 text-xs" disabled={busy} onClick={() => decide("rejected")}>
            Reject
          </Button>
        </div>
      )}
    </div>
  );
}
