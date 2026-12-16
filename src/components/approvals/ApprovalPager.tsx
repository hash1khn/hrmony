import React from "react";
import { Button } from "@/components/ui/button";
import type { LeaveListPaginationMeta } from "@/types/leave.types";

interface ApprovalPagerProps {
  pagination: LeaveListPaginationMeta;
  page: number;
  loading: boolean;
  setPage: (page: number) => void;
}

export function ApprovalPager({ pagination: p, page, loading, setPage }: ApprovalPagerProps) {
  return (
    <div className="flex items-center justify-end gap-3 pt-4">
      <Button variant="outline" size="sm" disabled={!p.hasPrev || loading} onClick={() => setPage(page - 1)}>
        Previous
      </Button>
      <span className="text-sm text-foreground/70">Page {p.page} of {Math.max(p.pages, 1)}</span>
      <Button variant="outline" size="sm" disabled={!p.hasNext || loading} onClick={() => setPage(page + 1)}>
        Next
      </Button>
    </div>
  );
}
