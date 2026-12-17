import { NextResponse, type NextRequest } from "next/server";
import { serverApiBase } from "@/lib/server-api-base";
import { tenantSubdomainOf } from "@/lib/tenant-host";

export async function middleware(request: NextRequest) {
  const label = tenantSubdomainOf(request.headers.get("host"));
  if (!label || request.headers.has("rsc") || request.headers.has("next-router-prefetch")) {
    return NextResponse.next();
  }
  try {
    const res = await fetch(`${serverApiBase()}/organization/subdomain/${label}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });
    if (res.status === 404) {
      return NextResponse.rewrite(new URL("/org-not-found", request.url), { status: 404 });
    }
    if (!res.ok) console.error(`tenant lookup ${label} responded ${res.status}`);
  } catch (error) {
    console.error(`tenant lookup ${label} failed: ${error instanceof Error ? error.name : "unknown"}`);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/|api/|org-not-found|.*\\..*).*)"],
};
