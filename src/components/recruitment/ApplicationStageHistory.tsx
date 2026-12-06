"use client";

import { useEffect, useState } from "react";
import { ArrowRight, History } from "lucide-react";
import { apiClient } from "@/lib/api";
import {
  APPLICATION_STATUS_LABELS,
  ApplicationStatusHistoryEntry,
} from "@/types/job.types";

interface ApplicationStageHistoryProps {
  jobId: number;
  applicationId: number;
}

export default function ApplicationStageHistory({
  jobId,
  applicationId,
}: ApplicationStageHistoryProps) {
  const [entries, setEntries] = useState<ApplicationStatusHistoryEntry[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setEntries(null);
    setFailed(false);
    apiClient
      .getApplicationStatusHistory(jobId, applicationId)
      .then((res) => {
        if (!cancelled) setEntries(res.data ?? []);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [jobId, applicationId]);

  return (
    <div>
      <p className="text-sm font-semibold mb-2 flex items-center gap-2">
        <History className="w-4 h-4 text-primary" /> Stage history
      </p>
      {failed ? (
        <p className="text-sm text-destructive">Could not load stage history</p>
      ) : entries === null ? (
        <p className="text-sm text-muted-foreground">Loading stage history...</p>
      ) : entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">No stage changes yet</p>
      ) : (
        <ul className="space-y-2">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="flex flex-wrap items-center gap-2 p-2 rounded-md border bg-muted/30 text-sm"
            >
              <span className="font-medium">
                {APPLICATION_STATUS_LABELS[entry.from_status] ?? entry.from_status}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="font-medium">
                {APPLICATION_STATUS_LABELS[entry.to_status] ?? entry.to_status}
              </span>
              <span className="text-muted-foreground ml-auto">
                {entry.changed_by_user
                  ? [entry.changed_by_user.first_name, entry.changed_by_user.last_name]
                      .filter(Boolean)
                      .join(" ") || `User #${entry.changed_by_user.id}`
                  : "System"}
                {" · "}
                {new Date(entry.created_at).toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
