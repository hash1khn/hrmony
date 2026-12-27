import { describe, expect, it } from "vitest";
import { submittedByName } from "./submittedBy";

describe("submittedByName", () => {
  it("is null when self-applied", () => {
    expect(submittedByName(null)).toBeNull();
    expect(submittedByName(undefined)).toBeNull();
  });

  it("joins the first and last name", () => {
    expect(submittedByName({ id: 1, first_name: "Ada", last_name: "One" })).toBe("Ada One");
  });

  it("falls back when the submitter has no name", () => {
    expect(submittedByName({ id: 1, first_name: null, last_name: null })).toBe("Unnamed user");
  });
});
