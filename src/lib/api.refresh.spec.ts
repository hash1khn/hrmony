import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiClient } from "@/lib/api";

const OLD_ACCESS = "old-access-token";
const NEW_ACCESS = "new-access-token";

const unauthorized = () =>
  jsonResponse({ message: "Unauthorized", statusCode: 401 }, 401);

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({ "content-type": "application/json" }),
    text: async () => JSON.stringify(body),
  } as Response;
}

function okData(data: unknown) {
  return jsonResponse({ data, status: 200, message: "ok" });
}

class MemoryStorage {
  private values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }

  clear(): void {
    this.values.clear();
  }
}

let storage: MemoryStorage;
let assign: ReturnType<typeof vi.fn>;
let loginAccessToken: string;
let loginExpiresIn: number;

beforeEach(() => {
  storage = new MemoryStorage();
  assign = vi.fn();
  loginAccessToken = OLD_ACCESS;
  loginExpiresIn = 900;

  vi.stubGlobal("localStorage", storage);
  vi.stubGlobal("window", {
    location: { origin: "https://app.test", pathname: "/admin", assign },
  });
  vi.spyOn(console, "error").mockImplementation(() => {});

  // Reset module-level in-memory credentials between tests.
  new ApiClient().clearSession();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** Install a fetch mock that also handles the sign-in used to seed memory. */
function stubFetch(
  handler: (url: string, init?: RequestInit) => Promise<Response>
) {
  const fetchMock = vi.fn(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith("/auth/login")) {
        return okData({
          access_token: loginAccessToken,
          expires_in: loginExpiresIn,
          user: { id: "1", email: "user@example.com", role: "admin" },
        });
      }
      return handler(url, init);
    }
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function authorizationOf(init?: RequestInit): string | null {
  return new Headers(init?.headers as HeadersInit).get("Authorization");
}

async function signIn(client: ApiClient): Promise<void> {
  await client.login({ email: "user@example.com", password: "secret" });
}

function rotatedPair(access = NEW_ACCESS) {
  return { access_token: access, expires_in: 900 };
}

function expectNoBrowserTokens(): void {
  expect(storage.getItem("auth_token")).toBeNull();
  expect(storage.getItem("refresh_token")).toBeNull();
  expect(storage.getItem("auth_token_expires_at")).toBeNull();
}

describe("cookie + in-memory token integration", () => {
  it("keeps the access token in memory and never writes tokens to localStorage", async () => {
    const fetchMock = stubFetch(async () => {
      throw new Error("Unexpected request");
    });
    const client = new ApiClient("https://api.test");

    await signIn(client);

    expect(client.getAccessToken()).toBe(OLD_ACCESS);
    expect(
      fetchMock.mock.calls.find(([input]) =>
        String(input).endsWith("/auth/login")
      )?.[1]?.credentials
    ).toBe("include");
    expectNoBrowserTokens();
  });

  it("refreshes exactly once and retries every concurrent 401", async () => {
    let refreshCalls = 0;
    let expiredCalls = 0;

    stubFetch(async (url, init) => {
      if (url.endsWith("/auth/refresh")) {
        refreshCalls += 1;
        expect(init?.credentials).toBe("include");
        expect(authorizationOf(init)).toBeNull();
        expect(String(init?.body)).toBe("{}");
        return okData(rotatedPair());
      }
      if (url.endsWith("/reports")) {
        if (authorizationOf(init) === `Bearer ${NEW_ACCESS}`) {
          return okData({ ok: true });
        }
        expiredCalls += 1;
        return unauthorized();
      }
      throw new Error(`Unexpected request: ${url}`);
    });

    const client = new ApiClient("https://api.test");
    await signIn(client);

    const results = await Promise.all(
      Array.from({ length: 8 }, () => client.get<{ ok: boolean }>("/reports"))
    );

    expect(results.every((result) => result.data?.ok === true)).toBe(true);
    expect(refreshCalls).toBe(1);
    expect(expiredCalls).toBe(8);
    expect(client.getAccessToken()).toBe(NEW_ACCESS);
    expect(assign).not.toHaveBeenCalled();
    expectNoBrowserTokens();
  });

  it("forces re-login when the refresh cookie is expired", async () => {
    let refreshCalls = 0;
    stubFetch(async (url) => {
      if (url.endsWith("/auth/refresh")) {
        refreshCalls += 1;
        return jsonResponse(
          { message: "Invalid or expired refresh token", statusCode: 401 },
          401
        );
      }
      return unauthorized();
    });

    const client = new ApiClient("https://api.test");
    await signIn(client);
    await expect(client.get("/reports")).rejects.toThrow("Unauthorized");

    expect(refreshCalls).toBe(1);
    expect(client.getAccessToken()).toBeNull();
    expect(assign).toHaveBeenCalledWith("/login");
  });

  it("rejects a reused/rotated refresh cookie without retrying the request", async () => {
    let protectedCalls = 0;
    stubFetch(async (url) => {
      if (url.endsWith("/auth/refresh")) {
        // Backend revokes the whole family when an old token is presented.
        return jsonResponse(
          { message: "Invalid or expired refresh token", statusCode: 401 },
          401
        );
      }
      protectedCalls += 1;
      return unauthorized();
    });

    const client = new ApiClient("https://api.test");
    await signIn(client);
    await expect(client.get("/reports")).rejects.toThrow();

    expect(protectedCalls).toBe(1);
    expect(client.getAccessToken()).toBeNull();
    expect(assign).toHaveBeenCalledTimes(1);
  });

  it("shares a failed refresh across concurrent 401s", async () => {
    let refreshCalls = 0;
    stubFetch(async (url) => {
      if (url.endsWith("/auth/refresh")) {
        refreshCalls += 1;
        return jsonResponse(
          { message: "Invalid or expired refresh token", statusCode: 401 },
          401
        );
      }
      return unauthorized();
    });

    const client = new ApiClient("https://api.test");
    await signIn(client);

    const results = await Promise.allSettled(
      Array.from({ length: 5 }, () => client.get("/reports"))
    );

    expect(results.every((result) => result.status === "rejected")).toBe(true);
    expect(refreshCalls).toBe(1);
    expect(assign).toHaveBeenCalledTimes(1);
  });

  it("revokes server-side and clears memory on logout", async () => {
    let logoutAuth: string | null = null;
    const fetchMock = stubFetch(async (url, init) => {
      if (url.endsWith("/auth/logout")) {
        logoutAuth = authorizationOf(init);
        return okData(null);
      }
      throw new Error(`Unexpected request: ${url}`);
    });

    const client = new ApiClient("https://api.test");
    await signIn(client);
    await client.logout();

    expect(
      fetchMock.mock.calls.filter(([input]) => String(input).endsWith("/auth/logout"))
    ).toHaveLength(1);
    expect(logoutAuth).toBe(`Bearer ${OLD_ACCESS}`);
    expect(
      fetchMock.mock.calls.find(([input]) =>
        String(input).endsWith("/auth/logout")
      )?.[1]?.credentials
    ).toBe("include");
    expect(client.getAccessToken()).toBeNull();
    expect(assign).not.toHaveBeenCalled();
  });

  it("rotates an expired access token before logout", async () => {
    loginExpiresIn = -60; // expired a minute ago
    let refreshCalls = 0;
    let logoutAuth: string | null = null;

    stubFetch(async (url, init) => {
      if (url.endsWith("/auth/refresh")) {
        refreshCalls += 1;
        return okData(rotatedPair());
      }
      if (url.endsWith("/auth/logout")) {
        logoutAuth = authorizationOf(init);
        return okData(null);
      }
      throw new Error(`Unexpected request: ${url}`);
    });

    const client = new ApiClient("https://api.test");
    await signIn(client);
    await client.logout();

    expect(refreshCalls).toBe(1);
    expect(logoutAuth).toBe(`Bearer ${NEW_ACCESS}`);
    expect(client.getAccessToken()).toBeNull();
  });

  it("keeps the new access token after a password change", async () => {
    stubFetch(async (url) => {
      if (url.endsWith("/auth/change-password")) {
        return okData(rotatedPair());
      }
      throw new Error(`Unexpected request: ${url}`);
    });

    const client = new ApiClient("https://api.test");
    await signIn(client);
    await client.changePassword("old", "new");

    expect(client.getAccessToken()).toBe(NEW_ACCESS);
    expectNoBrowserTokens();
  });

  it("does not redirect from a public page when there is no session cookie", async () => {
    stubFetch(async (url) => {
      if (url.endsWith("/auth/refresh")) {
        return jsonResponse(
          { message: "Invalid or expired refresh token", statusCode: 401 },
          401
        );
      }
      throw new Error(`Unexpected request: ${url}`);
    });

    const client = new ApiClient("https://api.test");
    const user = await client.restoreSession();

    expect(user).toBeNull();
    expect(client.getAccessToken()).toBeNull();
    expect(assign).not.toHaveBeenCalled();
  });

  it("restores the session from the refresh cookie after a page reload", async () => {
    let refreshCalls = 0;
    let verifyCalls = 0;

    stubFetch(async (url, init) => {
      if (url.endsWith("/auth/refresh")) {
        refreshCalls += 1;
        expect(init?.credentials).toBe("include");
        return okData(rotatedPair());
      }
      if (url.endsWith("/auth/verify-token")) {
        verifyCalls += 1;
        const presented = JSON.parse(String(init?.body)).token;
        expect(presented).toBe(NEW_ACCESS);
        return okData({ id: "1", email: "user@example.com", role: "admin" });
      }
      throw new Error(`Unexpected request: ${url}`);
    });

    const client = new ApiClient("https://api.test");
    await signIn(client);
    // Simulate a reload: memory is empty, only the httpOnly cookie remains.
    client.clearSession();

    const user = await client.restoreSession();

    expect(user?.email).toBe("user@example.com");
    expect(refreshCalls).toBe(1);
    expect(verifyCalls).toBe(1);
    expect(client.getAccessToken()).toBe(NEW_ACCESS);
    expect(assign).not.toHaveBeenCalled();
    expectNoBrowserTokens();
  });
});
