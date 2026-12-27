"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Percent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { MONTH_MESSAGE, MONTH_PATTERN } from "@/lib/contribution-rates";
import { UNDATED_TABLE, tableTitle } from "@/lib/tax-slabs";
import { useAppDispatch } from "@/store/hooks";
import {
  createTaxSlab,
  updateTaxSlab,
  type CreateTaxSlabDto,
  type TaxSlab,
  type UpdateTaxSlabDto,
} from "@/store/slices/organizationSlice";
import { FieldError, errorProps } from "@/components/ui/field-error";

interface TaxSlabFormDialogProps {
  open: boolean;
  editing: TaxSlab | null;
  /** Start of the table this slab belongs to; null starts a new table. */
  table: string | null;
  existingTables: string[];
  onOpenChange: (open: boolean) => void;
}

type FieldErrors = Partial<Record<"min" | "max" | "rate" | "fixed" | "month", string>>;

const MAX_FIXED = 9999999999.99;
const DECIMALS_MESSAGE = "Use at most 2 decimal places";
const NUMBER_MESSAGE = "Enter a valid number";
const hasValidDecimals = (value: string) => /^-?(\d+(\.\d{1,2})?|\.\d{1,2})$/.test(value);
const formatError = (value: string) => (/^-?(\d+(\.\d*)?|\.\d+)$/.test(value) ? DECIMALS_MESSAGE : NUMBER_MESSAGE);

function validate(min: string, max: string, rate: string, fixed: string): FieldErrors {
  const errors: FieldErrors = {};
  if (min.trim() === "") errors.min = "Min income is required";
  else if (Number(min) < 0) errors.min = "Min income cannot be negative";
  else if (!hasValidDecimals(min.trim())) errors.min = formatError(min.trim());

  if (max.trim() !== "") {
    if (!hasValidDecimals(max.trim())) errors.max = formatError(max.trim());
    else if (!errors.min && Number(max) <= Number(min)) errors.max = "Max income must be greater than min income";
  }

  if (rate.trim() === "") errors.rate = "Tax rate is required";
  else if (Number(rate) < 0 || Number(rate) > 100) errors.rate = "Tax rate must be between 0 and 100";
  else if (!hasValidDecimals(rate.trim())) errors.rate = formatError(rate.trim());

  if (fixed.trim() !== "") {
    if (Number(fixed) < 0 || Number(fixed) > MAX_FIXED) errors.fixed = "Fixed amount must be between 0 and 9,999,999,999.99";
    else if (!hasValidDecimals(fixed.trim())) errors.fixed = formatError(fixed.trim());
  }
  return errors;
}

export default function TaxSlabFormDialog({ open, editing, table, existingTables, onOpenChange }: TaxSlabFormDialogProps) {
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const [minIncome, setMinIncome] = useState("");
  const [maxIncome, setMaxIncome] = useState("");
  const [taxRate, setTaxRate] = useState("");
  const [fixedAmount, setFixedAmount] = useState("");
  const [startMonth, setStartMonth] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setMinIncome(editing ? String(editing.min_income) : "");
    setMaxIncome(editing?.max_income != null ? String(editing.max_income) : "");
    setTaxRate(editing ? String(editing.tax_rate) : "");
    setFixedAmount(editing?.fixed_amount != null ? String(Number(editing.fixed_amount)) : "");
    setStartMonth("");
    setErrors({});
  }, [editing, open]);

  const newTable = !editing && !table;

  const edit = (key: keyof FieldErrors, set: (value: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    set(e.target.value);
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const badInput = (id: string) => (form.elements.namedItem(id) as HTMLInputElement).validity.badInput;
    const found = validate(minIncome, maxIncome, taxRate, fixedAmount);
    if (badInput("min-income")) found.min = NUMBER_MESSAGE;
    if (badInput("max-income")) found.max = NUMBER_MESSAGE;
    if (badInput("fixed-amount")) found.fixed = NUMBER_MESSAGE;
    if (badInput("tax-rate")) found.rate = NUMBER_MESSAGE;
    if (newTable) {
      if (!MONTH_PATTERN.test(startMonth)) found.month = MONTH_MESSAGE;
      else if (existingTables.includes(`${startMonth}-01`)) found.month = "A tax table already starts this month. Use its Add slab button.";
    }
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const data: CreateTaxSlabDto | UpdateTaxSlabDto = {
      min_income: Number(minIncome),
      tax_rate: Number(taxRate),
      ...(fixedAmount.trim() !== "" ? { fixed_amount: Number(fixedAmount) } : {}),
      ...(maxIncome.trim() !== ""
        ? { max_income: Number(maxIncome) }
        : editing?.max_income != null
          ? { max_income: null }
          : {}),
      ...(editing ? {} : { effective_from: table ?? `${startMonth}-01` }),
    };

    setSaving(true);
    try {
      const result = editing
        ? await dispatch(updateTaxSlab({ id: editing.id, data: data as UpdateTaxSlabDto }))
        : await dispatch(createTaxSlab(data as CreateTaxSlabDto));
      if (result.meta.requestStatus === "rejected") {
        toast({ title: "Error", description: result.payload as string, variant: "destructive" });
        return;
      }
      toast({ title: editing ? "Tax slab updated." : "Tax slab added." });
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!saving) onOpenChange(next); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit Tax Slab" : newTable ? "New Tax Table" : "Add Tax Slab"}</DialogTitle>
          <DialogDescription>
            {newTable ? "Choose the first month the new rates apply to and enter its first slab." : `Tax table: ${tableTitle(table ?? UNDATED_TABLE)}`}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate className="space-y-4 py-2">
          {newTable && (
            <div className="space-y-2">
              <Label htmlFor="start-month">First month *</Label>
              <Input id="start-month" {...errorProps("start-month-error", errors.month)} type="month" placeholder="YYYY-MM" value={startMonth} onChange={edit("month", setStartMonth)} required />
              <FieldError id="start-month-error" message={errors.month} />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="min-income">Min Income (PKR) *</Label>
            <Input id="min-income" {...errorProps("min-income-error", errors.min)} type="number" min={0} step="0.01" placeholder="e.g. 600000" value={minIncome} onChange={edit("min", setMinIncome)} required />
            <FieldError id="min-income-error" message={errors.min} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="max-income">Max Income (PKR)</Label>
            <Input id="max-income" {...errorProps("max-income-error", errors.max)} type="number" min={0} step="0.01" placeholder="Leave blank = no upper limit" value={maxIncome} onChange={edit("max", setMaxIncome)} />
            <FieldError id="max-income-error" message={errors.max} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fixed-amount">Fixed Amount (PKR)</Label>
            <Input id="fixed-amount" {...errorProps("fixed-amount-error", errors.fixed)} type="number" min={0} max={MAX_FIXED} step="0.01" placeholder={editing ? "Blank = keep current" : "Blank = carry on from the slab below"} value={fixedAmount} onChange={edit("fixed", setFixedAmount)} />
            <FieldError id="fixed-amount-error" message={errors.fixed} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tax-rate">Tax Rate (%) *</Label>
            <div className="relative">
              <Input id="tax-rate" {...errorProps("tax-rate-error", errors.rate)} type="number" min={0} max={100} step="0.01" placeholder="e.g. 5" value={taxRate} onChange={edit("rate", setTaxRate)} className="pr-8" required />
              <Percent className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
            <FieldError id="tax-rate-error" message={errors.rate} />
          </div>
          <p className="text-xs text-muted-foreground">Annual tax = fixed amount + tax rate on income above Min Income. Start each slab at the previous slab&apos;s Max Income. When adding a slab, leave Fixed Amount blank to carry on from the slab below.</p>
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editing ? "Save Changes" : "Add Slab"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
