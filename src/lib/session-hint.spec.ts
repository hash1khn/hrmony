import { afterEach, describe, expect, it, vi } from "vitest";
import { rememberSession, shouldRestoreSession } from "./session-hint";

const KEY = "hrmony_signed_in";
const PUBLIC = ["/", "/pricing", "/login", "/signup", "/forgot-password", "/reset-password"];

function stubStorage(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial));
  const localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
  vi.stubGlobal("window", { localStorage });
  vi.stubGlobal("localStorage", localStorage);
  return store;
}

function stubThrowingStorage() {
  const fail = () => {
    throw new Error("blocked");
  };
  const localStorage = { getItem: fail, setItem: fail, removeItem: fail };
  vi.stubGlobal("window", { localStorage });
  vi.stubGlobal("localStorage", localStorage);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("shouldRestoreSession", () => {
  it.each(PUBLIC)("is false on %s without the hint", (path) => {
    stubStorage();
    expect(shouldRestoreSession(path)).toBe(false);
  });

  it.each(["/", "/login"])("is true on %s with the hint", (path) => {
    stubStorage({ [KEY]: "1" });
    expect(shouldRestoreSession(path)).toBe(true);
  });

  it.each(["/admin", "/employee/leave", "/hr-manager", "/superadmin/plans", "/does-not-exist"])(
    "is true on %s without the hint",
    (path) => {
      stubStorage();
      expect(shouldRestoreSession(path)).toBe(true);
    },
  );

  it.each(["0", "true"])("is false on / when the hint is %s", (value) => {
    stubStorage({ [KEY]: value });
    expect(shouldRestoreSession("/")).toBe(false);
  });

  it("falls back when storage throws", () => {
    stubThrowingStorage();
    expect(shouldRestoreSession("/")).toBe(false);
    expect(shouldRestoreSession("/admin")).toBe(true);
  });

  it("falls back when window is undefined", () => {
    expect(shouldRestoreSession("/")).toBe(false);
    expect(shouldRestoreSession("/admin")).toBe(true);
  });
});

describe("rememberSession", () => {
  it("sets the hint to 1", () => {
    const store = stubStorage();
    rememberSession(true);
    expect(store.get(KEY)).toBe("1");
  });

  it("removes the hint", () => {
    const store = stubStorage({ [KEY]: "1" });
    rememberSession(false);
    expect(store.has(KEY)).toBe(false);
  });

  it("never throws when storage throws", () => {
    stubThrowingStorage();
    expect(() => rememberSession(true)).not.toThrow();
    expect(() => rememberSession(false)).not.toThrow();
  });

  it("never throws when window is undefined", () => {
    expect(() => rememberSession(true)).not.toThrow();
  });
});
