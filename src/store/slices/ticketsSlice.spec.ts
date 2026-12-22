import { describe, expect, it } from "vitest";
import reducer, { fetchMyAssignedTickets } from "./ticketsSlice";

const page = (n: number) => ({
  items: [{ id: n }] as never[],
  pagination: { page: n, limit: 10, total: 30, totalPages: 3 } as never,
});

describe("ticketsSlice fetchMyAssignedTickets", () => {
  it("ignores a response from an older request", () => {
    let state = reducer(undefined, { type: "init" });
    state = reducer(state, fetchMyAssignedTickets.pending("old", { page: 3 }));
    state = reducer(state, fetchMyAssignedTickets.pending("new", { page: 1 }));
    state = reducer(state, fetchMyAssignedTickets.fulfilled(page(1), "new", { page: 1 }));
    state = reducer(state, fetchMyAssignedTickets.fulfilled(page(3), "old", { page: 3 }));
    expect(state.assignedTickets).toEqual([{ id: 1 }]);
    expect(state.assignedPagination).toMatchObject({ page: 1 });
  });
});
