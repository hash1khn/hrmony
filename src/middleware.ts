import { NextResponse, type NextRequest } from "next/server";
import { serverApiBase } from "@/lib/server-api-base";
import { SITE_URL } from "@/lib/site";
import { tenantSubdomainOf } from "@/lib/tenant-host";

/** Backend ORGANIZATION_RESPONSE_MESSAGES.ERROR.ORGANIZATION_NOT_FOUND, sent with the resolver's 404 */
const ORGANIZATION_NOT_FOUND = "Organization not found";

/** Tenant addresses are private workspaces: keep them out of search results. */
function noIndex<T extends NextResponse>(response: T): T {
  response.headers.set("X-Robots-Tag", "noindex");
  return response;
}

/**
 * True only for the resolver's own "no such organization" answer. Any other 404
 * (a backend without the route, BACKEND_URL pointing at an old deploy) fails open.
 */
async function isOrganizationNotFound(res: Response): Promise<boolean> {
  if (res.status !== 404) {
    await res.body?.cancel();
    return false;
  }
  const body: unknown = await res.json().catch(() => null);
  return (body as { message?: unknown } | null)?.message === ORGANIZATION_NOT_FOUND;
}

export async function middleware(request: NextRequest) {
  const host = request.headers.get("host");
  const label = tenantSubdomainOf(host);
  if (!label) return NextResponse.next();

  // New organizations are created on the main site, never on a tenant address.
  const { pathname, search } = request.nextUrl;
  if (pathname === "/signup" || pathname.startsWith("/signup/")) {
    const target = new URL(`/signup${search}`, SITE_URL);
    if (target.host !== host) return noIndex(NextResponse.redirect(target));
  }

  try {
    const res = await fetch(`${serverApiBase()}/organization/subdomain/${label}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });
    if (await isOrganizationNotFound(res)) {
      return noIndex(NextResponse.rewrite(new URL("/org-not-found", request.url), { status: 404 }));
    }
    if (!res.ok) console.error(`tenant lookup ${label} responded ${res.status}`);
  } catch (error) {
    console.error(`tenant lookup ${label} failed: ${error instanceof Error ? error.name : "unknown"}`);
  }
  return noIndex(NextResponse.next());
}

export const config = {
  matcher: [
    {
      source: "/((?!_next/|api/|org-not-found(?:/|$)|.*\\..*).*)",
      missing: [
        { type: "header", key: "rsc" },
        { type: "header", key: "next-router-prefetch" },
      ],
    },
    // Client-side navigations to /signup carry the RSC header; redirect those too.
    "/signup",
  ],
};
