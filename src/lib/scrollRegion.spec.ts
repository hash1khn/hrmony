import { describe, expect, it } from "vitest";
import { isScrollable } from "./scrollRegion";

const m = (scrollWidth: number, clientWidth: number, scrollHeight: number, clientHeight: number) => ({
  scrollWidth,
  clientWidth,
  scrollHeight,
  clientHeight,
});

describe("isScrollable", () => {
  it("is true when only wider", () => {
    expect(isScrollable(m(500, 300, 100, 100))).toBe(true);
  });

  it("is true when only taller", () => {
    expect(isScrollable(m(300, 300, 200, 100))).toBe(true);
  });

  it("is false when sizes are equal", () => {
    expect(isScrollable(m(300, 300, 100, 100))).toBe(false);
  });

  it("is false when all zero", () => {
    expect(isScrollable(m(0, 0, 0, 0))).toBe(false);
  });
});
