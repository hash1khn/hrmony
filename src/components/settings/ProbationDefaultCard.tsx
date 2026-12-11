"use client";

import { useCallback, useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import { PROBATION_MONTH_OPTIONS, formatMonths } from "@/constants/employee.constant";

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
      const res = await apiClient.setProbationDefault(value === "" ? null : Number(value));
      const next = toValue(res.data ? res.data.default_duration_months : value === "" ? null : Number(value));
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
        New employees start probation for this long from their hire date, unless it would already be over on the day
        they are added. It applies only to employees added after you save; existing employees keep their current
        probation and can be changed from their profile&apos;s Probation card.
      </p>

      {loading ? (
        <p role="status" className="text-sm text-muted-foreground">Loading probation default...</p>
      ) : failed ? (
        <div className="space-y-4">
          <p role="alert" className="text-sm text-destructive">Could not load the probation default.</p>
          <Button className="rounded-full" variant="outline" onClick={() => void load()}>
            Retry
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="probation-default">Default probation length</Label>
            <select
              id="probation-default"
              className="w-full px-3 py-2 border border-input rounded-md bg-background"
              value={value}
              disabled={saving}
              onChange={(e) => setValue(e.target.value)}
            >
              <option value="">No default</option>
              {PROBATION_MONTH_OPTIONS.map((n) => (
                <option key={n} value={String(n)}>
                  {formatMonths(n)}
                </option>
              ))}
            </select>
          </div>
          <Button className="rounded-full" disabled={saving || value === saved} onClick={() => void handleSave()}>
            Save
          </Button>
        </div>
      )}
    </Card>
  );
}
