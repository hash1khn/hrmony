import { describe, expect, it } from "vitest";
import { formatPKR } from "./format-pkr";

describe("formatPKR", () => {
  it("groups whole amounts and shows paisa only when there are any", () => {
    expect(formatPKR(125000)).toBe("PKR 125,000");
    expect(formatPKR("1250.5")).toBe("PKR 1,250.50");
    expect(formatPKR(0)).toBe("PKR 0");
  });

  it("shows a dash for missing or unreadable amounts", () => {
    for (const value of [null, undefined, "", "abc"]) expect(formatPKR(value)).toBe("—");
  });
});
