import { describe, expect, it } from "vitest";
import { customPayPeriodError, payPeriodRange } from "./payroll-mapper";

describe("payPeriodRange", () => {
  const november = new Date(2026, 10, 15);

  it("has no bounds for all periods", () => {
    expect(payPeriodRange("all", november)).toEqual({});
  });

  it("starts a day early, so runs stored from 31 Oct to 29 Nov count as November", () => {
    expect(payPeriodRange("current", november)).toEqual({ period_start: "2026-10-31", period_end: "2026-11-30" });
  });

  it("covers the whole calendar quarter", () => {
    expect(payPeriodRange("quarter", november)).toEqual({ period_start: "2026-09-30", period_end: "2026-12-31" });
  });

  it("goes back to December of last year in January", () => {
    expect(payPeriodRange("last", new Date(2027, 0, 31))).toEqual({ period_start: "2026-11-30", period_end: "2026-12-31" });
  });

  it("starts a custom range a day early too, across a month end", () => {
    expect(payPeriodRange("custom", november, { from: "2026-03-01", to: "2026-04-30" })).toEqual({
      period_start: "2026-02-28",
      period_end: "2026-04-30",
    });
  });

  it("rejects an unfinished or backwards custom range", () => {
    expect(customPayPeriodError({ from: "2026-03-01", to: "" })).toBeTruthy();
    expect(customPayPeriodError({ from: "2026-03-02", to: "2026-03-01" })).toBeTruthy();
    expect(customPayPeriodError({ from: "2026-03-01", to: "2026-03-01" })).toBeNull();
  });
});
