"use client";

import { useCallback, useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ErrorState, LoadingState } from "@/components/ui/data-states";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import { PROBATION_MONTH_OPTIONS, formatMonths } from "@/constants/employee.constant";

const NO_DEFAULT = "none";

const toValue = (months: number | null | undefined) => (months == null ? "" : String(months));

export function ProbationDefaultCard() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState("");
  const [value, setValue] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      const res = await apiClient.getProbationDefault();
      const next = toValue(res.data?.default_duration_months);
      setSaved(next);
      setValue(next);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const months = value === "" ? null : Number(value);
      const res = await apiClient.setProbationDefault(months);
      const next = toValue(res.data?.default_duration_months);
      setSaved(next);
      setValue(next);
      toast({ title: "Probation default saved" });
    } catch (error) {
      toast({
        title: "Could not save the probation default",
        description: error instanceof Error ? error.message : undefined,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card data-testid="probation-default-card" className="glass rounded-3xl p-8 border-0">
      <h3 className="text-xl font-semibold mb-2">Probation</h3>
      <p className="text-sm text-muted-foreground mb-6">
        New employees start probation for this long from their hire date, unless it would already be over by the day
        they are added. It applies only to employees added after you save; existing employees keep their current
        probation.
      </p>

      {loading ? (
        <LoadingState label="Loading probation default..." />
      ) : failed ? (
        <ErrorState title="Could not load the probation default." onRetry={() => void load()} />
      ) : (
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="probation-default">Default probation length</Label>
            <Select
              value={value === "" ? NO_DEFAULT : value}
              onValueChange={(v) => setValue(v === NO_DEFAULT ? "" : v)}
              disabled={saving}
            >
              <SelectTrigger id="probation-default">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_DEFAULT}>No default</SelectItem>
                {PROBATION_MONTH_OPTIONS.map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    {formatMonths(n)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button className="rounded-full" disabled={saving || value === saved} onClick={() => void handleSave()}>
            Save
          </Button>
        </div>
      )}
    </Card>
  );
}
