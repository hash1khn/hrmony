import { describe, expect, it } from "vitest";
import { cn, locationNote, parseLocation, plural } from "./utils";

describe("plural", () => {
  it("pluralises by count", () => {
    expect(plural(0, "employee")).toBe("0 employees");
    expect(plural(1, "employee")).toBe("1 employee");
    expect(plural(2, "employee")).toBe("2 employees");
    expect(plural(1, "job")).toBe("1 job");
    expect(plural(5, "shift")).toBe("5 shifts");
  });

  it("accepts an explicit plural form", () => {
    expect(plural(2, "person", "people")).toBe("2 people");
  });
});

describe("parseLocation", () => {
  it("reads the location note", () => {
    expect(parseLocation("Location: Remote")).toBe("Remote");
    expect(parseLocation("Location: Home")).toBe("Home");
    expect(parseLocation("Location: Remote\nLate train")).toBe("Remote");
  });

  it("is null when no location was recorded, instead of guessing one", () => {
    expect(parseLocation(null)).toBeNull();
    expect(parseLocation("")).toBeNull();
    expect(parseLocation(undefined)).toBeNull();
    expect(parseLocation("Forgot badge")).toBeNull();
    expect(parseLocation("Location: ")).toBeNull();
  });
});

describe("cn with the named z-index scale", () => {
  it("lets a caller's named layer replace the component default", () => {
    expect(cn("fixed z-overlay", "z-popover")).toBe("fixed z-popover");
  });

  it("treats named and numeric z-index classes as the same group", () => {
    expect(cn("z-overlay", "z-10")).toBe("z-10");
    expect(cn("z-50", "z-toast")).toBe("z-toast");
  });

  it("keeps a caller's max-height override on dialog content", () => {
    expect(cn("max-h-[calc(100dvh-2rem)] overflow-y-auto", "max-h-[90vh]")).toBe("overflow-y-auto max-h-[90vh]");
  });
});

describe("locationNote", () => {
  it("shows the location without its prefix, and other notes as written", () => {
    expect(locationNote("Location: Office")).toBe("Office");
    expect(locationNote("Forgot badge")).toBe("Forgot badge");
  });

  it("is null when nothing was recorded", () => {
    expect(locationNote(null)).toBeNull();
    expect(locationNote("")).toBeNull();
  });
});
