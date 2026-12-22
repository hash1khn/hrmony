import { describe, expect, it } from "vitest";
import { cn } from "./utils";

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
