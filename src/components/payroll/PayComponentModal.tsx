"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Allowance, CreateAllowanceDto, PayComponentKind, UpdateAllowanceDto } from "@/types/payroll.types";

type Calculation = "fixed" | "percent";

interface PayComponentModalProps {
  open: boolean;
  editing: Allowance | null;
  onSave: (data: CreateAllowanceDto | UpdateAllowanceDto) => Promise<void>;
  onClose: () => void;
  isSaving: boolean;
}

const initialForm = (editing: Allowance | null) => ({
  name: editing?.name ?? "",
  kind: editing?.kind ?? ("earning" as PayComponentKind),
  calculation: (editing?.percentage != null ? "percent" : "fixed") as Calculation,
  amount: editing && editing.percentage == null ? String(editing.amount) : "",
  percentage: editing?.percentage != null ? String(Number(editing.percentage)) : "",
  isTaxable: editing?.is_taxable ?? false,
});

export function PayComponentModal({ open, editing, onSave, onClose, isSaving }: PayComponentModalProps) {
  const [name, setName] = useState(() => initialForm(editing).name);
  const [kind, setKind] = useState<PayComponentKind>(() => initialForm(editing).kind);
  const [calculation, setCalculation] = useState<Calculation>(() => initialForm(editing).calculation);
  const [amount, setAmount] = useState(() => initialForm(editing).amount);
  const [percentage, setPercentage] = useState(() => initialForm(editing).percentage);
  const [isTaxable, setIsTaxable] = useState(() => initialForm(editing).isTaxable);

  React.useEffect(() => {
    const form = initialForm(editing);
    setName(form.name);
    setKind(form.kind);
    setCalculation(form.calculation);
    setAmount(form.amount);
    setPercentage(form.percentage);
    setIsTaxable(form.isTaxable);
  }, [editing, open]);

  const taxable = kind === "earning" && isTaxable;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value =
      calculation === "percent"
        ? { percentage: Number(percentage) }
        : { amount: Number(amount), ...(editing && editing.percentage != null ? { percentage: null } : {}) };
    await onSave({ name, ...(editing ? {} : { kind }), ...value, is_taxable: taxable });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit Pay Component" : "Add Pay Component"}</DialogTitle>
          <DialogDescription>Define a recurring earning or deduction for payrolls.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="component-name">Name *</Label>
            <Input id="component-name" maxLength={100} placeholder="e.g. House Rent" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="component-kind">Type</Label>
            <Select value={kind} onValueChange={(v) => setKind(v as PayComponentKind)} disabled={!!editing}>
              <SelectTrigger id="component-kind"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="earning">Earning</SelectItem>
                <SelectItem value="deduction">Deduction</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="component-calculation">Calculation</Label>
            <Select value={calculation} onValueChange={(v) => setCalculation(v as Calculation)}>
              <SelectTrigger id="component-calculation"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="fixed">Fixed amount</SelectItem>
                <SelectItem value="percent">% of basic</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {calculation === "percent" ? (
            <div className="space-y-2">
              <Label htmlFor="component-percentage">Percentage of basic (%) *</Label>
              <Input id="component-percentage" type="number" min={0.01} max={100} step="0.01" placeholder="e.g. 45" value={percentage} onChange={(e) => setPercentage(e.target.value)} required />
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="component-amount">Amount (PKR) *</Label>
              <Input id="component-amount" type="number" min={0} step="0.01" placeholder="e.g. 5000" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            </div>
          )}
          {kind === "earning" && (
            <div className="flex items-center gap-3 pt-1">
              <Checkbox id="component-taxable" checked={isTaxable} onCheckedChange={(v) => setIsTaxable(!!v)} />
              <Label htmlFor="component-taxable" className="cursor-pointer">Taxable</Label>
            </div>
          )}
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>Cancel</Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editing ? "Save Changes" : "Add Component"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
