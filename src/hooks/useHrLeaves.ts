import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { apiClient } from "@/lib/api";
import {
  leaveDurationLabel,
  leaveRowDays,
  parseHalfDaySession,
} from "@/lib/leaveHalfDay";
import type {
  HrLeaveRequestRow,
  LeaveApplicationStatusApi,
  LeaveListQueryParams,
  LeaveListPaginationMeta,
} from "@/types/leave.types";

function statusLabel(
  raw: string | undefined | null
): HrLeaveRequestRow["status"] {
  const r = (raw || "pending").toLowerCase();
  if (r === "approved") return "Approved";
  if (r === "rejected") return "Rejected";
  return "Pending";
}

function toPositiveInt(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.trunc(value);
  }
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isFinite(n) ? Math.trunc(n) : null;
  }
  return null;
}

function mapApiLeaveToRow(raw: unknown): HrLeaveRequestRow | null {
  if (!raw || typeof raw !== "object") return null;
  const leave = raw as Record<string, unknown>;
  const id = toPositiveInt(leave.id);
  const employeeId = toPositiveInt(leave.employee_id);
  const ltObj = leave.leave_types as { id?: unknown } | undefined;
  const leaveTypeId =
    toPositiveInt(leave.leave_type_id) ?? toPositiveInt(ltObj?.id);
  if (id == null || employeeId == null || leaveTypeId == null) return null;

  const emp = leave.employees as Record<string, unknown> | undefined;
  const user = emp?.users_employees_user_idTousers as
    | Record<string, unknown>
    | undefined;
  const dept = emp?.departments as { name?: string } | undefined;
  const mgr = emp?.users_employees_manager_idTousers as
    | Record<string, unknown>
    | undefined;

  const first = (user?.first_name as string) || "";
  const last = (user?.last_name as string) || "";
  const name = `${first} ${last}`.trim() || "Unknown";
  const phone = user?.phone != null ? String(user.phone) : "";
  const managerName = mgr
    ? `${(mgr.first_name as string) || ""} ${(mgr.last_name as string) || ""}`.trim()
    : "—";

  const leaveTypes = leave.leave_types as { name?: string } | undefined;
  const startRaw = leave.start_date as string;
  const endRaw = leave.end_date as string;
  const startDate =
    typeof startRaw === "string" ? startRaw.slice(0, 10) : "";
  const endDate = typeof endRaw === "string" ? endRaw.slice(0, 10) : "";
  const halfDaySession = parseHalfDaySession(leave.half_day_session);
  const totalDays =
    startDate && endDate
      ? leaveRowDays(startDate, endDate, halfDaySession)
      : 0;

  const statusRaw = (leave.status as string)?.toLowerCase() as
    | LeaveApplicationStatusApi
    | undefined;
  const normalized: LeaveApplicationStatusApi =
    statusRaw === "approved" || statusRaw === "rejected"
      ? statusRaw
      : "pending";

  const submitter = leave.submitted_by as
    | { first_name?: string | null; last_name?: string | null }
    | null
    | undefined;
  const created = leave.created_at as string | undefined;
  const imageUrl = user?.image_url as string | undefined;

  return {
    id,
    leaveTypeId,
    employeeId: `EMP${String(employeeId).padStart(3, "0")}`,
    name,
    contact: phone,
    department: dept?.name ?? "—",
    position: (emp?.position as string) || "—",
    leaveType: leaveTypes?.name ?? "Leave",
    startDate,
    endDate,
    totalDays,
    halfDaySession,
    durationLabel: leaveDurationLabel(halfDaySession, totalDays),
    reason: (leave.reason as string) || "—",
    status: statusLabel(leave.status as string),
    statusRaw: normalized,
    submittedDate: created ? created.slice(0, 10) : "—",
    avatar: imageUrl || "",
    manager: managerName || "—",
    approvedByManager: Boolean(leave.approved_by_manager),
    approvedByHr: Boolean(leave.approved_by_hr),
    submittedBy: submitter
      ? `${submitter.first_name ?? ""} ${submitter.last_name ?? ""}`.trim() || "Unknown"
      : null,
  };
}

function extractPaginatedLeaves(response: unknown): {
  items: unknown[];
  pagination: LeaveListPaginationMeta | null;
} {
  if (!response || typeof response !== "object") {
    return { items: [], pagination: null };
  }
  const r = response as Record<string, unknown>;
  const d = r.data;
  if (
    d &&
    typeof d === "object" &&
    Array.isArray((d as { items?: unknown }).items)
  ) {
    const p = d as {
      items: unknown[];
      pagination?: LeaveListPaginationMeta;
    };
    return { items: p.items, pagination: p.pagination ?? null };
  }
  if (Array.isArray((r as { items?: unknown }).items)) {
    const p = r as {
      items: unknown[];
      pagination?: LeaveListPaginationMeta;
    };
    return { items: p.items, pagination: p.pagination ?? null };
  }
  return { items: [], pagination: null };
}

/** Fetchers of every mounted useHrLeaves, so a decision made in one list also updates the others. */
const mountedFetchers = new Set<() => Promise<void>>();

const refetchAll = async () => {
  await Promise.all([...mountedFetchers].map((fetchList) => fetchList()));
};

export function useHrLeaves(query: LeaveListQueryParams) {
  const [rows, setRows] = useState<HrLeaveRequestRow[]>([]);
  const [pagination, setPagination] = useState<LeaveListPaginationMeta | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const querySig = useMemo(
    () =>
      JSON.stringify({
        employee_id: query.employee_id ?? null,
        department_id: query.department_id ?? null,
        leave_type_id: query.leave_type_id ?? null,
        status: query.status ?? null,
        from: query.from ?? null,
        to: query.to ?? null,
        page: query.page ?? null,
        limit: query.limit ?? null,
      }),
    [
      query.employee_id,
      query.department_id,
      query.leave_type_id,
      query.status,
      query.from,
      query.to,
      query.page,
      query.limit,
    ]
  );

  // Parent often passes an inline object `{ status, limit }`; that reference changes every render.
  // Only `querySig` should drive refetch — read latest params from a ref.
  const queryRef = useRef(query);
  queryRef.current = query;

  // Only the newest request may write state; a slow older one would bring back stale rows.
  const latestRequest = useRef(0);

  const fetchLeaves = useCallback(async () => {
    const requestId = ++latestRequest.current;
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.getLeaves(queryRef.current);
      if (requestId !== latestRequest.current) return;
      const { items, pagination: meta } = extractPaginatedLeaves(response);
      const seen = new Set<number>();
      const mapped = items
        .map(mapApiLeaveToRow)
        .filter((r): r is HrLeaveRequestRow => {
          if (r === null) return false;
          if (seen.has(r.id)) return false;
          seen.add(r.id);
          return true;
        });
      setRows(mapped);
      setPagination(meta);
    } catch (err) {
      if (requestId !== latestRequest.current) return;
      console.error("Error fetching leaves:", err);
      setError(
        err instanceof Error ? err.message : "Failed to load leave requests"
      );
      setRows([]);
      setPagination(null);
    } finally {
      if (requestId === latestRequest.current) setIsLoading(false);
    }
  }, []);

  /** Shows a decision at once from the approve/reject response, before the lists reload. */
  const applyDecision = useCallback((updatedLeave: unknown) => {
    const updated = mapApiLeaveToRow(updatedLeave);
    if (!updated) return;
    const { status, statusRaw, approvedByManager, approvedByHr } = updated;
    setRows((prev) =>
      prev.map((row) =>
        row.id === updated.id
          ? { ...row, status, statusRaw, approvedByManager, approvedByHr }
          : row
      )
    );
  }, []);

  useEffect(() => {
    mountedFetchers.add(fetchLeaves);
    return () => {
      mountedFetchers.delete(fetchLeaves);
    };
  }, [fetchLeaves]);

  useEffect(() => {
    void fetchLeaves();
  }, [querySig, fetchLeaves]);

  return {
    rows,
    pagination,
    isLoading,
    error,
    refetch: refetchAll,
    applyDecision,
  };
}
