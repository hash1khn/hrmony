import { describe, expect, it } from "vitest";
import { employmentTypeLabel } from "./employee.constant";

describe("employmentTypeLabel", () => {
  it("labels known types", () => {
    expect(employmentTypeLabel("permanent")).toBe("Permanent");
    expect(employmentTypeLabel("contract")).toBe("Contract");
    expect(employmentTypeLabel("intern")).toBe("Intern");
    expect(employmentTypeLabel("trainee")).toBe("Trainee");
  });

  it("handles missing and unknown values", () => {
    expect(employmentTypeLabel(undefined)).toBe(String.fromCharCode(8212));
    expect(employmentTypeLabel("x")).toBe("x");
  });
});
