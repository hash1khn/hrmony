"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import WelcomeBanner from "@/components/WelcomeBanner";
import { apiClient } from "@/lib/api";
import type { Organization, OrganizationStatus } from "@/types/organization.types";
import type { Plan } from "@/types/plan.types";

type Counts = Record<"total" | OrganizationStatus, number>;

interface DashboardData {
  counts: Counts;
  recent: Organization[];
  plans: Plan[];
}

const STATUSES: OrganizationStatus[] = ["active", "pending", "inactive"];

const STATUS_LABEL: Record<OrganizationStatus, string> = {
  active: "Active",
  pending: "Pending",
  inactive: "Inactive",
};

async function loadDashboard(): Promise<DashboardData> {
  // limit: 1 is enough to read pagination.total for each status.
  const [all, plansRes, ...byStatus] = await Promise.all([
    apiClient.searchOrganizations({ page: 1, limit: 5 }),
    apiClient.getPlans({ limit: 100 }),
    ...STATUSES.map((status) => apiClient.searchOrganizations({ page: 1, limit: 1, status })),
  ]);

  const counts = { total: all.data?.pagination?.total ?? 0 } as Counts;
  STATUSES.forEach((status, i) => {
    counts[status] = byStatus[i].data?.pagination?.total ?? 0;
  });

  return {
    counts,
    recent: all.data?.items ?? [],
    plans: plansRes.data?.items ?? [],
  };
}

function Stat({ label, value, href }: { label: string; value: React.ReactNode; href?: string }) {
  const body = (
    <>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
    </>
  );
  return href ? (
    <Link
      href={href}
      className="rounded-lg border bg-card p-4 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {body}
    </Link>
  ) : (
    <div className="rounded-lg border bg-card p-4">{body}</div>
  );
}

const SuperAdminDashboard = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    loadDashboard()
      .then(setData)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Please try again."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const placeholder = loading ? "…" : "—";
  const livePlans = data?.plans.filter((p) => p.is_active && p.is_public).length;
  const subscribers = data?.plans.reduce((sum, p) => sum + (p.subscriber_count ?? 0), 0);

  return (
    <div className="space-y-6">
      <div className="mb-6 sm:mb-8">
        <WelcomeBanner />
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/40 p-4"
        >
          <p className="text-sm">
            <span className="font-medium">Could not load platform figures.</span>{" "}
            <span className="text-muted-foreground">{error}</span>
          </p>
          <Button variant="outline" size="sm" onClick={load}>
            <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      )}

      <section aria-labelledby="platform-figures" className="space-y-3">
        <h2 id="platform-figures" className="text-lg font-semibold">
          Platform
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5" aria-busy={loading}>
          <Stat label="Organizations" value={data?.counts.total ?? placeholder} href="/superadmin/organizations" />
          {STATUSES.map((status) => (
            <Stat key={status} label={STATUS_LABEL[status]} value={data?.counts[status] ?? placeholder} />
          ))}
          <Stat label="Subscribers" value={subscribers ?? placeholder} href="/superadmin/plans" />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
            <div>
              <CardTitle className="text-base">Organizations</CardTitle>
              <CardDescription>Status and size of the first five organizations.</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/superadmin/organizations">
                View all <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {data && data.recent.length === 0 ? (
              <p className="text-sm text-muted-foreground">No organizations have signed up yet.</p>
            ) : (
              <ul className="divide-y">
                {(data?.recent ?? []).map((org) => (
                  <li key={org.id} className="flex items-center justify-between gap-3 py-2.5">
                    <Link
                      href={`/superadmin/organizations/${org.id}`}
                      className="min-w-0 truncate text-sm font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {org.name}
                    </Link>
                    <span className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground">
                      <span className="tabular-nums">{org._count?.users ?? 0} users</span>
                      {org.status && <Badge variant="outline">{STATUS_LABEL[org.status]}</Badge>}
                    </span>
                  </li>
                ))}
                {loading && !data && <li className="py-2.5 text-sm text-muted-foreground">Loading…</li>}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
            <div>
              <CardTitle className="text-base">Plans</CardTitle>
              <CardDescription>
                {livePlans === undefined
                  ? "Plans and their subscribers."
                  : `${livePlans} shown on the pricing page.`}
              </CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/superadmin/plans">
                Manage <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {data && data.plans.length === 0 ? (
              <p className="text-sm text-muted-foreground">No plans yet. Create one on the Plans page.</p>
            ) : (
              <ul className="divide-y">
                {(data?.plans ?? []).map((plan) => (
                  <li key={plan.id} className="flex items-center justify-between gap-3 py-2.5">
                    <span className="min-w-0 truncate text-sm font-medium">{plan.name}</span>
                    <span className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground">
                      <span className="tabular-nums">{plan.subscriber_count ?? 0} subscribers</span>
                      {!plan.is_active ? (
                        <Badge variant="outline">Inactive</Badge>
                      ) : !plan.is_public ? (
                        <Badge variant="outline">Hidden</Badge>
                      ) : null}
                    </span>
                  </li>
                ))}
                {loading && !data && <li className="py-2.5 text-sm text-muted-foreground">Loading…</li>}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
