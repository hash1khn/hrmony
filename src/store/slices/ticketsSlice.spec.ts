import { describe, expect, it } from "vitest";
import reducer, { fetchMyAssignedTickets, fetchTickets, updateTicket } from "./ticketsSlice";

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

describe("ticketsSlice list state", () => {
  it("ignores an older ticket search", () => {
    let state = reducer(undefined, fetchTickets.pending("old", { search: "a" }));
    state = reducer(state, fetchTickets.pending("new", { search: "ab" }));
    state = reducer(state, fetchTickets.fulfilled(page(2), "new", { search: "ab" }));
    state = reducer(state, fetchTickets.fulfilled(page(1), "old", { search: "a" }));
    expect(state.tickets).toEqual([{ id: 2 }]);
  });

  it("does not replace the list with an error or a spinner when a save fails", () => {
    const save = { id: 1, data: {} };
    let state = reducer(undefined, updateTicket.pending("save", save));
    expect(state.isLoading).toBe(false);
    state = reducer(state, updateTicket.rejected(new Error("no"), "save", save));
    expect(state.listError).toBeNull();
    expect(state.changes).toBe(0);
  });
});
