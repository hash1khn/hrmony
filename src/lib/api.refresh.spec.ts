import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiClient, ApiError } from "@/lib/api";

/**
 * The session lives in HttpOnly access + refresh cookies set by the backend.
 * The client never sees a token: it sends `credentials: "include"`, and on a
 * 401 it calls POST /auth/refresh once (shared by concurrent callers), then
 * replays the request. When refresh fails it notifies `onSessionExpired`
 * listeners (AuthContext signs the user out).
 */

const BASE = "https://api.test";

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({ "content-type": "application/json" }),
    text: async () => JSON.stringify(body),
  } as Response;
}

const okData = (data: unknown) =>
  jsonResponse({ data, status: 200, message: "ok" });

const unauthorized = () =>
  jsonResponse({ message: "Unauthorized", statusCode: 401 }, 401);

const refreshRejected = () =>
  jsonResponse(
    { message: "Invalid or expired refresh token", statusCode: 401 },
    401
  );

/** Backend refresh: rotates the cookies and returns `data: null`. */
const refreshOk = () => okData(null);

type Handler = (path: string, init?: RequestInit) => Promise<Response>;

function stubFetch(handler: Handler) {
  const fetchMock = vi.fn(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      return handler(url.slice(BASE.length), init);
    }
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function callsTo(fetchMock: ReturnType<typeof stubFetch>, path: string) {
  return fetchMock.mock.calls.filter(([input]) => String(input) === BASE + path);
}

beforeEach(() => {
  // Request failures are logged; keep test output quiet.
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("cookie session", () => {
  it("sends cookies on every request and never an Authorization header", async () => {
    const fetchMock = stubFetch(async (path) => {
      if (path === "/auth/login") {
        return okData({ user: { id: "1", email: "u@example.com", role: "admin" } });
      }
      if (path === "/reports") return okData({ ok: true });
      throw new Error(`Unexpected request: ${path}`);
    });
    const client = new ApiClient(BASE);

    await client.login({ email: "u@example.com", password: "secret" });
    await client.get("/reports");

    for (const [, init] of fetchMock.mock.calls) {
      expect(init?.credentials).toBe("include");
      expect(new Headers(init?.headers as HeadersInit).get("Authorization")).toBeNull();
    }
  });

  it("restores the session on reload: /auth/me 401 -> refresh -> retry", async () => {
    let meCalls = 0;
    const fetchMock = stubFetch(async (path, init) => {
      if (path === "/auth/refresh") {
        expect(init?.method).toBe("POST");
        expect(init?.credentials).toBe("include");
        return refreshOk();
      }
      if (path === "/auth/me") {
        meCalls += 1;
        return meCalls === 1
          ? unauthorized()
          : okData({ id: "1", email: "u@example.com", role: "admin" });
      }
      throw new Error(`Unexpected request: ${path}`);
    });
    const client = new ApiClient(BASE);
    const expired = vi.fn();
    client.onSessionExpired(expired);

    const response = await client.getCurrentUser();

    expect(response.data?.email).toBe("u@example.com");
    expect(callsTo(fetchMock, "/auth/refresh")).toHaveLength(1);
    expect(meCalls).toBe(2);
    expect(expired).not.toHaveBeenCalled();
  });
});

describe("refreshSession (single flight)", () => {
  it("refreshes exactly once and retries every concurrent 401", async () => {
    let refreshed = false;
    let expiredCalls = 0;
    const fetchMock = stubFetch(async (path) => {
      if (path === "/auth/refresh") {
        // Resolve on a later tick so all 401s queue on the same promise.
        await new Promise((resolve) => setTimeout(resolve, 5));
        refreshed = true;
        return refreshOk();
      }
      if (path === "/reports") {
        if (refreshed) return okData({ ok: true });
        expiredCalls += 1;
        return unauthorized();
      }
      throw new Error(`Unexpected request: ${path}`);
    });
    const client = new ApiClient(BASE);
    const expired = vi.fn();
    client.onSessionExpired(expired);

    const results = await Promise.all(
      Array.from({ length: 8 }, () => client.get<{ ok: boolean }>("/reports"))
    );

    expect(results.every((r) => r.data?.ok === true)).toBe(true);
    expect(callsTo(fetchMock, "/auth/refresh")).toHaveLength(1);
    expect(expiredCalls).toBe(8);
    expect(expired).not.toHaveBeenCalled();
  });

  it("shares one in-flight promise between direct callers", async () => {
    const fetchMock = stubFetch(async () => refreshOk());
    const client = new ApiClient(BASE);

    const [a, b, c] = await Promise.all([
      client.refreshSession(),
      client.refreshSession(),
      client.refreshSession(),
    ]);

    expect([a, b, c]).toEqual([true, true, true]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("starts a new refresh once the previous one has settled", async () => {
    const fetchMock = stubFetch(async () => refreshOk());
    const client = new ApiClient(BASE);

    await client.refreshSession();
    await client.refreshSession();

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("resolves false (never throws) when the refresh request fails on the network", async () => {
    stubFetch(async () => {
      throw new TypeError("Failed to fetch");
    });
    const client = new ApiClient(BASE);

    await expect(client.refreshSession()).resolves.toBe(false);
  });
});

describe("failed refresh -> sign out", () => {
  it("rejects with a 401 ApiError and notifies session-expired listeners", async () => {
    let protectedCalls = 0;
    const fetchMock = stubFetch(async (path) => {
      if (path === "/auth/refresh") return refreshRejected();
      protectedCalls += 1;
      return unauthorized();
    });
    const client = new ApiClient(BASE);
    const expired = vi.fn();
    client.onSessionExpired(expired);

    const error = await client.get("/reports").catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(401);
    expect(callsTo(fetchMock, "/auth/refresh")).toHaveLength(1);
    // The original request is not replayed when refresh fails.
    expect(protectedCalls).toBe(1);
    expect(expired).toHaveBeenCalled();
  });

  it("shares a failed refresh across concurrent 401s", async () => {
    const fetchMock = stubFetch(async (path) => {
      if (path === "/auth/refresh") {
        await new Promise((resolve) => setTimeout(resolve, 5));
        return refreshRejected();
      }
      return unauthorized();
    });
    const client = new ApiClient(BASE);
    const expired = vi.fn();
    client.onSessionExpired(expired);

    const results = await Promise.allSettled(
      Array.from({ length: 5 }, () => client.get("/reports"))
    );

    expect(results.every((r) => r.status === "rejected")).toBe(true);
    expect(callsTo(fetchMock, "/auth/refresh")).toHaveLength(1);
    expect(expired).toHaveBeenCalled();
  });

  it("treats a network failure during refresh as an expired session", async () => {
    stubFetch(async (path) => {
      if (path === "/auth/refresh") throw new TypeError("Failed to fetch");
      return unauthorized();
    });
    const client = new ApiClient(BASE);
    const expired = vi.fn();
    client.onSessionExpired(expired);

    await expect(client.get("/reports")).rejects.toBeInstanceOf(ApiError);
    expect(expired).toHaveBeenCalled();
  });

  it("stops notifying a listener after it unsubscribes", async () => {
    stubFetch(async (path) => {
      if (path === "/auth/refresh") return refreshRejected();
      return unauthorized();
    });
    const client = new ApiClient(BASE);
    const expired = vi.fn();
    const unsubscribe = client.onSessionExpired(expired);
    unsubscribe();

    await expect(client.get("/reports")).rejects.toThrow();
    expect(expired).not.toHaveBeenCalled();
  });

  it("replays a request at most once, even if the retry is also a 401", async () => {
    let protectedCalls = 0;
    const fetchMock = stubFetch(async (path) => {
      if (path === "/auth/refresh") return refreshOk();
      protectedCalls += 1;
      return unauthorized();
    });
    const client = new ApiClient(BASE);

    await expect(client.get("/reports")).rejects.toBeInstanceOf(ApiError);
    expect(callsTo(fetchMock, "/auth/refresh")).toHaveLength(1);
    expect(protectedCalls).toBe(2);
  });
});

describe("auth endpoints that must not trigger refresh", () => {
  it.each([
    ["/auth/login", (c: ApiClient) => c.login({ email: "u@example.com", password: "bad" })],
    ["/auth/signup", (c: ApiClient) => c.signup({ email: "u@example.com", password: "x", first_name: "U", last_name: "X" })],
    ["/auth/reset-password", (c: ApiClient) => c.resetPassword("token", "new")],
  ])("a 401 from %s is returned as-is", async (path, call) => {
    const fetchMock = stubFetch(async (p) => {
      if (p === path) {
        return jsonResponse({ message: "Invalid credentials", statusCode: 401 }, 401);
      }
      throw new Error(`Unexpected request: ${p}`);
    });
    const client = new ApiClient(BASE);
    const expired = vi.fn();
    client.onSessionExpired(expired);

    await expect(call(client)).rejects.toThrow("Invalid credentials");
    expect(callsTo(fetchMock, "/auth/refresh")).toHaveLength(0);
    expect(expired).not.toHaveBeenCalled();
  });

  it("logout posts to /auth/logout and swallows a 401 without refreshing", async () => {
    const fetchMock = stubFetch(async (path) => {
      if (path === "/auth/logout") return unauthorized();
      throw new Error(`Unexpected request: ${path}`);
    });
    const client = new ApiClient(BASE);

    await expect(client.logout()).resolves.toBeUndefined();
    const [logoutCall] = callsTo(fetchMock, "/auth/logout");
    expect(logoutCall?.[1]?.method).toBe("POST");
    expect(logoutCall?.[1]?.credentials).toBe("include");
    expect(callsTo(fetchMock, "/auth/refresh")).toHaveLength(0);
  });
});
