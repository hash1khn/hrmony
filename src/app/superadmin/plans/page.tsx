"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useConfirm } from "@/components/ui/confirm-provider";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import { revalidatePlanPages } from "@/lib/revalidate-plans";
import PlanFormModal from "@/components/superadmin/PlanFormModal";
import type { CreatePlanDto, Plan } from "@/types/plan.types";
import { ErrorState } from "@/components/ui/data-states";

const limit = (value: number | null) => (value === null ? "Unlimited" : value.toLocaleString("en-US"));

const price = (plan: Plan) => {
  if (plan.is_custom_pricing || plan.price_monthly === null) return "Custom";
  return `${plan.currency} ${plan.price_monthly} / mo · ${plan.price_yearly ?? "—"} / yr`;
};

export default function SuperAdminPlansPage() {
  const { toast } = useToast();
  const confirm = useConfirm();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Plan | null>(null);
  const [deleting, setDeleting] = useState<Plan | null>(null);

  const loadPlans = useCallback(async () => {
    try {
      const response = await apiClient.getPlans({ limit: 100 });
      setPlans(response.data?.items ?? []);
      setFailed(false);
    } catch (err) {
      setFailed(true);
      toast({
        title: "Could not load plans",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const guarded = async (run: () => Promise<unknown>) => {
    setRefreshing(true);
    try {
      await run();
    } finally {
      setRefreshing(false);
    }
  };

  /** Refresh the public pages after any change and tell the user if that failed. */
  const afterChange = (title: string) =>
    guarded(async () => {
      const [refreshed] = await Promise.all([revalidatePlanPages(), loadPlans()]);
      toast({
        title,
        description: refreshed
          ? "The landing page has been refreshed."
          : "Saved, but the landing page may take up to an hour to update.",
      });
    });

  /** Only one plan can be "Most popular". Pass null while the new plan has no id yet. */
  const unfeatureOthers = (keepId: number | null) =>
    Promise.all(
      plans.filter((p) => p.is_featured && p.id !== keepId).map((p) => apiClient.updatePlan(p.id, { is_featured: false }))
    );

  const handleSubmit = async (data: CreatePlanDto) => {
    if (editing) {
      await apiClient.updatePlan(editing.id, data);
    } else {
      await apiClient.createPlan(data);
    }
    if (data.is_featured) await unfeatureOthers(editing?.id ?? null);
    const wasEditing = !!editing;
    setModalOpen(false);
    setEditing(null);
    await afterChange(wasEditing ? "Plan updated" : "Plan created");
  };

  const toggle = async (plan: Plan, field: "is_active" | "is_public" | "is_featured", value: boolean) => {
    if (field === "is_public" ? plan.is_active : field === "is_active" && plan.is_public) {
      const hides = !value;
      const confirmed = await confirm({
        title: hides ? `Hide ${plan.name} from the landing page?` : `Show ${plan.name} on the landing page?`,
        description:
          field === "is_active"
            ? `Visitors ${hides ? "will no longer" : "will"} be able to choose this plan at signup. The public page changes right away.`
            : "The public pricing section changes right away.",
        confirmLabel: hides ? "Hide plan" : "Show plan",
        destructive: hides,
      });
      if (!confirmed) return;
    }
    // Show the result at once; loadPlans puts the saved state back if the request fails.
    setPlans((prev) =>
      prev.map((p) => {
        if (p.id === plan.id) return { ...p, [field]: value };
        return field === "is_featured" && value ? { ...p, is_featured: false } : p;
      })
    );
    try {
      await guarded(async () => {
        await apiClient.updatePlan(plan.id, { [field]: value });
        if (field === "is_featured" && value) {
          await unfeatureOthers(plan.id);
        }
      });
      await afterChange("Plan updated");
    } catch (err) {
      await loadPlans();
      toast({
        title: "Update failed",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    }
  };

  const move = async (index: number, direction: -1 | 1) => {
    const next = [...plans];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setPlans(next);
    try {
      await apiClient.reorderPlans(next.map((p) => p.id));
      await afterChange("Order updated");
    } catch (err) {
      toast({
        title: "Reorder failed",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
      await guarded(loadPlans);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    const plan = deleting;
    setDeleting(null);
    try {
      await apiClient.deletePlan(plan.id);
      await afterChange("Plan deleted");
    } catch (err) {
      toast({
        title: "Could not delete plan",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Plans &amp; pricing</h1>
          <p className="text-sm text-muted-foreground">
            Everything here drives the public pricing section and the limits enforced for each organization.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          New plan
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All plans</CardTitle>
          <CardDescription>
            Order here is the order shown on the landing page.
            {refreshing && <span className="ml-2">Updating...</span>}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Loading plans...</p>
          ) : failed && plans.length === 0 ? (
            <ErrorState title="Could not load plans." onRetry={loadPlans} />
          ) : plans.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No plans yet. Create one, or run <code>npm run seed:plans</code> in the backend.
            </p>
          ) : (
            <Table containerLabel="Plans table">
              <TableHeader>
                <TableRow>
                  <TableHead>Plan</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Users</TableHead>
                  <TableHead>Jobs</TableHead>
                  <TableHead>Resumes / mo</TableHead>
                  <TableHead>Orgs</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead>Public</TableHead>
                  <TableHead>Popular</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {plans.map((plan, index) => (
                  <TableRow key={plan.id}>
                    <TableCell>
                      <div className="font-medium">{plan.name}</div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {plan.slug}
                        {plan.is_default && <Badge variant="secondary">Default</Badge>}
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{price(plan)}</TableCell>
                    <TableCell>{limit(plan.max_users)}</TableCell>
                    <TableCell>{limit(plan.max_jobs)}</TableCell>
                    <TableCell>{limit(plan.max_resumes_per_month)}</TableCell>
                    <TableCell>{plan.subscriber_count ?? 0}</TableCell>
                    <TableCell>
                      <Switch aria-label={`${plan.name} active`} checked={plan.is_active} disabled={refreshing || (plan.is_default && plan.is_active)} onCheckedChange={(v) => toggle(plan, "is_active", v)} />
                    </TableCell>
                    <TableCell>
                      <Switch aria-label={`${plan.name} public`} checked={plan.is_public} disabled={refreshing} onCheckedChange={(v) => toggle(plan, "is_public", v)} />
                    </TableCell>
                    <TableCell>
                      <Switch aria-label={`${plan.name} most popular`} checked={plan.is_featured} disabled={refreshing} onCheckedChange={(v) => toggle(plan, "is_featured", v)} />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" aria-label={`Move ${plan.name} up`} disabled={refreshing || index === 0} onClick={() => move(index, -1)}>
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label={`Move ${plan.name} down`} disabled={refreshing || index === plans.length - 1} onClick={() => move(index, 1)}>
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${plan.name}`}
                          disabled={refreshing}
                          onClick={() => {
                            setEditing(plan);
                            setModalOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${plan.name}`}
                          title={plan.subscriber_count ? "Organizations are on this plan, so it cannot be deleted" : undefined}
                          disabled={refreshing || !!plan.subscriber_count} onClick={() => setDeleting(plan)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <PlanFormModal
        isOpen={modalOpen}
        plan={editing}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.name ?? ""}?`}
        description="This removes the plan permanently."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
