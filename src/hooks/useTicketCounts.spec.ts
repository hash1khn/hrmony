import { beforeEach, describe, expect, it, vi } from "vitest";

const { searchTickets, getMyTickets } = vi.hoisted(() => ({ searchTickets: vi.fn(), getMyTickets: vi.fn() }));
vi.mock("@/lib/api", () => ({ apiClient: { searchTickets, getMyTickets } }));

import { fetchTicketCounts } from "./useTicketCounts";

const totals: Record<string, number> = { open: 240, in_progress: 12, closed: 3000 };
const reply = async ({ status }: { status: string }) => ({ data: { items: [], meta: { total: totals[status] } } });

describe("fetchTicketCounts", () => {
  beforeEach(() => vi.clearAllMocks());

  it("reads server totals with one row per status", async () => {
    searchTickets.mockImplementation(reply);
    expect(await fetchTicketCounts("org")).toEqual({ total: 3252, open: 240, inProgress: 12, closed: 3000 });
    expect(searchTickets).toHaveBeenCalledTimes(3);
    expect(searchTickets.mock.calls.every(([query]) => query.limit === 1)).toBe(true);
    expect(getMyTickets).not.toHaveBeenCalled();
  });

  it("counts only the viewer's own tickets for an employee", async () => {
    getMyTickets.mockImplementation(reply);
    expect((await fetchTicketCounts("mine")).total).toBe(3252);
    expect(searchTickets).not.toHaveBeenCalled();
  });

  it("fails as a whole, so a partial total is never shown", async () => {
    searchTickets.mockImplementation(async (query: { status: string }) => {
      if (query.status === "closed") throw new Error("offline");
      return reply(query);
    });
    await expect(fetchTicketCounts("org")).rejects.toThrow("offline");
  });
});
