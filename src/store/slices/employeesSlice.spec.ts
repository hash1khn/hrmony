import { describe, expect, it } from "vitest";
import reducer, { fetchEmployees } from "./employeesSlice";

const result = (name: string) => ({ employees: [{ id: name }] as never[], totalCount: 1 });
const args = { page: 1, pageSize: 10 } as never;

describe("employeesSlice fetchEmployees", () => {
  it("ignores a response from an older request", () => {
    let state = reducer(undefined, { type: "init" });
    state = reducer(state, fetchEmployees.pending("old", args));
    state = reducer(state, fetchEmployees.pending("new", args));
    state = reducer(state, fetchEmployees.fulfilled(result("new"), "new", args));
    state = reducer(state, fetchEmployees.fulfilled(result("old"), "old", args));
    expect(state.employees).toEqual([{ id: "new" }]);
    expect(state.isLoading).toBe(false);
  });

  it("keeps loading while only an older request has finished", () => {
    let state = reducer(undefined, { type: "init" });
    state = reducer(state, fetchEmployees.pending("old", args));
    state = reducer(state, fetchEmployees.pending("new", args));
    state = reducer(state, fetchEmployees.rejected(new Error("boom"), "old", args));
    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
  });
});
