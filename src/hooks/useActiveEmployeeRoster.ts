"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import type { RosterLookupEntry } from "@/lib/attendanceClassification";

export type RosterEntry = RosterLookupEntry;

function parseRosterRow(raw: Record<string, unknown>): RosterEntry | null {
  const userData = raw.users_employees_user_idTousers as { id?: number } | undefined;
  const userId = Number(raw.user_id ?? userData?.id ?? raw.id);
  const departmentId = raw.department_id;
  if (!Number.isFinite(userId) || departmentId == null || !Number.isFinite(Number(departmentId))) {
    return null;
  }
  const employment = String(raw.employment_status ?? "").toLowerCase();
  if (!["employed", "probation"].includes(employment)) {
    return null;
  }
  const numericRawId = Number(raw.id);
  const employeeRecordId =
    Number.isFinite(numericRawId) && numericRawId !== userId ? numericRawId : undefined;
  return { userId, departmentId: Number(departmentId), employeeRecordId };
}

/**
 * Loads all pages of active (employed / probation) employees with a department,
 * for accurate attendance denominators (missing attendance rows = not present).
 */
export function useActiveEmployeeRoster(): { roster: RosterEntry[]; loading: boolean } {
  const [roster, setRoster] = useState<RosterEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      const merged: RosterEntry[] = [];
      const seen = new Set<number>();
      let page = 1;
      const limit = 100;

      try {
        const maxPages = 50;
        while (!cancelled && page <= maxPages) {
          const res = await apiClient.searchEmployees({ page, limit });
          const data = res?.data as
            | { items?: Record<string, unknown>[]; pagination?: { total?: number; pages?: number } }
            | Record<string, unknown>[]
            | undefined;
          const items = Array.isArray(data)
            ? data
            : data && Array.isArray(data.items)
              ? data.items
              : [];

          for (const raw of items) {
            const row = parseRosterRow(raw as Record<string, unknown>);
            if (!row || seen.has(row.userId)) continue;
            seen.add(row.userId);
            merged.push(row);
          }

          const pagination = !Array.isArray(data) ? data?.pagination : undefined;
          const pages = pagination?.pages;
          const total = pagination?.total;

          if (items.length === 0) break;
          if (items.length < limit) break;
          if (pages != null && page >= pages) break;
          if (total != null && page * limit >= total) break;
          page += 1;
        }
      } catch {
        // Keep whatever pages loaded; charts fall back to rows-only counts when empty.
      } finally {
        if (!cancelled) {
          setRoster(merged);
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return { roster, loading };
}
