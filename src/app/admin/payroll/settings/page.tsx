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
  Gift,
  Package,
  UserCheck,
  RefreshCw,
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
import {
  fetchEmployeeBonuses,
  createBonus as createBonusThunk,
  deleteBonus as deleteBonusThunk,
  fetchEmployeePackage,
  upsertEmployeePackage as upsertEmployeePackageThunk,
  fetchEmployeeAllowances,
  assignAllowanceToEmployee,
  revokeEmployeeAllowance as revokeAllowanceThunk,
} from '@/store/slices/payrollSlice';
import { apiClient } from "@/lib/api";
import { formatLoanEnd } from "@/lib/loan-end";
import { PenaltyAssignmentsCard } from "@/components/payroll/PenaltyAssignmentsCard";
import { PACKAGE_FIELD_LABELS } from '@/constants/payroll.constant';
import { fetchEmployees } from '@/store/slices/employeesSlice';
import type {
  OrgPayrollSettings,
  Allowance,
  CreateAllowanceDto,
  EmployeeLoan,
  CreateLoanDto,
  Bonus,
  CreateBonusDto,
  BonusType,
  UpsertPackageDto,
  EmployeeAllowance,
} from "@/types/payroll.types";
import type { Employee } from "@/types/employee.types";

// ─── overlap detection ────────────────────────────────────────────────────────
function hasOverlap(slabs: TaxSlab[]): boolean {
  if (slabs.length < 2) return false;
  const sorted = [...slabs].sort((a, b) => Number(a.min_income) - Number(b.min_income));
  for (let i = 0; i < sorted.length - 1; i++) {
    const cur = sorted[i];
    const next = sorted[i + 1];
    if ((cur.max_income == null ? Infinity : Number(cur.max_income)) > Number(next.min_income)) return true;
  }
  return false;
}

function fixedAmountJumps(slabs: TaxSlab[]): { id: number; min: number; fixed: number; expected: number }[] {
  const sorted = [...slabs].sort((a, b) => Number(a.min_income) - Number(b.min_income));
  const taxAt = (slab: TaxSlab, income: number) =>
    Number(slab.fixed_amount ?? 0) + (Number(slab.tax_rate) / 100) * (income - Number(slab.min_income));
  return sorted.flatMap((slab) => {
    const min = Number(slab.min_income);
    const covering = sorted.find((s) => min > Number(s.min_income) && (s.max_income == null || min <= Number(s.max_income)));
    const below = sorted.filter((s) => s.max_income != null && Number(s.max_income) <= min).at(-1);
    const expected = Math.round((covering ? taxAt(covering, min) : below ? taxAt(below, Number(below.max_income)) : 0) * 100) / 100;
    const fixed = Number(slab.fixed_amount ?? 0);
    return Math.abs(expected - fixed) >= 0.01 ? [{ id: slab.id, min, fixed, expected }] : [];
  });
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
  const [fixedAmount, setFixedAmount] = useState(editing?.fixed_amount != null ? String(Number(editing.fixed_amount)) : "");

  React.useEffect(() => {
    setMinIncome(editing ? String(editing.min_income) : "");
    setMaxIncome(editing?.max_income != null ? String(editing.max_income) : "");
    setTaxRate(editing ? String(editing.tax_rate) : "");
    setFixedAmount(editing?.fixed_amount != null ? String(Number(editing.fixed_amount)) : "");
  }, [editing, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({
      min_income: Number(minIncome),
      tax_rate: Number(taxRate),
      ...(fixedAmount.trim() !== "" ? { fixed_amount: Number(fixedAmount) } : {}),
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
            <Label htmlFor="fixed-amount">Fixed Amount (PKR)</Label>
            <Input id="fixed-amount" type="number" min={0} max={9999999999.99} step="0.01" placeholder={editing ? "Blank = keep current" : "Blank = carry on from the slab below"} value={fixedAmount} onChange={(e) => setFixedAmount(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tax-rate">Tax Rate (%) *</Label>
            <div className="relative">
              <Input id="tax-rate" type="number" min={0} max={100} step="0.01" placeholder="e.g. 5" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className="pr-8" required />
              <Percent className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Annual tax = fixed amount + tax rate on income above Min Income. Start each slab at the previous slab&apos;s Max Income. When adding a slab, leave Fixed Amount blank to carry on from the slab below.</p>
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
    case "active":    return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-green-800 shadow-none hover:bg-transparent">Active</Badge>;
    case "completed": return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-blue-800 shadow-none hover:bg-transparent">Completed</Badge>;
    case "cancelled": return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-red-800 shadow-none hover:bg-transparent">Cancelled</Badge>;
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
  const jumps = fixedAmountJumps(taxSlabs);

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

  // ── Employees (from Redux) ───────────────────────────────────────────────
  const employees = useAppSelector((state) => state.employees.employees) ?? [];
  // ── Bonus section ──────────────────────────────────────────────────────
  const bonuses = useAppSelector((state) => state.payroll.bonuses);
  const bonusesLoading = useAppSelector((state) => state.payroll.bonusesLoading);
  const [bonusEmployeeId, setBonusEmployeeId] = useState<string>("");
  const [bonusYear, setBonusYear] = useState(new Date().getFullYear());
  const [bonusModalOpen, setBonusModalOpen] = useState(false);
  const [bonusSaving, setBonusSaving] = useState(false);
  const [deletingBonusId, setDeletingBonusId] = useState<number | null>(null);
  const [bonusForm, setBonusForm] = useState<{ employee_id: string; bonus_type: BonusType; amount: string; year: string; month: string; notes: string }>({
    employee_id: "", bonus_type: "performance", amount: "", year: String(new Date().getFullYear()), month: "", notes: "",
  });

  // ── Employee Package section ───────────────────────────────────────────
  const employeePackage = useAppSelector((state) => state.payroll.employeePackage);
  const packageLoading = useAppSelector((state) => state.payroll.packageLoading);
  const [pkgEmployeeId, setPkgEmployeeId] = useState<string>("");
  const [pkgForm, setPkgForm] = useState<UpsertPackageDto>({ medical_insurance_amount: 0, medical_insurance_limit: 0, opd_amount: 0, opd_balance: 0 });
  const [pkgSaving, setPkgSaving] = useState(false);

  // ── Assign Allowances section ──────────────────────────────────────────
  const employeeAllowances = useAppSelector((state) => state.payroll.employeeAllowances);
  const defaultAmountFor = (allowanceId: number) => {
    const allowance = allowances.find((a) => a.id === allowanceId);
    return allowance ? fmtPKR(Number(allowance.amount)) : '—';
  };
  const isAssignmentActive = (ea: EmployeeAllowance) =>
    !ea.effective_to || new Date(ea.effective_to) > new Date();
  const empAllowancesLoading = useAppSelector((state) => state.payroll.empAllowancesLoading);
  const [assignEmpId, setAssignEmpId] = useState<string>("");
  const [assignAllowanceId, setAssignAllowanceId] = useState<string>("");
  const [assignCustomAmount, setAssignCustomAmount] = useState<string>("");
  const [assigning, setAssigning] = useState(false);
  const [revokingId, setRevokingId] = useState<number | null>(null);
  // Load everything on mount
  useEffect(() => {
    setSettingsLoading(true);
    setAllowancesLoading(true);
    setLoansLoading(true);

    dispatch(fetchEmployees({ page: 1, pageSize: 100 }));

    Promise.all([
      apiClient.getPayrollSettings()
        .then((r) => { if (r?.data) setSettings(r.data); })
        .catch(() => {})
        .finally(() => setSettingsLoading(false)),

      apiClient.getOrgAllowances()
        .then((r) => setAllowances(r?.data?.items ?? []))
        .catch(() => {})
        .finally(() => setAllowancesLoading(false)),

      apiClient.getLoans()
        .then((r) => {
          const list = r?.data?.items ?? r?.data ?? [];
          setLoans(Array.isArray(list) ? list : []);
        })
        .catch(() => {})
        .finally(() => setLoansLoading(false)),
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

  // ── Bonus handlers ─────────────────────────────────────────────────────
  const handleLoadBonuses = () => {
    if (bonusEmployeeId) dispatch(fetchEmployeeBonuses({ employeeId: Number(bonusEmployeeId), year: bonusYear || undefined }));
  };

  const handleCreateBonus = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBonusSaving(true);
      const result = await dispatch(createBonusThunk({
        employee_id: Number(bonusForm.employee_id),
        bonus_type: bonusForm.bonus_type,
        amount: Number(bonusForm.amount),
        year: Number(bonusForm.year),
        month: bonusForm.month ? Number(bonusForm.month) : undefined,
        notes: bonusForm.notes || undefined,
      }));
      if (createBonusThunk.rejected.match(result)) throw new Error(result.payload as string);
      toast({ title: "Bonus created." });
      setBonusModalOpen(false);
      setBonusForm({ employee_id: "", bonus_type: "performance", amount: "", year: String(new Date().getFullYear()), month: "", notes: "" });
      if (bonusEmployeeId) dispatch(fetchEmployeeBonuses({ employeeId: Number(bonusEmployeeId), year: bonusYear || undefined }));
    } catch (err: unknown) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to create bonus.", variant: "destructive" });
    } finally {
      setBonusSaving(false);
    }
  };

  const handleDeleteBonus = async (id: number) => {
    try {
      setDeletingBonusId(id);
      await dispatch(deleteBonusThunk(id));
      toast({ title: "Bonus deleted." });
    } finally {
      setDeletingBonusId(null);
    }
  };

  // ── Package handlers ────────────────────────────────────────────────────
  useEffect(() => {
    if (!pkgEmployeeId) return;
    dispatch(fetchEmployeePackage(Number(pkgEmployeeId)));
  }, [pkgEmployeeId, dispatch]);

  useEffect(() => {
    if (employeePackage) {
      setPkgForm({
        medical_insurance_amount: Number(employeePackage.medical_insurance_amount ?? 0),
        medical_insurance_limit: Number(employeePackage.medical_insurance_limit ?? 0),
        opd_amount: Number(employeePackage.opd_amount ?? 0),
        opd_balance: Number(employeePackage.opd_balance ?? 0),
      });
    }
  }, [employeePackage]);

  const handleSavePackage = async () => {
    if (!pkgEmployeeId) return;
    try {
      setPkgSaving(true);
      const result = await dispatch(upsertEmployeePackageThunk({ employeeId: Number(pkgEmployeeId), data: pkgForm }));
      if (upsertEmployeePackageThunk.rejected.match(result)) throw new Error(result.payload as string);
      toast({ title: "Employee package saved." });
    } catch (err: unknown) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to save package.", variant: "destructive" });
    } finally {
      setPkgSaving(false);
    }
  };

  // ── Assign Allowance handlers ──────────────────────────────────────────
  useEffect(() => {
    if (!assignEmpId) return;
    dispatch(fetchEmployeeAllowances(Number(assignEmpId)));
  }, [assignEmpId, dispatch]);

  const handleAssignAllowance = async () => {
    if (!assignEmpId || !assignAllowanceId) return;
    try {
      setAssigning(true);
      const result = await dispatch(assignAllowanceToEmployee({
        employee_id: Number(assignEmpId),
        allowance_id: Number(assignAllowanceId),
        amount: assignCustomAmount ? Number(assignCustomAmount) : undefined,
      }));
      if (assignAllowanceToEmployee.rejected.match(result)) throw new Error(result.payload as string);
      toast({ title: "Allowance assigned." });
      setAssignAllowanceId(""); setAssignCustomAmount("");
    } catch (err: unknown) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to assign allowance.", variant: "destructive" });
    } finally {
      setAssigning(false);
    }
  };

  const handleRevokeAllowance = async (id: number) => {
    try {
      setRevokingId(id);
      await dispatch(revokeAllowanceThunk(id));
      toast({ title: "Allowance revoked." });
    } finally {
      setRevokingId(null);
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
                      onFocus={(e) => e.target.select()}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Hours / Day</Label>
                    <Input
                      type="number" min={1} max={24}
                      value={currentSettings.hours_per_day}
                      onChange={settingsNumberField("hours_per_day", 8)}
                      onFocus={(e) => e.target.select()}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Overtime Multiplier</Label>
                    <Input
                      type="number" min={1} max={5} step={0.1}
                      value={currentSettings.overtime_multiplier}
                      onChange={settingsNumberField("overtime_multiplier", 1.5)}
                      onFocus={(e) => e.target.select()}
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
                        type="number" min={0} step={1}
                        value={currentSettings.late_deduction_amount || ''}
                        placeholder="e.g. 1000"
                        onChange={settingsNumberField("late_deduction_amount", 0)}
                        onFocus={(e) => e.target.select()}
                      />
                    </div>
                  )}
                  {currentSettings.late_deduction_type === "threshold" && (
                    <div className="space-y-2">
                      <Label>Lates per half-day deduction</Label>
                      <Input
                        type="number" min={1}
                        value={currentSettings.late_threshold_count || ''}
                        placeholder="e.g. 3"
                        onChange={settingsNumberField("late_threshold_count", 3)}
                        onFocus={(e) => e.target.select()}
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
            {jumps.map((jump) => (
              <div key={jump.id} className="flex items-start gap-3 rounded-lg border border-yellow-300 bg-yellow-50 px-4 py-3 text-yellow-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-600" />
                <p className="text-sm font-medium">
                  The slab from PKR {jump.min.toLocaleString()} has a fixed amount of PKR {jump.fixed.toLocaleString()}, but the slab below reaches PKR {jump.expected.toLocaleString()} there. Update its fixed amount so tax does not jump at this boundary.
                </p>
              </div>
            ))}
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
                    <TableHead>Fixed Amount (PKR)</TableHead>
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
                        <TableCell>{Number(slab.fixed_amount ?? 0).toLocaleString()}</TableCell>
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
                    <TableHead>Expected end</TableHead>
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
                      <TableCell>{formatLoanEnd(loan)}</TableCell>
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

      {/* ── Section 4: Assign Allowances to Employees ────────────────────── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.4 }}>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 rounded-lg"><UserCheck className="h-5 w-5 text-indigo-600" /></div>
              <div>
                <CardTitle className="text-xl">Assign Allowances to Employees</CardTitle>
                <CardDescription>Select an employee to view and manage their individual allowance assignments</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3 flex-wrap items-end">
              <div className="flex-1 min-w-[200px] space-y-2">
                <Label>Employee</Label>
                <Select value={assignEmpId} onValueChange={setAssignEmpId}>
                  <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                  <SelectContent>{employees.map((e) => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              {assignEmpId && (
                <>
                  <div className="flex-1 min-w-[180px] space-y-2">
                    <Label>Allowance</Label>
                    <Select value={assignAllowanceId} onValueChange={setAssignAllowanceId}>
                      <SelectTrigger><SelectValue placeholder="Select allowance" /></SelectTrigger>
                      <SelectContent>{allowances.map((a) => <SelectItem key={a.id} value={String(a.id)}>{a.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="w-36 space-y-2">
                    <Label>Custom Amount (PKR)</Label>
                    <Input type="number" placeholder="Leave blank = default" value={assignCustomAmount} onChange={(e) => setAssignCustomAmount(e.target.value)} />
                  </div>
                  <Button onClick={handleAssignAllowance} disabled={assigning || !assignAllowanceId}>
                    {assigning ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                    Assign
                  </Button>
                </>
              )}
            </div>
            {assignEmpId && (
              empAllowancesLoading ? (
                <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
              ) : employeeAllowances.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">No allowances assigned to this employee.</p>
              ) : (
                <Table>
                  <TableHeader><TableRow><TableHead>Allowance</TableHead><TableHead className="text-right">Default (PKR)</TableHead><TableHead className="text-right">Custom (PKR)</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {employeeAllowances.map((ea) => (
                      <TableRow key={ea.id}>
                        <TableCell className="font-medium">{ea.allowance?.name ?? `Allowance #${ea.allowance_id}`}</TableCell>
                        <TableCell className="text-right">{defaultAmountFor(ea.allowance_id)}</TableCell>
                        <TableCell className="text-right">{ea.amount != null ? fmtPKR(Number(ea.amount)) : <span className="text-muted-foreground italic text-sm">default</span>}</TableCell>
                        <TableCell><Badge variant={isAssignmentActive(ea) ? "default" : "secondary"}>{isAssignmentActive(ea) ? "Active" : "Ended"}</Badge></TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleRevokeAllowance(ea.id)} disabled={revokingId === ea.id}>
                            {revokingId === ea.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )
            )}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22, duration: 0.4 }}>
        <PenaltyAssignmentsCard employees={employees} />
      </motion.div>

      {/* ── Section 5: Employee Packages ─────────────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.4 }}>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-teal-100 rounded-lg"><Package className="h-5 w-5 text-teal-600" /></div>
              <div>
                <CardTitle className="text-xl">Employee Benefit Package</CardTitle>
                <CardDescription>Configure base salary, medical insurance and OPD per employee</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3 items-end flex-wrap">
              <div className="w-64 space-y-2">
                <Label>Select Employee</Label>
                <Select value={pkgEmployeeId} onValueChange={setPkgEmployeeId}>
                  <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                  <SelectContent>{employees.map((e) => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            {pkgEmployeeId && (
              packageLoading ? (
                <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
              ) : (
                <div className="space-y-4 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <p className="text-sm text-muted-foreground sm:col-span-2 lg:col-span-3">Base salary is the employee&apos;s salary, edited on their profile.</p>
                    <div className="space-y-2"><Label>{PACKAGE_FIELD_LABELS.medical_insurance_amount}</Label><Input type="number" min={0} placeholder="e.g. 5000" value={pkgForm.medical_insurance_amount || ''} onFocus={(e) => e.target.select()} onChange={(e) => setPkgForm((p) => ({ ...p, medical_insurance_amount: e.target.value === '' ? 0 : Number(e.target.value) }))} /></div>
                    <div className="space-y-2"><Label>{PACKAGE_FIELD_LABELS.medical_insurance_limit}</Label><Input type="number" min={0} placeholder="e.g. 100000" value={pkgForm.medical_insurance_limit || ''} onFocus={(e) => e.target.select()} onChange={(e) => setPkgForm((p) => ({ ...p, medical_insurance_limit: e.target.value === '' ? 0 : Number(e.target.value) }))} /></div>
                    <div className="space-y-2"><Label>{PACKAGE_FIELD_LABELS.opd_amount}</Label><Input type="number" min={0} placeholder="e.g. 3000" value={pkgForm.opd_amount || ''} onFocus={(e) => e.target.select()} onChange={(e) => setPkgForm((p) => ({ ...p, opd_amount: e.target.value === '' ? 0 : Number(e.target.value) }))} /></div>
                    <div className="space-y-2"><Label>{PACKAGE_FIELD_LABELS.opd_balance}</Label><Input type="number" min={0} placeholder="e.g. 3000" value={pkgForm.opd_balance || ''} onFocus={(e) => e.target.select()} onChange={(e) => setPkgForm((p) => ({ ...p, opd_balance: e.target.value === '' ? 0 : Number(e.target.value) }))} /></div>
                  </div>
                  <div className="flex justify-end">
                    <Button onClick={handleSavePackage} disabled={pkgSaving}>
                      {pkgSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      Save Package
                    </Button>
                  </div>
                </div>
              )
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* ── Section 6: Bonuses ───────────────────────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.4 }}>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg"><Gift className="h-5 w-5 text-yellow-600" /></div>
              <div>
                <CardTitle className="text-xl">Bonuses</CardTitle>
                <CardDescription>Manage performance, festival, and annual bonuses per employee</CardDescription>
              </div>
            </div>
            <Button size="sm" onClick={() => setBonusModalOpen(true)}><Plus className="mr-2 h-4 w-4" /> Add Bonus</Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3 items-end flex-wrap">
              <div className="w-56 space-y-2">
                <Label>Employee</Label>
                <Select value={bonusEmployeeId} onValueChange={setBonusEmployeeId}>
                  <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                  <SelectContent>{employees.map((e) => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="w-28 space-y-2">
                <Label>Year</Label>
                <Input type="number" value={bonusYear} onChange={(e) => setBonusYear(Number(e.target.value))} />
              </div>
              <Button variant="outline" onClick={handleLoadBonuses} disabled={!bonusEmployeeId || bonusesLoading}>
                {bonusesLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
                Load
              </Button>
            </div>
            {bonusesLoading ? (
              <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
            ) : bonuses.length === 0 && bonusEmployeeId ? (
              <p className="text-sm text-muted-foreground text-center py-6">No bonuses found for this employee / year.</p>
            ) : bonuses.length > 0 ? (
              <Table>
                <TableHeader><TableRow><TableHead>Type</TableHead><TableHead className="text-right">Amount (PKR)</TableHead><TableHead>Year</TableHead><TableHead>Month</TableHead><TableHead>Notes</TableHead><TableHead>Paid</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {bonuses.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="capitalize font-medium">{b.bonus_type}</TableCell>
                      <TableCell className="text-right">{fmtPKR(Number(b.amount))}</TableCell>
                      <TableCell>{b.year}</TableCell>
                      <TableCell>{b.month ?? '—'}</TableCell>
                      <TableCell className="max-w-[150px] truncate">{b.notes ?? '—'}</TableCell>
                      <TableCell>
                        {b.is_paid ? (
                          <Badge variant="outline" className="border-transparent bg-transparent font-bold text-green-800 shadow-none hover:bg-transparent">Yes</Badge>
                        ) : (
                          <Badge variant="outline" className="border-transparent bg-transparent font-bold text-gray-700 shadow-none hover:bg-transparent">No</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDeleteBonus(b.id)} disabled={deletingBonusId === b.id}>
                          {deletingBonusId === b.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : null}
          </CardContent>
        </Card>
      </motion.div>

      {/* ── Modals ───────────────────────────────────────────────────────── */}      <TaxSlabModal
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

      {/* Bonus Modal */}
      <Dialog open={bonusModalOpen} onOpenChange={(v) => !v && setBonusModalOpen(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Bonus</DialogTitle>
            <DialogDescription>Issue a bonus or commission to an employee.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateBonus} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Employee *</Label>
              <Select value={bonusForm.employee_id} onValueChange={(v) => setBonusForm((p) => ({ ...p, employee_id: v }))}>
                <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                <SelectContent>{employees.map((e) => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Bonus Type</Label>
              <Select value={bonusForm.bonus_type} onValueChange={(v) => setBonusForm((p) => ({ ...p, bonus_type: v as BonusType }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="performance">Performance</SelectItem>
                  <SelectItem value="festival">Festival</SelectItem>
                  <SelectItem value="annual">Annual</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Amount (PKR) *</Label><Input type="number" min={1} placeholder="e.g. 10000" value={bonusForm.amount} onChange={(e) => setBonusForm((p) => ({ ...p, amount: e.target.value }))} required /></div>
              <div className="space-y-2"><Label>Year *</Label><Input type="number" min={2020} value={bonusForm.year} onChange={(e) => setBonusForm((p) => ({ ...p, year: e.target.value }))} required /></div>
            </div>
            <div className="space-y-2"><Label>Month (optional)</Label><Input type="number" min={1} max={12} placeholder="1–12" value={bonusForm.month} onChange={(e) => setBonusForm((p) => ({ ...p, month: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Notes</Label><Textarea rows={2} value={bonusForm.notes} onChange={(e) => setBonusForm((p) => ({ ...p, notes: e.target.value }))} placeholder="Optional remarks..." /></div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setBonusModalOpen(false)} disabled={bonusSaving}>Cancel</Button>
              <Button type="submit" disabled={bonusSaving || !bonusForm.employee_id || !bonusForm.amount}>
                {bonusSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Add Bonus
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
