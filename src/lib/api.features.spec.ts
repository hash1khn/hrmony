import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiClient, ApiError } from "@/lib/api";

const BASE = "https://api.test";
const NOTICE = "This module is turned off for your organization.";

function jsonResponse(body: unknown, status: number): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({ "content-type": "application/json" }),
    text: async () => JSON.stringify(body),
    json: async () => body,
  } as Response;
}

const forbidden = (message: string) => jsonResponse({ message, statusCode: 403 }, 403);

function stubFetch(response: () => Response) {
  const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>(async () => response());
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("ApiClient feature refusals", () => {
  it("turns a feature 403 into the notice and tells the listeners", async () => {
    stubFetch(() => forbidden('Feature "payroll" is not enabled for your organization'));
    const client = new ApiClient(BASE);
    const listener = vi.fn();
    client.onFeatureDisabled(listener);

    const error = await client.getOrganizationFeatures(3).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(403);
    expect((error as ApiError).message).toBe(NOTICE);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("recognises the refusal for a route that needs one of several features", async () => {
    stubFetch(() => forbidden('Feature "attendance" or "leave" is not enabled for your organization'));
    const client = new ApiClient(BASE);
    const listener = vi.fn();
    client.onFeatureDisabled(listener);

    await expect(client.getOrganizationFeatures(3)).rejects.toThrow(NOTICE);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("keeps any other 403 as it is and does not tell the listeners", async () => {
    stubFetch(() => forbidden("Forbidden resource"));
    const client = new ApiClient(BASE);
    const listener = vi.fn();
    client.onFeatureDisabled(listener);

    await expect(client.getOrganizationFeatures(3)).rejects.toThrow("Forbidden resource");
    expect(listener).not.toHaveBeenCalled();
  });

  it("does not treat a feature message on another status as a refusal", async () => {
    stubFetch(() => jsonResponse({ message: 'Feature "payroll" is not enabled for your organization', statusCode: 400 }, 400));
    const client = new ApiClient(BASE);
    const listener = vi.fn();
    client.onFeatureDisabled(listener);

    await expect(client.getOrganizationFeatures(3)).rejects.toThrow('Feature "payroll" is not enabled for your organization');
    expect(listener).not.toHaveBeenCalled();
  });

  it("stops telling a listener after it unsubscribes", async () => {
    stubFetch(() => forbidden('Feature "payroll" is not enabled for your organization'));
    const client = new ApiClient(BASE);
    const listener = vi.fn();
    const unsubscribe = client.onFeatureDisabled(listener);
    unsubscribe();

    await expect(client.getOrganizationFeatures(3)).rejects.toThrow(NOTICE);
    expect(listener).not.toHaveBeenCalled();
  });

  it("handles a feature 403 on a report export the same way", async () => {
    const fetchMock = stubFetch(() => forbidden('Feature "payroll" is not enabled for your organization'));
    const client = new ApiClient(BASE);
    const listener = vi.fn();
    client.onFeatureDisabled(listener);

    await expect(client.downloadReport("payroll", "csv")).rejects.toThrow(NOTICE);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toBe(`${BASE}/reports/payroll/export?format=csv`);
  });
});
