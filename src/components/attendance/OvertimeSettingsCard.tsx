"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import { OVERTIME_ELIGIBLE_TYPES, type OvertimeEligibleType } from "@/types/payroll.types";
import { FieldError, errorProps } from "@/components/ui/field-error";

const DEFAULT_THRESHOLD_MINUTES = 30;
const MAX_THRESHOLD_MINUTES = 720;
const LOAD_FAILED_MESSAGE = "Could not load overtime settings.";
const SWITCH_CLASS = "data-[state=checked]:bg-primary data-[state=unchecked]:bg-gray-400";

const typeLabel = (t: OvertimeEligibleType) => t.charAt(0).toUpperCase() + t.slice(1);

export function OvertimeSettingsCard() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [threshold, setThreshold] = useState(String(DEFAULT_THRESHOLD_MINUTES));
  const [requiresApproval, setRequiresApproval] = useState(true);
  const [types, setTypes] = useState<OvertimeEligibleType[]>([...OVERTIME_ELIGIBLE_TYPES]);

  useEffect(() => {
    apiClient
      .getPayrollSettings()
      .then((r) => {
        const s = r?.data;
        if (!s) {
          setLoadFailed(true);
          return;
        }
        setEnabled(s.overtime_enabled ?? false);
        setThreshold(String(s.overtime_threshold_minutes ?? DEFAULT_THRESHOLD_MINUTES));
        setRequiresApproval(s.overtime_requires_approval ?? true);
        setTypes(s.overtime_eligible_types ?? [...OVERTIME_ELIGIBLE_TYPES]);
      })
      .catch(() => setLoadFailed(true))
      .finally(() => setLoading(false));
  }, []);

  const minutes = Number(threshold);
  const invalid = threshold.trim() === "" || !Number.isInteger(minutes) || minutes < 1 || minutes > MAX_THRESHOLD_MINUTES;
  const minutesError = invalid && !loading ? `Enter a whole number from 1 to ${MAX_THRESHOLD_MINUTES}.` : null;
  const locked = loading || saving || loadFailed;

  const toggleType = (type: OvertimeEligibleType, on: boolean) =>
    setTypes((prev) => (on ? [...prev, type] : prev.filter((t) => t !== type)));

  const save = async () => {
    setSaving(true);
    try {
      await apiClient.upsertPayrollSettings({
        overtime_enabled: enabled,
        overtime_threshold_minutes: minutes,
        overtime_requires_approval: requiresApproval,
        overtime_eligible_types: types,
      });
      toast({ title: "Overtime settings saved." });
    } catch (err: unknown) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to save overtime settings.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card data-testid="overtime-settings-card">
      <CardHeader>
        <CardTitle>Overtime</CardTitle>
        <CardDescription>Track time worked after shift end and choose who is eligible</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {loading && (
          <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Loading overtime settings…
          </p>
        )}
        {loadFailed && <p className="text-sm text-red-600">{LOAD_FAILED_MESSAGE}</p>}
        <div className="flex items-center gap-3">
          <Switch id="overtimeEnabled" className={SWITCH_CLASS} checked={enabled} onCheckedChange={setEnabled} disabled={locked} />
          <Label htmlFor="overtimeEnabled">Track overtime</Label>
        </div>
        <div className="space-y-2 max-w-xs">
          <Label htmlFor="overtimeMinutes">Minimum overtime (minutes)</Label>
          <Input
            id="overtimeMinutes"
            {...errorProps("overtimeMinutes-error", minutesError)}
            type="number"
            min={1}
            max={MAX_THRESHOLD_MINUTES}
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            disabled={locked}
          />
          <FieldError id="overtimeMinutes-error" message={minutesError} />
        </div>
        <div className="flex items-center gap-3">
          <Switch id="overtimeApproval" className={SWITCH_CLASS} checked={requiresApproval} onCheckedChange={setRequiresApproval} disabled={locked} />
          <Label htmlFor="overtimeApproval">Require approval</Label>
        </div>
        <div className="space-y-2">
          <p id="overtimeTypes" className="text-sm font-medium">Eligible employment types</p>
          <div role="group" aria-labelledby="overtimeTypes" className="flex flex-wrap gap-6">
            {OVERTIME_ELIGIBLE_TYPES.map((t) => (
              <div key={t} className="flex items-center gap-2">
                <Checkbox
                  id={`overtimeType-${t}`}
                  checked={types.includes(t)}
                  onCheckedChange={(v) => toggleType(t, v === true)}
                  disabled={locked}
                />
                <Label htmlFor={`overtimeType-${t}`}>{typeLabel(t)}</Label>
              </div>
            ))}
          </div>
        </div>
        <div className="flex justify-end">
          <Button type="button" onClick={save} disabled={locked || invalid}>
            {saving ? "Saving..." : "Save Overtime Settings"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
