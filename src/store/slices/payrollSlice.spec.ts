import { describe, expect, it } from "vitest";
import reducer, { fetchPayrolls } from "./payrollSlice";

describe("payroll records", () => {
  it("ignores a slow response for a pay period that is no longer selected", () => {
    const page = (id: number) => ({ items: [{ id }], pagination: null }) as never;
    let state = reducer(undefined, fetchPayrolls.pending("old", undefined));
    state = reducer(state, fetchPayrolls.pending("new", undefined));
    state = reducer(state, fetchPayrolls.fulfilled(page(2), "new", undefined));
    state = reducer(state, fetchPayrolls.fulfilled(page(1), "old", undefined));
    expect(state.payrolls.map((p) => p.id)).toEqual([2]);
    expect(state.isLoading).toBe(false);
  });
});
