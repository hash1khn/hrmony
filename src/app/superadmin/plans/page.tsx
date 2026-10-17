"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import { revalidatePlanPages } from "@/lib/revalidate-plans";
import PlanFormModal from "@/components/superadmin/PlanFormModal";
import type { CreatePlanDto, Plan } from "@/types/plan.types";

const limit = (value: number | null) => (value === null ? "Unlimited" : value.toLocaleString("en-US"));

const price = (plan: Plan) => {
  if (plan.is_custom_pricing || plan.price_monthly === null) return "Custom";
  return `${plan.currency} ${plan.price_monthly} / mo · ${plan.price_yearly ?? "-"} / yr`;
};

export default function SuperAdminPlansPage() {
  const { toast } = useToast();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Plan | null>(null);
  const [deleting, setDeleting] = useState<Plan | null>(null);

  const loadPlans = useCallback(async () => {
    try {
      const response = await apiClient.getPlans({ limit: 100 });
      setPlans(response.data?.items ?? []);
    } catch (err) {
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

  /** Refresh the public pages after any change and tell the user if that failed. */
  const afterChange = async (title: string) => {
    const refreshed = await revalidatePlanPages();
    toast({
      title,
      description: refreshed
        ? "The landing page has been refreshed."
        : "Saved, but the landing page may take up to an hour to update.",
    });
    await loadPlans();
  };

  const handleSubmit = async (data: CreatePlanDto) => {
    if (editing) {
      await apiClient.updatePlan(editing.id, data);
    } else {
      await apiClient.createPlan(data);
    }
    const wasEditing = !!editing;
    setModalOpen(false);
    setEditing(null);
    await afterChange(wasEditing ? "Plan updated" : "Plan created");
  };

  const toggle = async (plan: Plan, field: "is_active" | "is_public" | "is_featured", value: boolean) => {
    try {
      await apiClient.updatePlan(plan.id, { [field]: value });
      await afterChange("Plan updated");
    } catch (err) {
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
      await loadPlans();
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
          <h1 className="text-2xl font-semibold">Plans &amp; pricing</h1>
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

      <Card className="frosted-glass">
        <CardHeader>
          <CardTitle>All plans</CardTitle>
          <CardDescription>Order here is the order shown on the landing page.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {loading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Loading plans...</p>
          ) : plans.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No plans yet. Create one, or run <code>npm run seed:plans</code> in the backend.
            </p>
          ) : (
            <Table>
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
                      <Switch aria-label={`${plan.name} active`} checked={plan.is_active} disabled={plan.is_default && plan.is_active} onCheckedChange={(v) => toggle(plan, "is_active", v)} />
                    </TableCell>
                    <TableCell>
                      <Switch aria-label={`${plan.name} public`} checked={plan.is_public} onCheckedChange={(v) => toggle(plan, "is_public", v)} />
                    </TableCell>
                    <TableCell>
                      <Switch aria-label={`${plan.name} most popular`} checked={plan.is_featured} onCheckedChange={(v) => toggle(plan, "is_featured", v)} />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" aria-label={`Move ${plan.name} up`} disabled={index === 0} onClick={() => move(index, -1)}>
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label={`Move ${plan.name} down`} disabled={index === plans.length - 1} onClick={() => move(index, 1)}>
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${plan.name}`}
                          onClick={() => {
                            setEditing(plan);
                            setModalOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label={`Delete ${plan.name}`} onClick={() => setDeleting(plan)}>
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

      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the plan permanently. Plans assigned to organizations cannot be deleted, so deactivate those instead.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
