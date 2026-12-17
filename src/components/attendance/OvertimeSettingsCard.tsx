"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import type { OvertimeEligibleType } from "@/types/payroll.types";

const TYPES: { value: OvertimeEligibleType; label: string }[] = [
  { value: "permanent", label: "Permanent" },
  { value: "contract", label: "Contract" },
  { value: "intern", label: "Intern" },
  { value: "trainee", label: "Trainee" },
];

export function OvertimeSettingsCard() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [threshold, setThreshold] = useState("30");
  const [requiresApproval, setRequiresApproval] = useState(true);
  const [types, setTypes] = useState<OvertimeEligibleType[]>([]);

  useEffect(() => {
    apiClient
      .getPayrollSettings()
      .then((r) => {
        const s = r?.data;
        if (!s) return;
        setEnabled(s.overtime_enabled ?? false);
        setThreshold(String(s.overtime_threshold_minutes ?? 30));
        setRequiresApproval(s.overtime_requires_approval ?? true);
        setTypes(s.overtime_eligible_types ?? []);
      })
      .catch((err: unknown) =>
        toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to load overtime settings.", variant: "destructive" }),
      )
      .finally(() => setLoading(false));
  }, [toast]);

  const minutes = Number(threshold);
  const invalid = threshold.trim() === "" || !Number.isInteger(minutes) || minutes < 0 || minutes > 720;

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
    <Card className="frosted-glass" data-testid="overtime-settings-card">
      <CardHeader>
        <CardTitle>Overtime</CardTitle>
        <CardDescription>Track time worked after shift end and choose who is eligible</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-3">
          <Switch id="overtimeEnabled" checked={enabled} onCheckedChange={setEnabled} disabled={loading || saving} />
          <Label htmlFor="overtimeEnabled">Track overtime</Label>
        </div>
        <div className="space-y-2 max-w-xs">
          <Label htmlFor="overtimeMinutes">Minimum overtime (minutes)</Label>
          <Input
            id="overtimeMinutes"
            type="number"
            min={0}
            max={720}
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            disabled={loading || saving}
          />
          {invalid && !loading && <p className="text-sm text-red-600">Enter a whole number from 0 to 720.</p>}
        </div>
        <div className="flex items-center gap-3">
          <Switch id="overtimeApproval" checked={requiresApproval} onCheckedChange={setRequiresApproval} disabled={loading || saving} />
          <Label htmlFor="overtimeApproval">Require approval</Label>
        </div>
        <div className="space-y-2">
          <Label>Eligible employment types</Label>
          <div className="flex flex-wrap gap-6">
            {TYPES.map((t) => (
              <div key={t.value} className="flex items-center gap-2">
                <Checkbox
                  id={`overtimeType-${t.value}`}
                  checked={types.includes(t.value)}
                  onCheckedChange={(v) => toggleType(t.value, v === true)}
                  disabled={loading || saving}
                />
                <Label htmlFor={`overtimeType-${t.value}`}>{t.label}</Label>
              </div>
            ))}
          </div>
        </div>
        <div className="flex justify-end">
          <Button type="button" onClick={save} disabled={loading || saving || invalid}>
            {saving ? "Saving..." : "Save Overtime Settings"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
