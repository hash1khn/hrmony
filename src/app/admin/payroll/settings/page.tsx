"use client";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Pencil,
  Trash2,
  AlertTriangle,
  Percent,
  Loader2,
  DollarSign,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { useTaxSlabs, type TaxSlab, type CreateTaxSlabDto, type UpdateTaxSlabDto } from "@/hooks/useTaxSlabs";

// ─── overlap detection helper ────────────────────────────────────────────────
function hasOverlap(slabs: TaxSlab[]): boolean {
  if (slabs.length < 2) return false;
  const sorted = [...slabs].sort(
    (a, b) => Number(a.min_income) - Number(b.min_income),
  );
  for (let i = 0; i < sorted.length - 1; i++) {
    const cur = sorted[i];
    const next = sorted[i + 1];
    if (
      cur.max_income != null &&
      Number(cur.max_income) >= Number(next.min_income)
    ) {
      return true;
    }
  }
  return false;
}

// ─── Tax Slab Modal ───────────────────────────────────────────────────────────
interface TaxSlabModalProps {
  open: boolean;
  editing: TaxSlab | null;
  onSave: (data: CreateTaxSlabDto | UpdateTaxSlabDto) => Promise<void>;
  onClose: () => void;
  isSaving: boolean;
}

function TaxSlabModal({ open, editing, onSave, onClose, isSaving }: TaxSlabModalProps) {
  const [minIncome, setMinIncome] = useState(
    editing ? String(editing.min_income) : "",
  );
  const [maxIncome, setMaxIncome] = useState(
    editing?.max_income != null ? String(editing.max_income) : "",
  );
  const [taxRate, setTaxRate] = useState(
    editing ? String(editing.tax_rate) : "",
  );

  // sync when editing changes
  React.useEffect(() => {
    setMinIncome(editing ? String(editing.min_income) : "");
    setMaxIncome(editing?.max_income != null ? String(editing.max_income) : "");
    setTaxRate(editing ? String(editing.tax_rate) : "");
  }, [editing, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: CreateTaxSlabDto = {
      min_income: Number(minIncome),
      tax_rate: Number(taxRate),
      ...(maxIncome.trim() !== "" ? { max_income: Number(maxIncome) } : {}),
    };
    await onSave(payload);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit Tax Slab" : "Add Tax Slab"}</DialogTitle>
          <DialogDescription>
            Configure an income tax bracket for payroll calculation.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="min-income">Min Income (PKR) *</Label>
            <Input
              id="min-income"
              type="number"
              min={0}
              step="1"
              placeholder="e.g. 600000"
              value={minIncome}
              onChange={(e) => setMinIncome(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="max-income">Max Income (PKR)</Label>
            <Input
              id="max-income"
              type="number"
              min={0}
              step="1"
              placeholder="Leave blank = no upper limit"
              value={maxIncome}
              onChange={(e) => setMaxIncome(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tax-rate">Tax Rate (%) *</Label>
            <div className="relative">
              <Input
                id="tax-rate"
                type="number"
                min={0}
                max={100}
                step="0.01"
                placeholder="e.g. 5"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
                className="pr-8"
                required
              />
              <Percent className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editing ? "Save Changes" : "Add Slab"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function PayrollSettingsPage() {
  const { toast } = useToast();
  const { taxSlabs, isLoading, createTaxSlab, updateTaxSlab, deleteTaxSlab } =
    useTaxSlabs();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlab, setEditingSlab] = useState<TaxSlab | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const overlap = useMemo(() => hasOverlap(taxSlabs), [taxSlabs]);

  const openAdd = () => {
    setEditingSlab(null);
    setModalOpen(true);
  };

  const openEdit = (slab: TaxSlab) => {
    setEditingSlab(slab);
    setModalOpen(true);
  };

  const handleSave = async (data: CreateTaxSlabDto | UpdateTaxSlabDto) => {
    try {
      setIsSaving(true);
      if (editingSlab) {
        await updateTaxSlab(editingSlab.id, data as UpdateTaxSlabDto);
        toast({ title: "Tax slab updated successfully." });
      } else {
        await createTaxSlab(data as CreateTaxSlabDto);
        toast({ title: "Tax slab added successfully." });
      }
      setModalOpen(false);
    } catch {
      toast({
        title: "Error",
        description: "Failed to save tax slab. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      setDeletingId(id);
      await deleteTaxSlab(id);
      toast({ title: "Tax slab deleted." });
    } catch {
      toast({
        title: "Error",
        description: "Failed to delete tax slab.",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-3xl font-semibold text-foreground">
          Payroll Settings
        </h1>
        <p className="text-muted-foreground mt-1">
          Configure allowances, tax brackets, and loan policies used in payroll
          calculation.
        </p>
      </motion.div>

      {/* ── Section 1: Allowances ───────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05, duration: 0.4 }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <DollarSign className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-xl">Allowances</CardTitle>
                <CardDescription>
                  Define recurring earning components added to employee payrolls
                </CardDescription>
              </div>
            </div>
            <Button variant="outline" size="sm" disabled>
              <Plus className="mr-2 h-4 w-4" />
              Add Allowance
            </Button>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
              <DollarSign className="h-10 w-10 mb-3 opacity-30" />
              <p className="font-medium">Allowances management coming soon</p>
              <p className="text-sm mt-1">
                You can assign allowances to individual employees via their
                profile.
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* ── Section 2: Tax Slabs ────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Percent className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <CardTitle className="text-xl">Tax Slabs</CardTitle>
                <CardDescription>
                  Configure income tax brackets used in payroll calculation
                </CardDescription>
              </div>
            </div>
            <Button size="sm" onClick={openAdd}>
              <Plus className="mr-2 h-4 w-4" />
              Add Tax Slab
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Overlap warning */}
            {overlap && (
              <div className="flex items-start gap-3 rounded-lg border border-yellow-300 bg-yellow-50 px-4 py-3 text-yellow-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-600" />
                <p className="text-sm font-medium">
                  Overlapping tax slabs detected. This may cause incorrect tax
                  calculations. Please review.
                </p>
              </div>
            )}

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : taxSlabs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                <Percent className="h-10 w-10 mb-3 opacity-30" />
                <p className="font-medium">No tax slabs configured yet</p>
                <p className="text-sm mt-1">
                  Add income tax brackets to enable automatic tax deduction in
                  payroll.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Min Income (PKR)</TableHead>
                    <TableHead>Max Income (PKR)</TableHead>
                    <TableHead>Tax Rate (%)</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...taxSlabs]
                    .sort(
                      (a, b) =>
                        Number(a.min_income) - Number(b.min_income),
                    )
                    .map((slab) => (
                      <TableRow key={slab.id}>
                        <TableCell className="font-medium">
                          {Number(slab.min_income).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          {slab.max_income != null
                            ? Number(slab.max_income).toLocaleString()
                            : (
                              <span className="text-muted-foreground italic">
                                No limit
                              </span>
                            )}
                        </TableCell>
                        <TableCell>{Number(slab.tax_rate)}%</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => openEdit(slab)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              onClick={() => handleDelete(slab.id)}
                              disabled={deletingId === slab.id}
                            >
                              {deletingId === slab.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* ── Section 3: Loans ────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.4 }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CreditCard className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <CardTitle className="text-xl">Loans</CardTitle>
                <CardDescription>
                  Manage employee loan repayment deductions in payroll
                </CardDescription>
              </div>
            </div>
            <Button variant="outline" size="sm" disabled>
              <Plus className="mr-2 h-4 w-4" />
              Add Loan
            </Button>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
              <CreditCard className="h-10 w-10 mb-3 opacity-30" />
              <p className="font-medium">Loan management coming soon</p>
              <p className="text-sm mt-1">
                You can issue loans to individual employees via their profile.
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Modal */}
      <TaxSlabModal
        open={modalOpen}
        editing={editingSlab}
        onSave={handleSave}
        onClose={() => setModalOpen(false)}
        isSaving={isSaving}
      />
    </div>
  );
}
