"use client";

import React, { useState, useEffect, useMemo } from "react";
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
  Settings,
  XCircle,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchTaxSlabs,
  createTaxSlab as createTaxSlabThunk,
  updateTaxSlab as updateTaxSlabThunk,
  deleteTaxSlab as deleteTaxSlabThunk,
  type TaxSlab,
  type CreateTaxSlabDto,
  type UpdateTaxSlabDto,
} from '@/store/slices/organizationSlice';
import { apiClient } from "@/lib/api";
import type {
  OrgPayrollSettings,
  Allowance,
  CreateAllowanceDto,
  EmployeeLoan,
  CreateLoanDto,
} from "@/types/payroll.types";
import type { Employee } from "@/types/employee.types";

// ─── overlap detection ────────────────────────────────────────────────────────
function hasOverlap(slabs: TaxSlab[]): boolean {
  if (slabs.length < 2) return false;
  const sorted = [...slabs].sort((a, b) => Number(a.min_income) - Number(b.min_income));
  for (let i = 0; i < sorted.length - 1; i++) {
    const cur = sorted[i];
    const next = sorted[i + 1];
    if (cur.max_income != null && Number(cur.max_income) >= Number(next.min_income)) return true;
  }
  return false;
}

const fmtPKR = (n: number) => new Intl.NumberFormat("en-PK").format(n);

// ─── Tax Slab Modal ───────────────────────────────────────────────────────────
interface TaxSlabModalProps {
  open: boolean;
  editing: TaxSlab | null;
  onSave: (data: CreateTaxSlabDto | UpdateTaxSlabDto) => Promise<void>;
  onClose: () => void;
  isSaving: boolean;
}

function TaxSlabModal({ open, editing, onSave, onClose, isSaving }: TaxSlabModalProps) {
  const [minIncome, setMinIncome] = useState(editing ? String(editing.min_income) : "");
  const [maxIncome, setMaxIncome] = useState(editing?.max_income != null ? String(editing.max_income) : "");
  const [taxRate, setTaxRate] = useState(editing ? String(editing.tax_rate) : "");

  React.useEffect(() => {
    setMinIncome(editing ? String(editing.min_income) : "");
    setMaxIncome(editing?.max_income != null ? String(editing.max_income) : "");
    setTaxRate(editing ? String(editing.tax_rate) : "");
  }, [editing, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({
      min_income: Number(minIncome),
      tax_rate: Number(taxRate),
      ...(maxIncome.trim() !== "" ? { max_income: Number(maxIncome) } : {}),
    });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit Tax Slab" : "Add Tax Slab"}</DialogTitle>
          <DialogDescription>Configure an income tax bracket for payroll calculation.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="min-income">Min Income (PKR) *</Label>
            <Input id="min-income" type="number" min={0} step="1" placeholder="e.g. 600000" value={minIncome} onChange={(e) => setMinIncome(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="max-income">Max Income (PKR)</Label>
            <Input id="max-income" type="number" min={0} step="1" placeholder="Leave blank = no upper limit" value={maxIncome} onChange={(e) => setMaxIncome(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tax-rate">Tax Rate (%) *</Label>
            <div className="relative">
              <Input id="tax-rate" type="number" min={0} max={100} step="0.01" placeholder="e.g. 5" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className="pr-8" required />
              <Percent className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>Cancel</Button>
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

// ─── Allowance Modal ──────────────────────────────────────────────────────────
interface AllowanceModalProps {
  open: boolean;
  editing: Allowance | null;
  onSave: (data: CreateAllowanceDto) => Promise<void>;
  onClose: () => void;
  isSaving: boolean;
}

function AllowanceModal({ open, editing, onSave, onClose, isSaving }: AllowanceModalProps) {
  const [name, setName] = useState(editing?.name ?? "");
  const [amount, setAmount] = useState(editing ? String(editing.amount) : "");
  const [isTaxable, setIsTaxable] = useState(editing?.is_taxable ?? false);

  React.useEffect(() => {
    setName(editing?.name ?? "");
    setAmount(editing ? String(editing.amount) : "");
    setIsTaxable(editing?.is_taxable ?? false);
  }, [editing, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({ name, amount: Number(amount), is_taxable: isTaxable });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit Allowance" : "Add Allowance"}</DialogTitle>
          <DialogDescription>Define a recurring earning component for payrolls.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="allowance-name">Name *</Label>
            <Input id="allowance-name" placeholder="e.g. Transport Allowance" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="allowance-amount">Amount (PKR) *</Label>
            <Input id="allowance-amount" type="number" min={0} step="1" placeholder="e.g. 5000" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          </div>
          <div className="flex items-center gap-3 pt-1">
            <Checkbox id="is-taxable" checked={isTaxable} onCheckedChange={(v) => setIsTaxable(!!v)} />
            <Label htmlFor="is-taxable" className="cursor-pointer">Taxable allowance</Label>
          </div>
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>Cancel</Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editing ? "Save Changes" : "Add Allowance"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Loan Modal ───────────────────────────────────────────────────────────────
interface LoanModalProps {
  open: boolean;
  employees: Employee[];
  onSave: (data: CreateLoanDto) => Promise<void>;
  onClose: () => void;
  isSaving: boolean;
}

function LoanModal({ open, employees, onSave, onClose, isSaving }: LoanModalProps) {
  const [employeeId, setEmployeeId] = useState("");
  const [loanType, setLoanType] = useState<"loan" | "advance">("loan");
  const [totalAmount, setTotalAmount] = useState("");
  const [monthlyDeduction, setMonthlyDeduction] = useState("");
  const [startedAt, setStartedAt] = useState("");
  const [notes, setNotes] = useState("");

  React.useEffect(() => {
    if (!open) {
      setEmployeeId("");
      setLoanType("loan");
      setTotalAmount("");
      setMonthlyDeduction("");
      setStartedAt("");
      setNotes("");
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({
      employee_id: Number(employeeId),
      loan_type: loanType,
      total_amount: Number(totalAmount),
      monthly_deduction: Number(monthlyDeduction),
      started_at: startedAt || undefined,
      notes: notes || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Loan / Advance</DialogTitle>
          <DialogDescription>Issue a loan or salary advance to an employee.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>Employee *</Label>
            <Select value={employeeId} onValueChange={setEmployeeId}>
              <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
              <SelectContent>
                {employees.map((e) => (
                  <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Type</Label>
            <Select value={loanType} onValueChange={(v) => setLoanType(v as "loan" | "advance")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="loan">Loan</SelectItem>
                <SelectItem value="advance">Salary Advance</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Total Amount (PKR) *</Label>
              <Input type="number" min={1} placeholder="e.g. 50000" value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Monthly Deduction (PKR) *</Label>
              <Input type="number" min={1} placeholder="e.g. 5000" value={monthlyDeduction} onChange={(e) => setMonthlyDeduction(e.target.value)} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Start Date</Label>
            <Input type="date" value={startedAt} onChange={(e) => setStartedAt(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional remarks..." />
          </div>
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>Cancel</Button>
            <Button type="submit" disabled={isSaving || !employeeId}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Add Loan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Loan status badge ────────────────────────────────────────────────────────
function LoanStatusBadge({ status }: { status: EmployeeLoan["status"] }) {
  switch (status) {
    case "active":    return <Badge className="bg-green-100 text-green-800 border-green-200">Active</Badge>;
    case "completed": return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Completed</Badge>;
    case "cancelled": return <Badge variant="destructive">Cancelled</Badge>;
    default:          return <Badge variant="secondary">{status}</Badge>;
  }
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function PayrollSettingsPage() {
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  // ── Tax Slabs from Redux ──────────────────────────────────────────────────
  const taxSlabs = useAppSelector((state) => state.organization.taxSlabs) ?? [];
  const taxLoading = useAppSelector((state) => state.organization.isLoading);

  useEffect(() => {
    dispatch(fetchTaxSlabs());
  }, [dispatch]);
  const [taxModalOpen, setTaxModalOpen] = useState(false);
  const [editingSlab, setEditingSlab] = useState<TaxSlab | null>(null);
  const [taxSaving, setTaxSaving] = useState(false);
  const [deletingTaxId, setDeletingTaxId] = useState<number | null>(null);
  const overlap = useMemo(() => hasOverlap(taxSlabs), [taxSlabs]);

  // ── Payroll Settings ───────────────────────────────────────────────────────
  const [settings, setSettings] = useState<OrgPayrollSettings | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);

  // ── Allowances ─────────────────────────────────────────────────────────────
  const [allowances, setAllowances] = useState<Allowance[]>([]);
  const [allowancesLoading, setAllowancesLoading] = useState(false);
  const [allowanceModalOpen, setAllowanceModalOpen] = useState(false);
  const [editingAllowance, setEditingAllowance] = useState<Allowance | null>(null);
  const [allowanceSaving, setAllowanceSaving] = useState(false);
  const [deletingAllowanceId, setDeletingAllowanceId] = useState<number | null>(null);

  // ── Loans ──────────────────────────────────────────────────────────────────
  const [loans, setLoans] = useState<EmployeeLoan[]>([]);
  const [loansLoading, setLoansLoading] = useState(false);
  const [loanModalOpen, setLoanModalOpen] = useState(false);
  const [loanSaving, setLoanSaving] = useState(false);
  const [cancellingLoanId, setCancellingLoanId] = useState<number | null>(null);
  const [loanStatusFilter, setLoanStatusFilter] = useState("active");

  // ── Employees (for loan form) ──────────────────────────────────────────────
  const [employees, setEmployees] = useState<Employee[]>([]);

  // Load everything on mount
  useEffect(() => {
    setSettingsLoading(true);
    setAllowancesLoading(true);
    setLoansLoading(true);

    Promise.all([
      apiClient.getPayrollSettings()
        .then((r) => { if (r?.data) setSettings(r.data); })
        .catch(() => {})
        .finally(() => setSettingsLoading(false)),

      apiClient.getOrgAllowances()
        .then((r) => { if (r?.data) setAllowances(Array.isArray(r.data) ? r.data : []); })
        .catch(() => {})
        .finally(() => setAllowancesLoading(false)),

      apiClient.getLoans()
        .then((r) => {
          const list = r?.data?.items ?? r?.data ?? [];
          setLoans(Array.isArray(list) ? list : []);
        })
        .catch(() => {})
        .finally(() => setLoansLoading(false)),

      apiClient.searchEmployees({ limit: 200 })
        .then((r) => { if (r?.data?.items) setEmployees(r.data.items as Employee[]); })
        .catch(() => {}),
    ]);
  }, []);

  // ── Settings handlers ──────────────────────────────────────────────────────
  const settingsField = <K extends keyof OrgPayrollSettings>(key: K, value: OrgPayrollSettings[K]) => {
    setSettings((prev) => (prev ? { ...prev, [key]: value } : { default_working_days: 26, hours_per_day: 8, overtime_multiplier: 1.5, late_deduction_type: "per_occurrence", late_deduction_amount: 0, late_threshold_count: 3, [key]: value }));
  };

  const settingsNumberField = <K extends keyof OrgPayrollSettings>(
    key: K,
    fallback: number,
  ) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      if (raw === '') {
        settingsField(key, fallback as OrgPayrollSettings[K]);
        return;
      }

      const parsed = Number(raw);
      if (Number.isNaN(parsed)) return;
      settingsField(key, parsed as OrgPayrollSettings[K]);
    };

  const handleSaveSettings = async () => {
    if (!settings) return;
    try {
      setSettingsSaving(true);
      const r = await apiClient.upsertPayrollSettings(settings);
      if (r?.data) setSettings(r.data);
      toast({ title: "Payroll settings saved." });
    } catch (err: unknown) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to save settings.", variant: "destructive" });
    } finally {
      setSettingsSaving(false);
    }
  };

  // ── Tax slab handlers ──────────────────────────────────────────────────────
  const handleTaxSave = async (data: CreateTaxSlabDto | UpdateTaxSlabDto) => {
    try {
      setTaxSaving(true);
      if (editingSlab) {
        const result = await dispatch(updateTaxSlabThunk({ id: editingSlab.id, data: data as UpdateTaxSlabDto }));
        if (updateTaxSlabThunk.rejected.match(result)) throw new Error(result.payload as string);
        toast({ title: "Tax slab updated." });
      } else {
        const result = await dispatch(createTaxSlabThunk(data as CreateTaxSlabDto));
        if (createTaxSlabThunk.rejected.match(result)) throw new Error(result.payload as string);
        toast({ title: "Tax slab added." });
      }
      setTaxModalOpen(false);
    } catch {
      toast({ title: "Error", description: "Failed to save tax slab.", variant: "destructive" });
    } finally {
      setTaxSaving(false);
    }
  };

  const handleDeleteTax = async (id: number) => {
    try {
      setDeletingTaxId(id);
      const result = await dispatch(deleteTaxSlabThunk(id));
      if (deleteTaxSlabThunk.rejected.match(result)) throw new Error(result.payload as string);
      toast({ title: "Tax slab deleted." });
    } catch {
      toast({ title: "Error", description: "Failed to delete tax slab.", variant: "destructive" });
    } finally {
      setDeletingTaxId(null);
    }
  };

  // ── Allowance handlers ─────────────────────────────────────────────────────
  const handleAllowanceSave = async (data: CreateAllowanceDto) => {
    try {
      setAllowanceSaving(true);
      if (editingAllowance) {
        const r = await apiClient.updateAllowance(editingAllowance.id, data);
        if (r?.data) setAllowances((prev) => prev.map((a) => (a.id === editingAllowance.id ? r.data! : a)));
        toast({ title: "Allowance updated." });
      } else {
        const r = await apiClient.createAllowance(data);
        if (r?.data) setAllowances((prev) => [...prev, r.data!]);
        toast({ title: "Allowance added." });
      }
      setAllowanceModalOpen(false);
    } catch (err: unknown) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to save allowance.", variant: "destructive" });
    } finally {
      setAllowanceSaving(false);
    }
  };

  const handleDeleteAllowance = async (id: number) => {
    try {
      setDeletingAllowanceId(id);
      await apiClient.deleteAllowance(id);
      setAllowances((prev) => prev.filter((a) => a.id !== id));
      toast({ title: "Allowance deleted." });
    } catch (err: unknown) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to delete allowance.", variant: "destructive" });
    } finally {
      setDeletingAllowanceId(null);
    }
  };

  // ── Loan handlers ──────────────────────────────────────────────────────────
  const handleLoanSave = async (data: CreateLoanDto) => {
    try {
      setLoanSaving(true);
      const r = await apiClient.createLoan(data);
      if (r?.data) setLoans((prev) => [r.data!, ...prev]);
      setLoanModalOpen(false);
      toast({ title: "Loan created." });
    } catch (err: unknown) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to create loan.", variant: "destructive" });
    } finally {
      setLoanSaving(false);
    }
  };

  const handleCancelLoan = async (id: number) => {
    try {
      setCancellingLoanId(id);
      await apiClient.cancelLoan(id);
      setLoans((prev) => prev.map((l) => (l.id === id ? { ...l, status: "cancelled" as const } : l)));
      toast({ title: "Loan cancelled." });
    } catch (err: unknown) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to cancel loan.", variant: "destructive" });
    } finally {
      setCancellingLoanId(null);
    }
  };

  const filteredLoans = loanStatusFilter === "all" ? loans : loans.filter((l) => l.status === loanStatusFilter);
  const currentSettings: OrgPayrollSettings = settings ?? {
    default_working_days: 26, hours_per_day: 8, overtime_multiplier: 1.5,
    late_deduction_type: "per_occurrence", late_deduction_amount: 0, late_threshold_count: 3,
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="text-3xl font-semibold text-foreground">Payroll Settings</h1>
        <p className="text-muted-foreground mt-1">
          Configure working days, allowances, tax brackets, and loan policies used in payroll calculation.
        </p>
      </motion.div>

      {/* ── Section 0: Calculation Settings ─────────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.0, duration: 0.4 }}>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Settings className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <CardTitle className="text-xl">Payroll Calculation Settings</CardTitle>
                <CardDescription>Default working day rules and late deduction policy</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {settingsLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Working Days / Month</Label>
                    <Input
                      type="number" min={1} max={31}
                      value={currentSettings.default_working_days}
                      onChange={settingsNumberField("default_working_days", 26)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Hours / Day</Label>
                    <Input
                      type="number" min={1} max={24}
                      value={currentSettings.hours_per_day}
                      onChange={settingsNumberField("hours_per_day", 8)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Overtime Multiplier</Label>
                    <Input
                      type="number" min={1} max={5} step={0.1}
                      value={currentSettings.overtime_multiplier}
                      onChange={settingsNumberField("overtime_multiplier", 1.5)}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Late Deduction Type</Label>
                    <Select
                      value={currentSettings.late_deduction_type}
                      onValueChange={(v) => settingsField("late_deduction_type", v as OrgPayrollSettings["late_deduction_type"])}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="per_occurrence">Per Occurrence</SelectItem>
                        <SelectItem value="threshold">Threshold-based</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {currentSettings.late_deduction_type === "per_occurrence" && (
                    <div className="space-y-2">
                      <Label>Late Deduction Amount (PKR)</Label>
                      <Input
                        type="number" min={0} step={0.01}
                        value={currentSettings.late_deduction_amount}
                        onChange={settingsNumberField("late_deduction_amount", 0)}
                      />
                    </div>
                  )}
                  {currentSettings.late_deduction_type === "threshold" && (
                    <div className="space-y-2">
                      <Label>Lates per half-day deduction</Label>
                      <Input
                        type="number" min={1}
                        value={currentSettings.late_threshold_count}
                        onChange={settingsNumberField("late_threshold_count", 3)}
                      />
                    </div>
                  )}
                </div>
                <div className="flex justify-end">
                  <Button onClick={handleSaveSettings} disabled={settingsSaving}>
                    {settingsSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Settings
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* ── Section 1: Allowances ────────────────────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05, duration: 0.4 }}>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <DollarSign className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-xl">Allowances Catalog</CardTitle>
                <CardDescription>Define recurring earning components added to employee payrolls</CardDescription>
              </div>
            </div>
            <Button
              size="sm"
              onClick={() => { setEditingAllowance(null); setAllowanceModalOpen(true); }}
            >
              <Plus className="mr-2 h-4 w-4" /> Add Allowance
            </Button>
          </CardHeader>
          <CardContent>
            {allowancesLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : allowances.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                <DollarSign className="h-10 w-10 mb-3 opacity-30" />
                <p className="font-medium">No allowances configured</p>
                <p className="text-sm mt-1">Add allowances here to include them in payroll calculations.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead className="text-right">Amount (PKR)</TableHead>
                    <TableHead>Taxable</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allowances.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell className="font-medium">{a.name}</TableCell>
                      <TableCell className="text-right">{fmtPKR(Number(a.amount))}</TableCell>
                      <TableCell>
                        {a.is_taxable
                          ? <span className="text-amber-600 text-sm font-medium">Yes</span>
                          : <span className="text-muted-foreground text-sm">No</span>}
                      </TableCell>
                      <TableCell>
                        <Badge variant={a.is_active ? "default" : "secondary"}>
                          {a.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost" size="icon" className="h-8 w-8"
                            onClick={() => { setEditingAllowance(a); setAllowanceModalOpen(true); }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost" size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleDeleteAllowance(a.id)}
                            disabled={deletingAllowanceId === a.id}
                          >
                            {deletingAllowanceId === a.id
                              ? <Loader2 className="h-4 w-4 animate-spin" />
                              : <Trash2 className="h-4 w-4" />}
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

      {/* ── Section 2: Tax Slabs ─────────────────────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.4 }}>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Percent className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <CardTitle className="text-xl">Tax Slabs</CardTitle>
                <CardDescription>Configure income tax brackets used in payroll calculation</CardDescription>
              </div>
            </div>
            <Button size="sm" onClick={() => { setEditingSlab(null); setTaxModalOpen(true); }}>
              <Plus className="mr-2 h-4 w-4" /> Add Tax Slab
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {overlap && (
              <div className="flex items-start gap-3 rounded-lg border border-yellow-300 bg-yellow-50 px-4 py-3 text-yellow-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-600" />
                <p className="text-sm font-medium">
                  Overlapping tax slabs detected. This may cause incorrect tax calculations.
                </p>
              </div>
            )}
            {taxLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : taxSlabs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                <Percent className="h-10 w-10 mb-3 opacity-30" />
                <p className="font-medium">No tax slabs configured yet</p>
                <p className="text-sm mt-1">Add income tax brackets to enable automatic tax deduction in payroll.</p>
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
                    .sort((a, b) => Number(a.min_income) - Number(b.min_income))
                    .map((slab) => (
                      <TableRow key={slab.id}>
                        <TableCell className="font-medium">
                          {Number(slab.min_income).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          {slab.max_income != null
                            ? Number(slab.max_income).toLocaleString()
                            : <span className="text-muted-foreground italic">No limit</span>}
                        </TableCell>
                        <TableCell>{Number(slab.tax_rate)}%</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost" size="icon" className="h-8 w-8"
                              onClick={() => { setEditingSlab(slab); setTaxModalOpen(true); }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost" size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              onClick={() => handleDeleteTax(slab.id)}
                              disabled={deletingTaxId === slab.id}
                            >
                              {deletingTaxId === slab.id
                                ? <Loader2 className="h-4 w-4 animate-spin" />
                                : <Trash2 className="h-4 w-4" />}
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

      {/* ── Section 3: Loans & Advances ──────────────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.4 }}>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CreditCard className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <CardTitle className="text-xl">Loans & Advances</CardTitle>
                <CardDescription>Manage employee loan repayment deductions in payroll</CardDescription>
              </div>
            </div>
            <Button size="sm" onClick={() => setLoanModalOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> Add Loan
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Status filter */}
            <div className="flex items-center gap-2">
              <Label className="shrink-0 text-sm text-muted-foreground">Filter by status:</Label>
              <Select value={loanStatusFilter} onValueChange={setLoanStatusFilter}>
                <SelectTrigger className="w-40 h-8"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {loansLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : filteredLoans.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                <CreditCard className="h-10 w-10 mb-3 opacity-30" />
                <p className="font-medium">No loans found</p>
                <p className="text-sm mt-1">
                  {loanStatusFilter === "all"
                    ? "Add a loan or advance to get started."
                    : `No ${loanStatusFilter} loans.`}
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Total (PKR)</TableHead>
                    <TableHead className="text-right">Remaining (PKR)</TableHead>
                    <TableHead className="text-right">Monthly (PKR)</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLoans.map((loan) => (
                    <TableRow key={loan.id}>
                      <TableCell className="font-medium">
                        {loan.employeeName ?? `Employee #${loan.employee_id}`}
                      </TableCell>
                      <TableCell className="capitalize">{loan.loan_type}</TableCell>
                      <TableCell className="text-right">{fmtPKR(Number(loan.total_amount))}</TableCell>
                      <TableCell className="text-right">{fmtPKR(Number(loan.remaining_amount))}</TableCell>
                      <TableCell className="text-right">{fmtPKR(Number(loan.monthly_deduction))}</TableCell>
                      <TableCell><LoanStatusBadge status={loan.status} /></TableCell>
                      <TableCell className="text-right">
                        {loan.status === "active" && (
                          <Button
                            variant="ghost" size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleCancelLoan(loan.id)}
                            disabled={cancellingLoanId === loan.id}
                            title="Cancel loan"
                          >
                            {cancellingLoanId === loan.id
                              ? <Loader2 className="h-4 w-4 animate-spin" />
                              : <XCircle className="h-4 w-4" />}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* ── Modals ───────────────────────────────────────────────────────── */}
      <TaxSlabModal
        open={taxModalOpen}
        editing={editingSlab}
        onSave={handleTaxSave}
        onClose={() => setTaxModalOpen(false)}
        isSaving={taxSaving}
      />
      <AllowanceModal
        open={allowanceModalOpen}
        editing={editingAllowance}
        onSave={handleAllowanceSave}
        onClose={() => setAllowanceModalOpen(false)}
        isSaving={allowanceSaving}
      />
      <LoanModal
        open={loanModalOpen}
        employees={employees}
        onSave={handleLoanSave}
        onClose={() => setLoanModalOpen(false)}
        isSaving={loanSaving}
      />
    </div>
  );
}
