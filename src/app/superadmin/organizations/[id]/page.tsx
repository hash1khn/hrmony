"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrganizationProfileCard } from "@/components/superadmin/OrganizationProfileCard";
import { OrganizationStatusActions } from "@/components/superadmin/OrganizationStatusActions";
import { OrganizationStatusDialog } from "@/components/superadmin/OrganizationStatusDialog";
import { OrganizationSubscriptionCard } from "@/components/superadmin/OrganizationSubscriptionCard";
import OrganizationFeaturesDialog from "@/components/superadmin/OrganizationFeaturesDialog";
import { ApiError, apiClient } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";
import { formatDateOnly, toLocalDateKey } from "@/lib/dateUtils";
import {
  ORGANIZATION_STATUS_LABELS,
  organizationStatusBadgeVariant,
  type StatusAction,
} from "@/lib/organization-status";
import type { OrganizationDetails, OrganizationStatusChange } from "@/types/organization.types";

const changedBy = (by: OrganizationStatusChange["changed_by"]) => {
  if (!by) return "Unknown";
  const name = [by.first_name, by.last_name].filter(Boolean).join(" ");
  return name || `User #${by.id}`;
};

export default function SuperAdminOrganizationDetailPage() {
  const params = useParams();
  const rawId = String(params?.id ?? "");
  const id = /^\d+$/.test(rawId) ? Number(rawId) : null;
  const [details, setDetails] = useState<OrganizationDetails | null>(null);
  const [loading, setLoading] = useState(id !== null);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(id === null);
  const [action, setAction] = useState<StatusAction | null>(null);
  const [showFeatures, setShowFeatures] = useState(false);
  const { toast } = useToast();
  const loaded = useRef(false);

  const load = useCallback(async () => {
    if (id === null) return;
    setError(null);
    try {
      const res = await apiClient.getOrganizationDetails(id);
      setDetails(res.data ?? null);
      loaded.current = !!res.data;
      setNotFound(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not load organization";
      if (loaded.current) toast({ title: "Could not refresh organization", description: message, variant: "destructive" });
      else if (err instanceof ApiError && err.status === 404) setNotFound(true);
      else setError(message);
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <p className="py-8 text-center text-sm text-muted-foreground">Loading organization...</p>;

  if (notFound || (!error && !details)) {
    return (
      <div className="space-y-4 py-8 text-center">
        <p className="text-lg font-medium">Organization not found</p>
        <Link href="/superadmin/organizations" className="text-sm underline">
          Back to organizations
        </Link>
      </div>
    );
  }

  if (error || !details) {
    return (
      <div className="space-y-4 py-8 text-center">
        <p className="text-sm text-destructive">{error}</p>
        <Button variant="outline" onClick={() => { setLoading(true); load(); }}>
          Retry
        </Button>
      </div>
    );
  }

  const counts = [
    ["employees", "Employees", details.employee_count],
    ["users", "Users", details.user_count],
    ["departments", "Departments", details.department_count],
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link href="/superadmin/organizations" className="text-sm text-muted-foreground underline">
            Back to organizations
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold">{details.name}</h1>
            <Badge variant={organizationStatusBadgeVariant(details.status)}>{ORGANIZATION_STATUS_LABELS[details.status]}</Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <OrganizationStatusActions status={details.status} idleVariant="default" onSelect={setAction} />
          <Button variant="outline" onClick={() => setShowFeatures(true)}>
            Features
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        {counts.map(([key, label, value]) => (
          <Card key={key} className="frosted-glass">
            <CardContent className="pt-6">
              <div className="text-sm text-muted-foreground">{label}</div>
              <div className="text-2xl font-semibold" data-testid={`count-${key}`}>
                {value}
              </div>
            </CardContent>
          </Card>
        ))}
        <Card className="frosted-glass">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">Plan</div>
            <div className="text-2xl font-semibold" data-testid="detail-plan">
              {details.plan?.name ?? "No plan"}
            </div>
          </CardContent>
        </Card>
      </div>

      <OrganizationProfileCard organization={details} onSaved={load} />
      <OrganizationSubscriptionCard organizationId={details.id} subscription={details.subscription} onSaved={load} />

      <Card className="frosted-glass">
        <CardHeader>
          <CardTitle>Status history</CardTitle>
        </CardHeader>
        <CardContent>
          {details.status_history.length === 0 ? (
            <p className="text-sm text-muted-foreground">No status changes yet</p>
          ) : (
            <ul className="space-y-3 text-sm">
              {details.status_history.map((h) => (
                <li key={h.id} className="flex flex-wrap gap-x-3 gap-y-1">
                  <span className="text-muted-foreground">{formatDateOnly(toLocalDateKey(h.changed_at))}</span>
                  <span className="font-medium">{`${ORGANIZATION_STATUS_LABELS[h.from_status]} → ${ORGANIZATION_STATUS_LABELS[h.to_status]}`}</span>
                  <span>{h.reason || "-"}</span>
                  <span className="text-muted-foreground">{`by ${changedBy(h.changed_by)}`}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <OrganizationStatusDialog
        organization={action ? { id: details.id, name: details.name } : null}
        action={action}
        onClose={() => setAction(null)}
        onChanged={load}
      />
      <OrganizationFeaturesDialog
        organization={showFeatures ? { id: details.id, name: details.name } : null}
        onClose={() => setShowFeatures(false)}
      />
    </div>
  );
}
