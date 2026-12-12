"use client";

import React from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { personName, stageLabel } from "@/lib/approvals";
import type { ApprovalHistoryEntry } from "@/types/approval.types";

const EVENT_LABELS: Record<ApprovalHistoryEntry["event"], string> = {
  created: "Created",
  requested: "Requested",
  approved: "Approved",
  rejected: "Rejected",
  reset: "Approvals reset",
};

interface ApprovalHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  history: ApprovalHistoryEntry[];
}

export default function ApprovalHistoryDialog({ open, onOpenChange, title, history }: ApprovalHistoryDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Approval history</DialogTitle>
          <DialogDescription>{title}</DialogDescription>
        </DialogHeader>
        <ol className="space-y-3 max-h-[60vh] overflow-y-auto">
          {history.map((entry, index) => (
            <li key={`${entry.event}-${entry.at}-${index}`} className="rounded-lg bg-muted/50 p-3 text-sm space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">
                  {EVENT_LABELS[entry.event] ?? entry.event}
                  {entry.stage ? ` (${stageLabel(entry.stage)})` : ""}
                </span>
                <span className="text-foreground/70">{entry.at ? new Date(entry.at).toLocaleString("en-US") : "Not recorded"}</span>
              </div>
              <p className="text-foreground/70">{entry.actor ? `By ${personName(entry.actor)}` : 'Actor not recorded'}</p>
              {entry.comments && <p>{entry.comments}</p>}
            </li>
          ))}
        </ol>
      </DialogContent>
    </Dialog>
  );
}
