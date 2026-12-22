import { useCallback, useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import type { ApprovalItem, ApprovalStageFilter, ApprovalType } from "@/types/approval.types";
import type { LeaveListPaginationMeta } from "@/types/leave.types";

export function useApprovalList<D>(type: ApprovalType, stage?: ApprovalStageFilter, pageSize = 20) {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<ApprovalItem<D>[]>([]);
  const [pagination, setPagination] = useState<LeaveListPaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.getApprovals<D>(type, page, pageSize, stage);
      const data = res.data;
      if (!data) throw new Error("Could not load approvals.");
      if (data.items.length === 0 && page > 1) {
        setPage(Math.max(1, data.pagination.pages));
        return;
      }
      setItems(data.items);
      setPagination(data.pagination);
    } catch (e) {
      setPagination(null);
      setError(e instanceof Error ? e.message : "Could not load approvals.");
    } finally {
      setLoading(false);
    }
  }, [type, stage, page, pageSize]);

  useEffect(() => {
    load();
  }, [load]);

  return { items, pagination, loading, error, page, setPage, reload: load };
}
