import { afterEach, describe, expect, it, vi } from "vitest";
import { getRange, type DatePreset } from "./report-range";

const freeze = (y: number, m: number, d: number) => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(y, m, d, 10, 0));
};

describe("getRange", () => {
  afterEach(() => vi.useRealTimers());

  it.each<[DatePreset, string, string]>([
    ["this-year", "2026-01-01", "2026-12-19"],
    ["this-month", "2026-12-01", "2026-12-19"],
    ["last-month", "2026-11-01", "2026-11-30"],
    ["this-quarter", "2026-10-01", "2026-12-19"],
    ["this-week", "2026-12-14", "2026-12-19"],
    ["custom", "2026-12-01", "2026-12-19"],
  ])("%s on 2026-12-19", (preset, from, to) => {
    freeze(2026, 11, 19);
    expect(getRange(preset)).toEqual({ from, to });
  });

  it("last-month on 2026-03-31 ends 2026-02-28", () => {
    freeze(2026, 2, 31);
    expect(getRange("last-month")).toEqual({ from: "2026-02-01", to: "2026-02-28" });
  });

  it("this-week on Sunday 2026-12-20 starts Monday 2026-12-14", () => {
    freeze(2026, 11, 20);
    expect(getRange("this-week")).toEqual({ from: "2026-12-14", to: "2026-12-20" });
  });
});
