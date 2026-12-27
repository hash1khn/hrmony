"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import { formatDateOnly } from "@/lib/dateUtils";
import { describeSubscription, SUBSCRIPTION_STATUS_LABELS } from "@/lib/organization-status";
import type { OrganizationSubscription, SubscriptionStatus } from "@/types/organization.types";

interface Props {
  organizationId: number;
  subscription: OrganizationSubscription | null;
  onSaved: () => void;
}

export function OrganizationSubscriptionCard({ organizationId, subscription, onSaved }: Props) {
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<SubscriptionStatus>("active");
  const [startedAt, setStartedAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [trialEndsAt, setTrialEndsAt] = useState("");

  const startEdit = () => {
    setStatus(subscription?.status ?? "active");
    setStartedAt(subscription?.started_at.slice(0, 10) ?? "");
    setEndsAt(subscription?.ends_at?.slice(0, 10) ?? "");
    setTrialEndsAt(subscription?.trial_ends_at?.slice(0, 10) ?? "");
    setEditing(true);
  };

  const save = async () => {
    setSaving(true);
    try {
      await apiClient.upsertOrganizationSubscription(organizationId, {
        status,
        started_at: startedAt,
        ends_at: endsAt || null,
        trial_ends_at: trialEndsAt || null,
      });
      toast({ title: "Subscription saved" });
      setEditing(false);
      onSaved();
    } catch (err) {
      toast({
        title: "Could not save subscription",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Subscription</CardTitle>
        {!editing && (
          <Button variant="outline" size="sm" onClick={startEdit}>
            Edit subscription
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {editing ? (
          <div className="grid max-w-md gap-4">
            <div className="space-y-2">
              <Label htmlFor="organization-subscription-card-status">Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as SubscriptionStatus)}>
                <SelectTrigger id="organization-subscription-card-status" aria-label="Subscription status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SUBSCRIPTION_STATUS_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sub-start">Start date</Label>
              <Input id="sub-start" type="date" value={startedAt} onChange={(e) => setStartedAt(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sub-end">End date</Label>
              <Input id="sub-end" type="date" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sub-trial-end">Trial end</Label>
              <Input id="sub-trial-end" type="date" value={trialEndsAt} onChange={(e) => setTrialEndsAt(e.target.value)} />
            </div>
            <div className="flex gap-2">
              <Button onClick={save} disabled={saving || !startedAt}>
                Save subscription
              </Button>
              <Button variant="outline" onClick={() => setEditing(false)} disabled={saving}>
                Cancel
              </Button>
            </div>
          </div>
        ) : subscription ? (
          <div className="space-y-1 text-sm">
            <div className="font-medium">{describeSubscription(subscription)}</div>
            <div className="text-muted-foreground">Started {formatDateOnly(subscription.started_at)}</div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No subscription recorded</p>
        )}
      </CardContent>
    </Card>
  );
}
