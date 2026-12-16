"use client";

import { useCallback, useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import type { LeaveApprovalSettings, LeaveDepartmentRule } from "@/types/approval.types";

const DAYS_MIN = 1;
const DAYS_MAX = 60;

export function LeaveApprovalSettingsCard() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [departmentHead, setDepartmentHead] = useState(false);
  const [rule, setRule] = useState<LeaveDepartmentRule>("all");
  const [days, setDays] = useState("");
  const [daysBadInput, setDaysBadInput] = useState(false);
  const [saved, setSaved] = useState<LeaveApprovalSettings | null>(null);

  const apply = (settings: LeaveApprovalSettings) => {
    setSaved(settings);
    setDepartmentHead(settings.department_head);
    setRule(settings.rule);
    setDays(settings.escalation_days == null ? "" : String(settings.escalation_days));
    setDaysBadInput(false);
  };

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await apiClient.getLeaveApprovalSettings();
      if (!res.data) throw new Error("Could not load the leave approval settings.");
      apply(res.data);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load the leave approval settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const daysNumber = days.trim() === "" ? null : Number(days);
  const daysInvalid =
    daysBadInput || (daysNumber !== null && (!Number.isInteger(daysNumber) || daysNumber < DAYS_MIN || daysNumber > DAYS_MAX));

  const unchanged =
    saved !== null &&
    saved.department_head === departmentHead &&
    saved.rule === rule &&
    saved.escalation_days === daysNumber;

  const handleSave = async () => {
    setSaving(true);
    setSaveError("");
    try {
      const res = await apiClient.updateLeaveApprovalSettings({
        department_head: departmentHead,
        rule,
        escalation_days: daysNumber,
      });
      if (res.data) apply(res.data);
      toast({ title: "Leave approval settings saved" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not save the leave approval settings.";
      setSaveError(message);
      toast({ title: "Could not save the leave approval settings", description: message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card data-testid="leave-approval-settings-card" className="glass rounded-3xl p-8 border-0">
      <h3 className="text-xl font-semibold mb-2">Leave approvals</h3>
      <p className="text-sm text-muted-foreground mb-6">
        HR always approves leave. The department head and approval rule apply to new and edited requests; requests
        already waiting keep the ones they were made under.
      </p>

      {loading ? (
        <p role="status" className="text-sm text-muted-foreground">Loading leave approval settings...</p>
      ) : loadError ? (
        <div className="space-y-4">
          <p role="alert" className="text-sm text-destructive">{loadError}</p>
          <Button className="rounded-full" variant="outline" onClick={() => void load()}>
            Retry
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="leave-dept-head">Department head approval</Label>
              <p className="text-sm text-muted-foreground">Add the head of the employee&apos;s department as an approver.</p>
            </div>
            <Switch id="leave-dept-head" checked={departmentHead} disabled={saving} onCheckedChange={setDepartmentHead} />
          </div>

          <fieldset className="space-y-2" disabled={saving || !departmentHead}>
            <legend className="text-sm font-medium">When there is a line manager and a department head</legend>
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" name="leave-rule" checked={rule === "all"} onChange={() => setRule("all")} />
              Both must approve
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" name="leave-rule" checked={rule === "any"} onChange={() => setRule("any")} />
              Either can approve
            </label>
          </fieldset>

          <div className="space-y-2">
            <Label htmlFor="leave-escalation-days">Escalate to HR after (days)</Label>
            <Input
              id="leave-escalation-days"
              type="number"
              min={DAYS_MIN}
              max={DAYS_MAX}
              step={1}
              placeholder="Off"
              className="rounded-xl max-w-[12rem]"
              value={days}
              disabled={saving}
              onChange={(e) => {
                setDays(e.target.value);
                setDaysBadInput(e.target.validity.badInput);
              }}
            />
            <p className="text-sm text-muted-foreground">
              Leave empty to turn escalation off. Otherwise HR can also decide the department side of a waiting request
              this many days after it was made or edited, or after the escalation days were last changed, whichever is later.
            </p>
            {daysInvalid && (
              <p role="alert" className="text-sm text-destructive">Enter a whole number from {DAYS_MIN} to {DAYS_MAX}.</p>
            )}
          </div>

          {saveError && <p role="alert" className="text-sm text-destructive">{saveError}</p>}

          <Button className="rounded-full" disabled={saving || daysInvalid || unchanged} onClick={() => void handleSave()}>
            Save
          </Button>
        </div>
      )}
    </Card>
  );
}
