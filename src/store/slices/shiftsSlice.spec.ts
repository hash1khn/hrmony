import { describe, expect, it } from "vitest";
import reducer, { fetchShifts } from "./shiftsSlice";

const result = (id: number) => ({ shifts: [{ id }] as never[], totalCount: 1 }) as never;

describe("shiftsSlice fetchShifts", () => {
  it("ignores a response from an older search", () => {
    let state = reducer(undefined, fetchShifts.pending("old", { search: "a" }));
    state = reducer(state, fetchShifts.pending("new", { search: "ab" }));
    state = reducer(state, fetchShifts.fulfilled(result(2), "new", { search: "ab" }));
    state = reducer(state, fetchShifts.fulfilled(result(1), "old", { search: "a" }));
    expect(state.shifts).toEqual([{ id: 2 }]);
    expect(state.isLoading).toBe(false);
  });
});
