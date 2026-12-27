import { personName } from "@/lib/approvals";

export const MAX_REPORT_PAGES = 20;
export const REPORT_PAGE_LIMIT = 100;

export interface DirectReportRow {
  user_id: number;
  users_employees_user_idTousers?: {
    first_name?: string | null;
    last_name?: string | null;
    role?: string | null;
  } | null;
}

export interface DirectReportsPage {
  data?: { items?: DirectReportRow[]; pagination?: { pages?: number } };
}

export async function loadDirectReports(
  fetchPage: (page: number) => Promise<DirectReportsPage>,
  maxPages: number = MAX_REPORT_PAGES,
): Promise<{ employees: { id: number; name: string }[]; truncated: boolean }> {
  const items: DirectReportRow[] = [];
  let truncated = false;
  for (let page = 1; page <= maxPages; page++) {
    const res = await fetchPage(page);
    items.push(...(res.data?.items ?? []));
    const pages = res.data?.pagination?.pages ?? 1;
    if (page >= pages) break;
    if (page === maxPages) truncated = true;
  }
  const seen = new Set<number>();
  const reports = items.filter((e) => {
    if (e.users_employees_user_idTousers?.role !== "employee" || seen.has(e.user_id)) return false;
    seen.add(e.user_id);
    return true;
  });
  const employees = reports.map((e) => ({
    id: e.user_id,
    name: personName({
      id: e.user_id,
      first_name: e.users_employees_user_idTousers?.first_name ?? null,
      last_name: e.users_employees_user_idTousers?.last_name ?? null,
    }),
  }));
  return { employees, truncated };
}
