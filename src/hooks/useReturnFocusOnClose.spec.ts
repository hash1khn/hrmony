import { describe, expect, it } from "vitest";
import { shouldRecordOpener, focusTargetOnClose } from "./useReturnFocusOnClose";

const body = { id: "body" };
const button = { id: "button" };
const inner = { id: "inner" };
const content = { contains: (other: unknown) => other === inner };

describe("shouldRecordOpener", () => {
  it("records the focused element that opened the dialog", () => {
    expect(shouldRecordOpener({ active: button, body, content, recorded: false })).toBe(true);
  });

  it("ignores body, nothing focused, elements inside the dialog and a second record", () => {
    expect(shouldRecordOpener({ active: body, body, content, recorded: false })).toBe(false);
    expect(shouldRecordOpener({ active: null, body, content, recorded: false })).toBe(false);
    expect(shouldRecordOpener({ active: inner, body, content, recorded: false })).toBe(false);
    expect(shouldRecordOpener({ active: button, body, content, recorded: true })).toBe(false);
  });
});

describe("focusTargetOnClose", () => {
  it("returns the opener when it is still in the page and the close was not handled", () => {
    expect(focusTargetOnClose({ opener: button, connected: true, defaultPrevented: false })).toBe(button);
  });

  it("leaves focus to Radix when the opener is gone, missing or the caller handled it", () => {
    expect(focusTargetOnClose({ opener: button, connected: false, defaultPrevented: false })).toBeNull();
    expect(focusTargetOnClose({ opener: null, connected: false, defaultPrevented: false })).toBeNull();
    expect(focusTargetOnClose({ opener: button, connected: true, defaultPrevented: true })).toBeNull();
  });
});
