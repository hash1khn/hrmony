"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useConfirm } from "@/components/ui/confirm-provider";
import { useToast } from "@/components/ui/use-toast";
import { StatusBadge } from "@/components/StatusBadge";
import { OrganizationStatusActions } from "@/components/superadmin/OrganizationStatusActions";
import { OrganizationStatusDialog } from "@/components/superadmin/OrganizationStatusDialog";
import { useErrorToast } from "@/hooks/useErrorToast";
import { apiClient } from "@/lib/api";
import OrganizationFeaturesDialog from "@/components/superadmin/OrganizationFeaturesDialog";
import {
  describeSubscription,
  ORGANIZATION_STATUS_LABELS,
  type StatusAction,
} from "@/lib/organization-status";
import type { Organization, OrganizationStatus } from "@/types/organization.types";
import type { Plan } from "@/types/plan.types";
import { ErrorState } from "@/components/ui/data-states";

const NO_PLAN = "none";
const ALL = "all";
const PAGE_SIZE = 20;

export default function SuperAdminOrganizationsPage() {
  const { toast } = useToast();
  const confirm = useConfirm();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [featuresOrg, setFeaturesOrg] = useState<Organization | null>(null);
  const [statusFilter, setStatusFilter] = useState(ALL);
  const [planFilter, setPlanFilter] = useState(ALL);
  const [pendingCount, setPendingCount] = useState(0);
  const [reload, setReload] = useState(0);
  const [target, setTarget] = useState<{ org: Organization; action: StatusAction } | null>(null);

  const showError = useErrorToast();

  useEffect(() => {
    apiClient
      .getPlans({ limit: 100 })
      .then((res) => setPlans(res.data?.items ?? []))
      .catch((err) => showError("Could not load plans", err));
  }, [showError]);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setFailed(false);
    apiClient
      .searchOrganizations({
        page,
        limit: PAGE_SIZE,
        search: query || undefined,
        status: statusFilter === ALL ? undefined : (statusFilter as OrganizationStatus),
        plan_id: planFilter === ALL ? undefined : Number(planFilter),
      })
      .then((res) => {
        if (ignore) return;
        const total = res.data?.pagination?.pages ?? 1;
        setOrganizations(res.data?.items ?? []);
        setPages(total);
        if (total < page) setPage(Math.max(1, total));
      })
      .catch((err) => {
        if (ignore) return;
        setFailed(true);
        showError("Could not load organizations", err);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [page, query, statusFilter, planFilter, reload, showError]);

  useEffect(() => {
    let ignore = false;
    apiClient
      .searchOrganizations({ status: "pending", limit: 1 })
      .then((res) => {
        if (!ignore) setPendingCount(res.data?.pagination?.total ?? 0);
      })
      .catch(() => {
        if (!ignore) setPendingCount(0);
      });
    return () => {
      ignore = true;
    };
  }, [reload]);

  const assignPlan = async (org: Organization, value: string) => {
    const planId = value === NO_PLAN ? null : Number(value);
    const planName = (id: number | null | undefined) =>
      id ? plans.find((p) => p.id === id)?.name ?? "current plan" : "No plan (unlimited)";
    const confirmed = await confirm({
      title: `Change the plan for ${org.name}?`,
      description: `${planName(org.plan_id)} → ${planName(planId)}. The new limits apply immediately.`,
      confirmLabel: "Change plan",
      destructive: false,
    });
    if (!confirmed) return;
    setSavingId(org.id);
    try {
      await apiClient.updateOrganization(org.id, { plan_id: planId });
      setOrganizations((prev) => prev.map((o) => (o.id === org.id ? { ...o, plan_id: planId } : o)));
      toast({ title: "Plan assigned", description: `${org.name} plan updated.` });
    } catch (err) {
      showError("Could not assign plan", err);
    } finally {
      setSavingId(null);
    }
  };

  const changeFilter = (set: (value: string) => void) => (value: string) => {
    setPage(1);
    set(value);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Organizations</h1>
        <p className="text-sm text-muted-foreground">
          Assign each organization a plan. Organizations without a plan have no limits.
        </p>
      </div>

      {pendingCount > 0 && (
        <div className="flex items-center justify-between rounded-md border bg-card p-3 text-sm">
          <span>
            {pendingCount} {pendingCount === 1 ? "organization" : "organizations"} awaiting approval
          </span>
          <Button size="sm" onClick={() => {
              setSearch("");
              setQuery("");
              setPlanFilter(ALL);
              changeFilter(setStatusFilter)("pending");
            }}>
            Review
          </Button>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>All organizations</CardTitle>
          <CardDescription>Search by name, email or phone.</CardDescription>
          <form
            className="relative max-w-sm pt-2"
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              setQuery(search.trim());
            }}
          >
            <Search className="absolute left-3 top-1/2 mt-1 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input aria-label="Search organizations" className="pl-9" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </form>
          <div className="flex flex-wrap gap-3 pt-2">
            <Select value={statusFilter} onValueChange={changeFilter(setStatusFilter)}>
              <SelectTrigger aria-label="Filter by status" className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All statuses</SelectItem>
                {(Object.keys(ORGANIZATION_STATUS_LABELS) as OrganizationStatus[]).map((s) => (
                  <SelectItem key={s} value={s}>
                    {ORGANIZATION_STATUS_LABELS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={planFilter} onValueChange={changeFilter(setPlanFilter)}>
              <SelectTrigger aria-label="Filter by plan" className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All plans</SelectItem>
                {plans.map((plan) => (
                  <SelectItem key={plan.id} value={String(plan.id)}>
                    {plan.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Loading organizations...</p>
          ) : failed ? (
            <ErrorState title="Could not load organizations." onRetry={() => setReload((n) => n + 1)} />
          ) : organizations.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No organizations found.</p>
          ) : (
            <Table containerLabel="Organizations table">
              <TableHeader>
                <TableRow>
                  <TableHead>Organization</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="min-w-[200px]">Plan</TableHead>
                  <TableHead>Employees</TableHead>
                  <TableHead>Subscription</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {organizations.map((org) => (
                  <TableRow key={org.id}>
                    <TableCell>
                      <Link href={`/superadmin/organizations/${org.id}`} className="font-medium hover:underline">
                        {org.name}
                      </Link>
                      <div className="text-xs text-muted-foreground">{org.email}</div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={org.status ?? "Unknown"} />
                    </TableCell>
                    <TableCell>
                      <Select
                        value={org.plan_id ? String(org.plan_id) : NO_PLAN}
                        disabled={savingId === org.id}
                        onValueChange={(v) => assignPlan(org, v)}
                      >
                        <SelectTrigger className="min-w-[200px]" aria-label={`Plan for ${org.name}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={NO_PLAN}>No plan (unlimited)</SelectItem>
                          {plans.map((plan) => (
                            <SelectItem key={plan.id} value={String(plan.id)} disabled={!plan.is_active && plan.id !== org.plan_id}>
                              {plan.name}
                              {!plan.is_active ? " (inactive)" : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>{org.employee_count ?? 0}</TableCell>
                    <TableCell>{describeSubscription(org.organization_subscription)}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-2">
                        <OrganizationStatusActions
                          status={org.status}
                          idleVariant="outline"
                          onSelect={(action) => setTarget({ org, action })}
                        />
                        <Button variant="outline" size="sm" aria-label={`Features for ${org.name}`} onClick={() => setFeaturesOrg(org)}>
                          Features
                        </Button>
                        <Button asChild size="sm" variant="ghost">
                          <Link href={`/superadmin/organizations/${org.id}`}>View</Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {pages > 1 && (
            <div className="mt-4 flex items-center justify-end gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {page} of {pages}
              </span>
              <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <OrganizationFeaturesDialog organization={featuresOrg} onClose={() => setFeaturesOrg(null)} />
      <OrganizationStatusDialog
        organization={target?.org ?? null}
        action={target?.action ?? null}
        onClose={() => setTarget(null)}
        onChanged={() => setReload((n) => n + 1)}
      />
    </div>
  );
}
