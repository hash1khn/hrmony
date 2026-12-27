import { describe, expect, it, vi } from "vitest";
import { loadDirectReports } from "./directReports";

const row = (id: number, first: string | null, last: string | null) => ({
  user_id: id,
  users_employees_user_idTousers: { first_name: first, last_name: last, role: "employee" },
});

const page = (items: ReturnType<typeof row>[], pages: number) => ({ data: { items, pagination: { pages } } });

describe("loadDirectReports", () => {
  it("collects every page", async () => {
    const fetchPage = vi
      .fn()
      .mockResolvedValueOnce(page([row(1, "Ada", "One")], 2))
      .mockResolvedValueOnce(page([row(2, "Bo", "Two")], 2));
    const result = await loadDirectReports(fetchPage);
    expect(fetchPage.mock.calls.map((c) => c[0])).toEqual([1, 2]);
    expect(result).toEqual({
      employees: [
        { id: 1, name: "Ada One" },
        { id: 2, name: "Bo Two" },
      ],
      truncated: false,
    });
  });

  it("returns nothing for an empty response", async () => {
    const fetchPage = vi.fn().mockResolvedValue({ data: { items: [], pagination: { pages: 0 } } });
    expect(await loadDirectReports(fetchPage)).toEqual({ employees: [], truncated: false });
    expect(fetchPage).toHaveBeenCalledTimes(1);
  });

  it("names a report without a name", async () => {
    const fetchPage = vi.fn().mockResolvedValue(page([row(3, null, null)], 1));
    const { employees } = await loadDirectReports(fetchPage);
    expect(employees).toEqual([{ id: 3, name: "Unnamed user" }]);
  });

  it("keeps only employee-role rows", async () => {
    const withRole = (id: number, role: string) => ({
      user_id: id,
      users_employees_user_idTousers: { first_name: "A", last_name: String(id), role },
    });
    const fetchPage = vi
      .fn()
      .mockResolvedValue({ data: { items: [withRole(1, "employee"), withRole(2, "hr_manager"), withRole(3, "admin")], pagination: { pages: 1 } } });
    const { employees } = await loadDirectReports(fetchPage);
    expect(employees.map((e) => e.id)).toEqual([1]);
  });

  it("de-duplicates reports by id", async () => {
    const fetchPage = vi
      .fn()
      .mockResolvedValueOnce(page([row(1, "Ada", "One"), row(2, "Bo", "Two")], 2))
      .mockResolvedValueOnce(page([row(2, "Bo", "Two"), row(3, "Cy", "Three")], 2));
    const { employees } = await loadDirectReports(fetchPage);
    expect(employees.map((e) => e.id)).toEqual([1, 2, 3]);
  });

  it("propagates a fetch error", async () => {
    const fetchPage = vi.fn().mockRejectedValue(new Error("boom"));
    await expect(loadDirectReports(fetchPage)).rejects.toThrow("boom");
  });

  it("stops at the page bound and reports truncation", async () => {
    const fetchPage = vi.fn().mockImplementation(async (p: number) => page([row(p, "A", String(p))], 10));
    const result = await loadDirectReports(fetchPage, 3);
    expect(fetchPage).toHaveBeenCalledTimes(3);
    expect(result.employees).toHaveLength(3);
    expect(result.truncated).toBe(true);
  });

  it("is not truncated when the last page equals the bound", async () => {
    const fetchPage = vi.fn().mockImplementation(async (p: number) => page([row(p, "A", String(p))], 3));
    expect((await loadDirectReports(fetchPage, 3)).truncated).toBe(false);
  });
});
