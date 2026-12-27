import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api";
import { canCreateTicketFromError } from "./useCanCreateTicket";

describe("canCreateTicketFromError", () => {
  it("returns no-record for a 404 ApiError", () => {
    expect(canCreateTicketFromError(new ApiError("Employee not found", 404))).toBe("no-record");
  });

  it("returns allowed for a 500 ApiError", () => {
    expect(canCreateTicketFromError(new ApiError("boom", 500))).toBe("allowed");
  });

  it("returns allowed for a 403 ApiError", () => {
    expect(canCreateTicketFromError(new ApiError("forbidden", 403))).toBe("allowed");
  });

  it("returns allowed for a plain Error", () => {
    expect(canCreateTicketFromError(new Error("network"))).toBe("allowed");
  });

  it("returns allowed for undefined", () => {
    expect(canCreateTicketFromError(undefined)).toBe("allowed");
  });
});
