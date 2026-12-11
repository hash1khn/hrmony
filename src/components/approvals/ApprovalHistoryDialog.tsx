"use client";

import React from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { ApprovalHistoryEntry, ApprovalPerson } from "@/types/approval.types";

const EVENT_LABELS: Record<ApprovalHistoryEntry["event"], string> = {
  created: "Created",
  requested: "Requested",
  approved: "Approved",
  rejected: "Rejected",
  reset: "Approvals reset",
};

export const personName = (p: ApprovalPerson | null | undefined): string =>
  p ? [p.first_name, p.last_name].filter(Boolean).join(" ") || "Not recorded" : "Not recorded";

interface ApprovalHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  history: ApprovalHistoryEntry[];
}

export default function ApprovalHistoryDialog({ open, onOpenChange, title, history }: ApprovalHistoryDialogProps) {
  const entries = [...history].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Approval history</DialogTitle>
          <DialogDescription>{title}</DialogDescription>
        </DialogHeader>
        <ol className="space-y-3 max-h-[60vh] overflow-y-auto">
          {entries.map((entry, index) => (
            <li key={`${entry.event}-${entry.at}-${index}`} className="rounded-lg bg-muted/50 p-3 text-sm space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">
                  {EVENT_LABELS[entry.event] ?? entry.event}
                  {entry.stage ? ` (${entry.stage})` : ""}
                </span>
                <span className="text-foreground/70">{new Date(entry.at).toLocaleString("en-US")}</span>
              </div>
              <p className="text-foreground/70">By {personName(entry.actor)}</p>
              {entry.comments && <p>{entry.comments}</p>}
            </li>
          ))}
        </ol>
      </DialogContent>
    </Dialog>
  );
}
