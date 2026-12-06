"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import { FEATURE_LABELS, FEATURE_NOTES } from "@/lib/features";
import type { ApiResponse, FeatureKey, OrganizationFeatureState } from "@/types/auth.types";
import type { Organization } from "@/types/organization.types";

interface OrganizationFeaturesDialogProps {
  organization: Organization | null;
  onClose: () => void;
}

export default function OrganizationFeaturesDialog({ organization, onClose }: OrganizationFeaturesDialogProps) {
  const { toast } = useToast();
  const [loaded, setLoaded] = useState<{ orgId: number; list: OrganizationFeatureState[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const orgId = organization?.id;
  const openOrgId = useRef(orgId);
  openOrgId.current = orgId;
  const writeOrgId = useRef<number | null>(null);
  const features = loaded && loaded.orgId === orgId ? loaded.list : [];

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
    if (orgId === undefined) return;
    let cancelled = false;
    setLoaded(null);
    setBusy(writeOrgId.current === orgId);
    setLoadFailed(false);
    setLoading(true);
    apiClient
      .getOrganizationFeatures(orgId)
      .then((res) => {
        if (!cancelled && writeOrgId.current !== orgId) setLoaded({ orgId, list: res.data ?? [] });
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadFailed(true);
        showError("Could not load features", err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [orgId, attempt, showError]);

  const change = async (
    request: () => Promise<ApiResponse<OrganizationFeatureState[]>>,
    errorTitle: string,
  ) => {
    const requestOrgId = orgId as number;
    writeOrgId.current = requestOrgId;
    setBusy(true);
    try {
      const res = await request();
      if (openOrgId.current === requestOrgId) setLoaded({ orgId: requestOrgId, list: res.data ?? [] });
    } catch (err) {
      if (openOrgId.current === requestOrgId) showError(errorTitle, err);
    } finally {
      writeOrgId.current = null;
      if (openOrgId.current === requestOrgId) setBusy(false);
    }
  };

  const toggle = (key: FeatureKey, enabled: boolean) =>
    change(() => apiClient.setOrganizationFeature(orgId as number, key, enabled), "Could not update feature");

  const reset = (key: FeatureKey) =>
    change(() => apiClient.resetOrganizationFeature(orgId as number, key), "Could not reset feature");

  return (
    <Dialog open={!!organization} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Organization features</DialogTitle>
          <DialogDescription>{organization?.name}</DialogDescription>
        </DialogHeader>
        {loading ? (
          <p className="py-6 text-center text-sm text-muted-foreground">Loading features...</p>
        ) : loadFailed ? (
          <div className="flex flex-col items-center gap-3 py-6">
            <p role="alert" className="text-sm text-destructive">Could not load features.</p>
            <Button variant="outline" size="sm" onClick={() => setAttempt((n) => n + 1)}>Retry</Button>
          </div>
        ) : (
          <ul className="divide-y">
            {features.map((f) => {
              const label = FEATURE_LABELS[f.key] ?? f.key;
              const note = FEATURE_NOTES[f.key];
              return (
                <li key={f.key} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="font-medium">{label}</div>
                    {note && (
                      <div id={`feature-note-${f.key}`} className="text-xs text-muted-foreground">
                        {note}
                      </div>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge variant={f.override === null ? "secondary" : "default"}>
                      {f.override === null ? "Plan default" : "Override"}
                    </Badge>
                    {f.override !== null && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={busy}
                        aria-label={`Reset ${label}`}
                        onClick={() => reset(f.key)}
                      >
                        Reset
                      </Button>
                    )}
                    <Switch
                      checked={f.enabled}
                      disabled={busy}
                      aria-label={`${label} enabled`}
                      aria-describedby={note ? `feature-note-${f.key}` : undefined}
                      onCheckedChange={(checked) => toggle(f.key, checked)}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
