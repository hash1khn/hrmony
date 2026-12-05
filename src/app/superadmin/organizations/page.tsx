"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import OrganizationFeaturesDialog from "@/components/superadmin/OrganizationFeaturesDialog";
import type { Organization } from "@/types/organization.types";
import type { Plan } from "@/types/plan.types";

const NO_PLAN = "none";
const PAGE_SIZE = 20;

export default function SuperAdminOrganizationsPage() {
  const { toast } = useToast();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [featuresOrg, setFeaturesOrg] = useState<Organization | null>(null);

  const showError = useCallback(
    (title: string, err: unknown) =>
      toast({
        title,
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      }),
    [toast]
  );

  useEffect(() => {
    apiClient
      .getPlans({ limit: 100 })
      .then((res) => setPlans(res.data?.items ?? []))
      .catch((err) => showError("Could not load plans", err));
  }, [showError]);

  useEffect(() => {
    setLoading(true);
    apiClient
      .searchOrganizations({ page, limit: PAGE_SIZE, search: query || undefined })
      .then((res) => {
        setOrganizations(res.data?.items ?? []);
        setPages(res.data?.pagination?.pages ?? 1);
      })
      .catch((err) => showError("Could not load organizations", err))
      .finally(() => setLoading(false));
  }, [page, query, showError]);

  const assignPlan = async (org: Organization, value: string) => {
    const planId = value === NO_PLAN ? null : Number(value);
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Organizations</h1>
        <p className="text-sm text-muted-foreground">
          Assign each organization a plan. Organizations without a plan have no limits.
        </p>
      </div>

      <Card className="frosted-glass">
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
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {loading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Loading organizations...</p>
          ) : organizations.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No organizations found.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Organization</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Users</TableHead>
                  <TableHead className="min-w-[200px]">Plan</TableHead>
                  <TableHead>Features</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {organizations.map((org) => (
                  <TableRow key={org.id}>
                    <TableCell>
                      <div className="font-medium">{org.name}</div>
                      <div className="text-xs text-muted-foreground">{org.email}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={org.status === "active" ? "default" : "secondary"}>{org.status ?? "unknown"}</Badge>
                    </TableCell>
                    <TableCell>{org._count?.users ?? 0}</TableCell>
                    <TableCell>
                      <Select
                        value={org.plan_id ? String(org.plan_id) : NO_PLAN}
                        disabled={savingId === org.id}
                        onValueChange={(v) => assignPlan(org, v)}
                      >
                        <SelectTrigger aria-label={`Plan for ${org.name}`}>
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
                    <TableCell>
                      <Button variant="outline" size="sm" aria-label={`Features for ${org.name}`} onClick={() => setFeaturesOrg(org)}>
                        Features
                      </Button>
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
    </div>
  );
}
