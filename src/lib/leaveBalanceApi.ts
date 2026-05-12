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
  annual_allowance?: number | null;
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
  /** True when no DB row exists; numbers come from leave type policy defaults */
  fromPolicy?: boolean;
};

function coerceYear(b: Record<string, unknown>, fallback: number): number {
  const y = Number(b.year);
  return Number.isFinite(y) ? y : fallback;
}

/**
 * Ensures every org leave type appears once for the balances list, using
 * `annual_allowance` when there is no `leave_balances` row yet.
 */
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

  const out: MergedLeaveBalanceRow[] = [];
  const leaveTypeIds = new Set(leaveTypes.map((x) => x.id));

  for (const lt of leaveTypes) {
    const b = byLeaveTypeId.get(lt.id);
    if (b) {
      const ltName =
        (b.leave_types as { name?: string } | undefined)?.name ?? lt.name;
      out.push({
        id: (b.id as number | string | undefined) ?? `b-${lt.id}-${year}`,
        leave_type_id: lt.id,
        year,
        total_allocated: Number(b.total_allocated) || 0,
        carried_forward: Number(b.carried_forward) || 0,
        used: Number(b.used) || 0,
        leave_types: { name: ltName },
        fromPolicy: false,
      });
    } else {
      const pool = Number(lt.annual_allowance) || 0;
      out.push({
        id: `policy-${lt.id}-${year}`,
        leave_type_id: lt.id,
        year,
        total_allocated: pool,
        carried_forward: 0,
        used: 0,
        leave_types: { name: lt.name },
        fromPolicy: true,
      });
    }
  }

  for (const [ltid, b] of byLeaveTypeId) {
    if (leaveTypeIds.has(ltid)) continue;
    const ltName = (b.leave_types as { name?: string } | undefined)?.name ?? "Leave";
    out.push({
      id: (b.id as number | string | undefined) ?? `b-${ltid}-${year}`,
      leave_type_id: ltid,
      year: coerceYear(b, yearFallback),
      total_allocated: Number(b.total_allocated) || 0,
      carried_forward: Number(b.carried_forward) || 0,
      used: Number(b.used) || 0,
      leave_types: { name: ltName },
      fromPolicy: false,
    });
  }

  return out.sort((a, b) =>
    (a.leave_types?.name ?? "").localeCompare(b.leave_types?.name ?? ""),
  );
}
