"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import { apiClient, type LeaveOverride } from "@/lib/api";
import { useFeature } from "@/lib/features";
import { isWholeNumber } from "@/lib/utils";

type OverrideLeaveType = {
  id: number;
  name: string;
  annual_allowance?: number | null;
};

type Props = {
  employeeId: number | null;
  leaveTypes: OverrideLeaveType[];
  onChanged: (employeeId: number) => void;
};

const isEligibleOverride = (o?: LeaveOverride) => o?.is_eligible !== false;
const orgDefault = (lt: OverrideLeaveType) => lt.annual_allowance ?? 0;

/** Overrides live under the leave module: hidden, and never fetched, while leave is off */
export function EmployeeLeaveOverridesCard(props: Props) {
  const leaveOn = useFeature("leave");
  return leaveOn ? <LeaveOverridesCard {...props} /> : null;
}

function LeaveOverridesCard({ employeeId, leaveTypes, onChanged }: Props) {
  const { toast } = useToast();
  const [overrides, setOverrides] = useState<LeaveOverride[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<OverrideLeaveType | null>(null);
  const [allowance, setAllowance] = useState("");
  const [eligible, setEligible] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [removingId, setRemovingId] = useState<number | null>(null);

  useEffect(() => {
    setOverrides([]);
    setLoadError(false);
    if (employeeId == null) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    apiClient
      .getLeaveOverrides(employeeId)
      .then((res) => {
        if (cancelled) return;
        setOverrides(Array.isArray(res.data) ? res.data : []);
      })
      .catch((error) => {
        if (cancelled) return;
        setLoadError(true);
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to load overrides",
          variant: "destructive",
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [employeeId, reloadKey, toast]);

  const overrideFor = (leaveTypeId: number) =>
    overrides.find((o) => o.leave_type_id === leaveTypeId);

  const openEdit = (lt: OverrideLeaveType) => {
    const existing = overrideFor(lt.id);
    setAllowance(existing?.annual_allowance != null ? String(existing.annual_allowance) : "");
    setEligible(isEligibleOverride(existing));
    setEditing(lt);
  };

  const handleSave = async () => {
    if (employeeId == null || !editing) return;
    const trimmed = allowance.trim();
    let value: number | null = null;
    if (trimmed !== "") {
      value = isWholeNumber(trimmed) ? Number(trimmed) : NaN;
      if (!Number.isInteger(value) || value < 0 || value > 366) {
        toast({
          title: "Invalid entitlement",
          description: "Enter a whole number from 0 to 366, or leave it blank.",
          variant: "destructive",
        });
        return;
      }
    }
    const actedOn = employeeId;
    setSaving(true);
    try {
      await apiClient.upsertLeaveOverride({
        employee_id: actedOn,
        leave_type_id: editing.id,
        annual_allowance: value,
        is_eligible: eligible,
      });
      toast({ title: "Override saved", description: `Entitlement override saved for ${editing.name}.` });
      setEditing(null);
      setReloadKey((k) => k + 1);
      onChanged(actedOn);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save override",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (lt: OverrideLeaveType, override: LeaveOverride) => {
    if (employeeId == null) return;
    const actedOn = employeeId;
    setRemovingId(override.id);
    try {
      await apiClient.deleteLeaveOverride(override.id);
      toast({ title: "Override removed", description: `Override removed for ${lt.name}.` });
      setReloadKey((k) => k + 1);
      onChanged(actedOn);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to remove override",
        variant: "destructive",
      });
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
      <CardHeader>
        <CardTitle>Entitlement overrides</CardTitle>
        <CardDescription>
          Per-employee entitlement and eligibility. Leave a value blank to use the leave type default.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {employeeId == null ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Select an employee above to manage overrides.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Leave type</TableHead>
                  <TableHead>Org default</TableHead>
                  <TableHead>Entitlement</TableHead>
                  <TableHead>Eligible</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-8 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading overrides...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : loadError ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                      Could not load overrides. Reload the page to try again.
                    </TableCell>
                  </TableRow>
                ) : leaveTypes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                      No leave types configured for this organization.
                    </TableCell>
                  </TableRow>
                ) : (
                  leaveTypes.map((lt) => {
                    const override = overrideFor(lt.id);
                    const isEligible = isEligibleOverride(override);
                    return (
                      <TableRow key={lt.id}>
                        <TableCell>{lt.name}</TableCell>
                        <TableCell>{orgDefault(lt)}</TableCell>
                        <TableCell>
                          {override && override.annual_allowance != null
                            ? override.annual_allowance
                            : "Org default"}
                        </TableCell>
                        <TableCell>
                          <Badge variant={isEligible ? "secondary" : "outline"}>
                            {isEligible ? "Eligible" : "Not eligible"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              aria-label={`Edit override for ${lt.name}`}
                              onClick={() => openEdit(lt)}
                            >
                              Edit
                            </Button>
                            {override ? (
                              <Button
                                variant="outline"
                                size="sm"
                                aria-label={`Remove override for ${lt.name}`}
                                disabled={removingId !== null}
                                onClick={() => void handleRemove(lt, override)}
                              >
                                Remove
                              </Button>
                            ) : null}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      <Dialog open={editing != null} onOpenChange={(open) => !open && !saving && setEditing(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit entitlement override</DialogTitle>
            <DialogDescription>
              {editing?.name} (org default: {editing ? orgDefault(editing) : 0})
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="override-allowance">Entitlement (days)</Label>
              <Input
                id="override-allowance"
                type="text"
                inputMode="numeric"
                placeholder="Org default"
                value={allowance}
                onChange={(e) => setAllowance(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch id="override-eligible" checked={eligible} onCheckedChange={setEligible} />
              <Label htmlFor="override-eligible">Eligible</Label>
            </div>
            <p className="text-xs text-muted-foreground">
              Applies to years with no balance record yet. To change a year that already has one, use Adjust Balance.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={() => void handleSave()} disabled={saving}>
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save override
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
