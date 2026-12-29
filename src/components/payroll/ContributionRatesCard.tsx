"use client";

import { useCallback, useEffect, useState } from "react";
import { Landmark, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useConfirm } from "@/components/ui/confirm-provider";
import { useToast } from "@/components/ui/use-toast";
import { PROVINCE_OPTIONS, SCHEME_OPTIONS, provinceLabel, schemeLabel, type WorkProvince } from "@/constants/statutory.constant";
import { apiClient } from "@/lib/api";
import { EMPTY_RATE, parseRateForm, type RateForm, type RateFormErrors } from "@/lib/contribution-rates";
import { formatPKR } from "@/lib/format-pkr";
import { startMonthLabel } from "@/lib/tax-slabs";
import { toErrorMessage } from "@/lib/utils";
import type { ContributionRate } from "@/types/payroll.types";

const formOf = (rate: ContributionRate): RateForm => ({
  scheme: rate.scheme,
  province: rate.province,
  month: rate.effective_from.slice(0, 7),
  wageCeiling: String(rate.wage_ceiling),
  employeeRate: String(rate.employee_rate),
  employerRate: String(rate.employer_rate),
});

/** The company's EOBI and social security rates, per province and start month. */
export function ContributionRatesCard() {
  const confirm = useConfirm();
  const { toast } = useToast();
  const [rates, setRates] = useState<ContributionRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ContributionRate | null>(null);
  const [form, setForm] = useState<RateForm>(EMPTY_RATE);
  const [errors, setErrors] = useState<RateFormErrors>({});
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.getContributionRates();
      setRates(res?.data ?? []);
      setLoadFailed(false);
    } catch {
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openDialog = (rate: ContributionRate | null) => {
    setEditing(rate);
    setForm(rate ? formOf(rate) : EMPTY_RATE);
    setErrors({});
    setOpen(true);
  };

  const set = (changes: Partial<RateForm>) => {
    setForm((prev) => ({ ...prev, ...changes }));
    setErrors((prev) => ({ ...prev, ...Object.fromEntries(Object.keys(changes).map((key) => [key, undefined])) }));
  };

  const pickScheme = (value: string) => {
    const scheme = SCHEME_OPTIONS.find((o) => o.value === value);
    if (scheme) set({ scheme: scheme.value, employeeRate: String(scheme.employeeRate), employerRate: String(scheme.employerRate) });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, errors: found } = parseRateForm(form, editing ? [] : rates);
    setErrors(found);
    if (!data) return;
    setSaving(true);
    try {
      await apiClient.saveContributionRate(data);
      toast({ title: "Rate saved.", description: `Used for payroll from ${startMonthLabel(data.effective_from)}.` });
      setOpen(false);
      await load();
    } catch (err) {
      toast({ title: "Error", description: toErrorMessage(err, "Failed to save the rate."), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (rate: ContributionRate) => {
    const ok = await confirm({
      title: `Delete the ${schemeLabel(rate.scheme)} rate for ${provinceLabel(rate.province)}?`,
      description: "Future payroll uses the previous rate, or none if there is no earlier one. This cannot be undone.",
      confirmLabel: "Delete rate",
    });
    if (!ok) return;
    setDeletingId(rate.id);
    try {
      await apiClient.deleteContributionRate(rate.id);
      toast({ title: "Rate deleted." });
      await load();
    } catch (err) {
      toast({ title: "Error", description: toErrorMessage(err, "Failed to delete the rate."), variant: "destructive" });
    } finally {
      setDeletingId(null);
    }
  };

  const field = (key: "month" | "wageCeiling" | "employeeRate" | "employerRate") => ({
    id: `rate-${key}`,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set({ [key]: e.target.value }),
    "aria-invalid": Boolean(errors[key]) || undefined,
    "aria-describedby": errors[key] ? `rate-${key}-error` : undefined,
  });
  const errorOf = (key: keyof RateForm) =>
    errors[key] && <p id={`rate-${key}-error`} className="text-xs text-destructive">{errors[key]}</p>;

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-teal-100 rounded-lg">
            <Landmark className="h-5 w-5 text-teal-700" />
          </div>
          <div>
            <CardTitle className="text-xl">EOBI &amp; Social Security</CardTitle>
            <CardDescription>Applied only to employees who are enrolled, by the province they work in</CardDescription>
          </div>
        </div>
        <Button size="sm" onClick={() => openDialog(null)}>
          <Plus className="mr-2 h-4 w-4" /> Add rate
        </Button>
      </CardHeader>
      <CardContent>
        {loading && rates.length === 0 ? (
          <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : loadFailed ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center text-muted-foreground">
            <p>Could not load the rates.</p>
            <Button size="sm" variant="outline" onClick={() => void load()}>Try again</Button>
          </div>
        ) : rates.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground">
            <p className="font-medium">No rates set</p>
            <p className="text-sm mt-1">Add a rate, then enrol employees from their Edit Employee screen.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Scheme</TableHead>
                <TableHead>Province</TableHead>
                <TableHead>From</TableHead>
                <TableHead className="text-right">Wage limit (PKR)</TableHead>
                <TableHead className="text-right">Employee pays</TableHead>
                <TableHead className="text-right">Company pays</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rates.map((rate) => {
                const name = `${schemeLabel(rate.scheme)} rate for ${provinceLabel(rate.province)} from ${startMonthLabel(rate.effective_from)}`;
                return (
                  <TableRow key={rate.id}>
                    <TableCell className="font-medium">{schemeLabel(rate.scheme)}</TableCell>
                    <TableCell>{provinceLabel(rate.province)}</TableCell>
                    <TableCell>{startMonthLabel(rate.effective_from)}</TableCell>
                    <TableCell className="text-right">{formatPKR(rate.wage_ceiling)}</TableCell>
                    <TableCell className="text-right">{rate.employee_rate}%</TableCell>
                    <TableCell className="text-right">{rate.employer_rate}%</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Edit ${name}`} onClick={() => openDialog(rate)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive"
                        aria-label={`Delete ${name}`} onClick={() => handleDelete(rate)} disabled={deletingId === rate.id}
                      >
                        {deletingId === rate.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>

      <Dialog open={open} onOpenChange={(next) => !saving && setOpen(next)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit rate" : "Add rate"}</DialogTitle>
            <DialogDescription>
              {editing
                ? "Corrects this rate. If the rate changed in a later month, add a new one instead."
                : "Check the wage limit and percentages with your accountant or the latest official notice."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} noValidate className="space-y-4 py-2">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="rate-scheme">Scheme</Label>
                <Select value={form.scheme} onValueChange={pickScheme} disabled={!!editing}>
                  <SelectTrigger id="rate-scheme"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {SCHEME_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                  </SelectContent>
                </Select>
                {errorOf("scheme")}
              </div>
              <div className="space-y-2">
                <Label htmlFor="rate-province">Province</Label>
                <Select value={form.province} onValueChange={(value) => set({ province: value as WorkProvince })} disabled={!!editing}>
                  <SelectTrigger id="rate-province"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {PROVINCE_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                  </SelectContent>
                </Select>
                {errorOf("province")}
              </div>
              <div className="space-y-2">
                <Label htmlFor="rate-month">First month</Label>
                <Input {...field("month")} type="month" placeholder="YYYY-MM" disabled={!!editing} />
                {errorOf("month")}
              </div>
              <div className="space-y-2">
                <Label htmlFor="rate-wageCeiling">Monthly wage limit (PKR)</Label>
                <Input {...field("wageCeiling")} type="number" min={1} step="0.01" />
                {errorOf("wageCeiling")}
              </div>
              <div className="space-y-2">
                <Label htmlFor="rate-employeeRate">Employee pays (%)</Label>
                <Input {...field("employeeRate")} type="number" min={0} max={100} step="0.01" />
                {errorOf("employeeRate")}
              </div>
              <div className="space-y-2">
                <Label htmlFor="rate-employerRate">Company pays (%)</Label>
                <Input {...field("employerRate")} type="number" min={0} max={100} step="0.01" />
                {errorOf("employerRate")}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              The percentages apply to the monthly salary up to the wage limit. The company&apos;s share is not taken from net pay.
            </p>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={saving}>Cancel</Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save rate
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
