/**
 * Normalizes GET /leaves/balance responses from the API client (full JSON body).
 */
export function normalizeLeaveBalancesFromApi(response: unknown): unknown[] {
  if (response == null) return [];
  if (Array.isArray(response)) return response;
  if (typeof response !== "object") return [];
  const r = response as Record<string, unknown>;
  if (Array.isArray(r.data)) return r.data;
  const inner = r.data;
  if (inner && typeof inner === "object") {
    const d = inner as Record<string, unknown>;
    if (Array.isArray(d.items)) return d.items;
    if (Array.isArray(d.balances)) return d.balances;
    if (Array.isArray(d.results)) return d.results;
  }
  if (Array.isArray(r.items)) return r.items;
  if (Array.isArray(r.balances)) return r.balances;
  if (Array.isArray(r.results)) return r.results;
  return [];
}

export type LeaveTypeLite = {
  id: number;
  name: string;
};

export type MergedLeaveBalanceRow = {
  id: string | number;
  leave_type_id: number;
  year: number;
  total_allocated: number;
  carried_forward: number;
  used: number;
  leave_types?: { name?: string };
  leave_type_name?: string;
  fromPolicy?: boolean;
};

function coerceYear(b: Record<string, unknown>, fallback: number): number {
  const y = Number(b.year);
  return Number.isFinite(y) ? y : fallback;
}

export function mergeLeaveTypesWithBalanceRecords(
  leaveTypes: LeaveTypeLite[],
  balances: unknown[],
  yearFallback: number,
): MergedLeaveBalanceRow[] {
  const rawRows = Array.isArray(balances) ? balances : [];
  const typed = rawRows
    .map((b) => (b && typeof b === "object" ? (b as Record<string, unknown>) : null))
    .filter((b): b is Record<string, unknown> => b != null);

  const year =
    typed.length > 0 ? coerceYear(typed[0], yearFallback) : yearFallback;

  const byLeaveTypeId = new Map<number, Record<string, unknown>>();
  for (const b of typed) {
    const ltid = Number(b.leave_type_id);
    if (!Number.isFinite(ltid)) continue;
    const rowYear = coerceYear(b, yearFallback);
    if (rowYear !== year) continue;
    byLeaveTypeId.set(ltid, b);
  }

  const nameById = new Map(leaveTypes.map((x) => [x.id, x.name]));
  const out: MergedLeaveBalanceRow[] = [];
  for (const [ltid, b] of byLeaveTypeId) {
    const ltName =
      (b.leave_types as { name?: string } | undefined)?.name ?? nameById.get(ltid) ?? "Leave";
    out.push({
      id: (b.id as number | string | null | undefined) ?? `policy-${ltid}-${year}`,
      leave_type_id: ltid,
      year,
      total_allocated: Number(b.total_allocated) || 0,
      carried_forward: Number(b.carried_forward) || 0,
      used: Number(b.used) || 0,
      leave_types: { name: ltName },
      fromPolicy: b.is_projected === true,
    });
  }

  return out.sort((a, b) =>
    (a.leave_types?.name ?? "").localeCompare(b.leave_types?.name ?? ""),
  );
}

type LeaveDays = Pick<MergedLeaveBalanceRow, "total_allocated" | "carried_forward" | "used">;

export const leaveAllocated = (row: LeaveDays) => row.total_allocated + row.carried_forward;

/** Days left of one leave type. Overused leave counts as none left, so it never lowers another type. */
export const leaveRemaining = (row: LeaveDays) => Math.max(0, leaveAllocated(row) - row.used);

/** The one place every page gets its leave totals from, so they always agree. */
export const leaveTotals = (rows: LeaveDays[]) => ({
  totalUsed: rows.reduce((sum, row) => sum + row.used, 0),
  totalAllowed: rows.reduce((sum, row) => sum + leaveAllocated(row), 0),
  totalRemaining: rows.reduce((sum, row) => sum + leaveRemaining(row), 0),
});
