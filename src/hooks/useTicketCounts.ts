import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import { useAppSelector } from "@/store/hooks";
import { TICKET_STATUS } from "@/types/ticket.types";

export interface TicketCounts {
  total: number;
  open: number;
  inProgress: number;
  closed: number;
}

/** `org`: every ticket the viewer may search. `mine`: tickets the viewer created. */
export type TicketCountScope = "org" | "mine";

/** Asks for one row per status and reads the server's total, so a count never depends on the loaded page. */
export async function fetchTicketCounts(scope: TicketCountScope): Promise<TicketCounts> {
  const count = async (status: TICKET_STATUS) => {
    const query = { status, page: 1, limit: 1 };
    const response = scope === "org" ? await apiClient.searchTickets(query) : await apiClient.getMyTickets(query);
    return response.data?.meta?.total ?? 0;
  };
  const [open, inProgress, closed] = await Promise.all([
    count(TICKET_STATUS.OPEN),
    count(TICKET_STATUS.IN_PROGRESS),
    count(TICKET_STATUS.CLOSED),
  ]);
  return { total: open + inProgress + closed, open, inProgress, closed };
}

/** Ticket totals per status; null until loaded or when the request fails. Reloads after any ticket change. */
export function useTicketCounts(scope: TicketCountScope, enabled = true): TicketCounts | null {
  const changes = useAppSelector((state) => state.tickets.changes);
  const [counts, setCounts] = useState<TicketCounts | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let current = true;
    fetchTicketCounts(scope)
      .then((next) => current && setCounts(next))
      .catch(() => current && setCounts(null));
    return () => {
      current = false;
    };
  }, [scope, changes, enabled]);

  return counts;
}
