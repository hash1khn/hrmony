"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Plus,
  Pencil,
  Trash2,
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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { ErrorState } from "@/components/ui/data-states";
import { useConfirm } from "@/components/ui/confirm-provider";
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { ContributionRatesCard } from '@/components/payroll/ContributionRatesCard';
import { TaxSlabsCard } from '@/components/payroll/TaxSlabsCard';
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
import { fmtPKR } from "@/lib/format-pkr";
import { toErrorMessage } from "@/lib/utils";
import { PenaltyAssignmentsCard } from "@/components/payroll/PenaltyAssignmentsCard";
import { BONUS_TYPE_LABELS, PACKAGE_FIELD_LABELS } from '@/constants/payroll.constant';
import { fetchEmployees } from '@/store/slices/employeesSlice';
import type {
  OrgPayrollSettings,
  Allowance,
  CreateAllowanceDto,
  UpdateAllowanceDto,
  EmployeeLoan,
  CreateLoanDto,
  
  
  BonusType,
  UpsertPackageDto,
  EmployeeAllowance,
} from "@/types/payroll.types";
import type { Employee } from "@/types/employee.types";
import { PayComponentModal } from "@/components/payroll/PayComponentModal";
import { SalaryStructuresCard } from "@/components/payroll/SalaryStructuresCard";
import { componentValueLabel, CUSTOM_AMOUNT_HINT, DEDUCTION_SUFFIX } from "@/lib/pay-components";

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
            <Label htmlFor="payroll-settings-employee">Employee *</Label>
            <Select value={employeeId} onValueChange={setEmployeeId}>
              <SelectTrigger id="payroll-settings-employee"><SelectValue placeholder="Select employee" /></SelectTrigger>
              <SelectContent>
                {employees.map((e) => (
                  <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="payroll-settings-type">Type</Label>
            <Select value={loanType} onValueChange={(v) => setLoanType(v as "loan" | "advance")}>
              <SelectTrigger id="payroll-settings-type"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="loan">Loan</SelectItem>
                <SelectItem value="advance">Salary Advance</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="payroll-settings-total-amount-pkr">Total Amount (PKR) *</Label>
              <Input id="payroll-settings-total-amount-pkr" type="number" min={1} placeholder="e.g. 50000" value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="payroll-settings-monthly-deduction-pkr">Monthly Deduction (PKR) *</Label>
              <Input id="payroll-settings-monthly-deduction-pkr" type="number" min={1} placeholder="e.g. 5000" value={monthlyDeduction} onChange={(e) => setMonthlyDeduction(e.target.value)} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="payroll-settings-start-date">Start Date</Label>
            <Input id="payroll-settings-start-date" type="date" value={startedAt} onChange={(e) => setStartedAt(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="payroll-settings-notes">Notes</Label>
            <Textarea id="payroll-settings-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional remarks..." />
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
  const confirm = useConfirm();
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  // ── Payroll Settings ───────────────────────────────────────────────────────
  const [settings, setSettings] = useState<OrgPayrollSettings | null>(null);
  const [settingsFailed, setSettingsFailed] = useState(false);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);

  // ── Allowances ─────────────────────────────────────────────────────────────
  const [allowances, setAllowances] = useState<Allowance[]>([]);
  const [allowancesLoading, setAllowancesLoading] = useState(false);
  const [allowancesFailed, setAllowancesFailed] = useState(false);
  const [allowancesTotal, setAllowancesTotal] = useState(0);
  const [allowanceModalOpen, setAllowanceModalOpen] = useState(false);
  const [editingAllowance, setEditingAllowance] = useState<Allowance | null>(null);
  const [allowanceSaving, setAllowanceSaving] = useState(false);
  const [deletingAllowanceId, setDeletingAllowanceId] = useState<number | null>(null);

  // ── Loans ──────────────────────────────────────────────────────────────────
  const [loans, setLoans] = useState<EmployeeLoan[]>([]);
  const [loansFailed, setLoansFailed] = useState(false);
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
  const [bonusForm, setBonusForm] = useState<{ employee_id: string; type: BonusType; amount: string; year: string; month: string; description: string }>({
    employee_id: "", type: "bonus", amount: "", year: String(new Date().getFullYear()), month: String(new Date().getMonth() + 1), description: "",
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
    return allowance ? componentValueLabel(allowance) : '-';
  };
  const isAssignmentActive = (ea: EmployeeAllowance) =>
    !ea.effective_to || new Date(ea.effective_to) > new Date();
  const empAllowancesLoading = useAppSelector((state) => state.payroll.empAllowancesLoading);
  const [assignEmpId, setAssignEmpId] = useState<string>("");
  const [assignAllowanceId, setAssignAllowanceId] = useState<string>("");
  const [assignCustomAmount, setAssignCustomAmount] = useState<string>("");
  const [assigning, setAssigning] = useState(false);
  const [revokingId, setRevokingId] = useState<number | null>(null);
  const loadSettings = useCallback(() => {
    setSettingsLoading(true);
    setSettingsFailed(false);
    return apiClient.getPayrollSettings()
      .then((r) => { if (r?.data) setSettings(r.data); })
      .catch(() => setSettingsFailed(true))
      .finally(() => setSettingsLoading(false));
  }, []);

  const loadAllowances = useCallback(() => {
    setAllowancesLoading(true);
    setAllowancesFailed(false);
    return apiClient.getOrgAllowances({ limit: 100 })
      .then((r) => {
        setAllowances(r?.data?.items ?? []);
        setAllowancesTotal(r?.data?.pagination?.total ?? 0);
      })
      .catch(() => setAllowancesFailed(true))
      .finally(() => setAllowancesLoading(false));
  }, []);

  const loadLoans = useCallback(() => {
    setLoansLoading(true);
    setLoansFailed(false);
    return apiClient.getLoans()
      .then((r) => {
        const list = r?.data?.items ?? r?.data ?? [];
        setLoans(Array.isArray(list) ? list : []);
      })
      .catch(() => setLoansFailed(true))
      .finally(() => setLoansLoading(false));
  }, []);

  // Load everything on mount
  useEffect(() => {
    dispatch(fetchEmployees({ page: 1, pageSize: 100 }));
    void loadSettings();
    void loadAllowances();
    void loadLoans();
  }, [dispatch, loadSettings, loadAllowances, loadLoans]);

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

  // ── Allowance handlers ─────────────────────────────────────────────────────
  const handleAllowanceSave = async (data: CreateAllowanceDto | UpdateAllowanceDto) => {
    try {
      setAllowanceSaving(true);
      if (editingAllowance) {
        const update: UpdateAllowanceDto = {
          name: data.name,
          amount: data.amount,
          percentage: data.percentage,
          is_taxable: data.is_taxable,
        };
        const r = await apiClient.updateAllowance(editingAllowance.id, update);
        if (r?.data) setAllowances((prev) => prev.map((a) => (a.id === editingAllowance.id ? r.data! : a)));
        toast({ title: "Pay component updated." });
      } else {
        const r = await apiClient.createAllowance(data);
        if (r?.data) {
          setAllowances((prev) => [...prev, r.data!]);
          setAllowancesTotal((prev) => prev + 1);
        }
        toast({ title: "Pay component added." });
      }
      setAllowanceModalOpen(false);
    } catch (err: unknown) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to save pay component.", variant: "destructive" });
    } finally {
      setAllowanceSaving(false);
    }
  };

  const handleDeleteAllowance = async (id: number) => {
    if (!(await confirm({ title: "Delete this pay component?", description: "This cannot be undone.", confirmLabel: "Delete component" }))) return;
    try {
      setDeletingAllowanceId(id);
      await apiClient.deleteAllowance(id);
      setAllowances((prev) => prev.filter((a) => a.id !== id));
      setAllowancesTotal((prev) => Math.max(0, prev - 1));
      toast({ title: "Pay component deleted." });
    } catch (err: unknown) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to delete pay component.", variant: "destructive" });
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
    if (!(await confirm({ title: "Cancel this loan?", description: "This cannot be undone.", confirmLabel: "Cancel loan", cancelLabel: "Keep loan" }))) return;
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
        type: bonusForm.type,
        amount: Number(bonusForm.amount),
        year: Number(bonusForm.year),
        month: Number(bonusForm.month),
        description: bonusForm.description || undefined,
      }));
      if (createBonusThunk.rejected.match(result)) throw new Error(result.payload as string);
      toast({ title: "Bonus created." });
      setBonusModalOpen(false);
      setBonusForm({ employee_id: "", type: "bonus", amount: "", year: String(new Date().getFullYear()), month: String(new Date().getMonth() + 1), description: "" });
      if (bonusEmployeeId) dispatch(fetchEmployeeBonuses({ employeeId: Number(bonusEmployeeId), year: bonusYear || undefined }));
    } catch (err: unknown) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to create bonus.", variant: "destructive" });
    } finally {
      setBonusSaving(false);
    }
  };

  const handleDeleteBonus = async (id: number) => {
    if (!(await confirm({ title: "Delete this bonus?", description: "This cannot be undone.", confirmLabel: "Delete bonus" }))) return;
    try {
      setDeletingBonusId(id);
      await dispatch(deleteBonusThunk(id)).unwrap();
      toast({ title: "Bonus deleted." });
    } catch (err: unknown) {
      toast({ title: "Error", description: toErrorMessage(err, "Failed to delete bonus."), variant: "destructive" });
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
    if (!(await confirm({ title: "Revoke this allowance?", description: "The employee stops receiving it.", confirmLabel: "Revoke allowance" }))) return;
    try {
      setRevokingId(id);
      await dispatch(revokeAllowanceThunk(id)).unwrap();
      toast({ title: "Allowance revoked." });
    } catch (err: unknown) {
      toast({ title: "Error", description: toErrorMessage(err, "Failed to revoke allowance."), variant: "destructive" });
    } finally {
      setRevokingId(null);
    }
  };

  const employeeNames = useMemo(() => new Map(employees.map((e) => [e.id, e.name])), [employees]);
  const loanEmployeeName = (loan: EmployeeLoan) =>
    loan.employeeName || employeeNames.get(loan.employee_id) || `Employee #${loan.employee_id}`;
  const filteredLoans = loanStatusFilter === "all" ? loans : loans.filter((l) => l.status === loanStatusFilter);
  const currentSettings: OrgPayrollSettings = settings ?? {
    default_working_days: 26, hours_per_day: 8, overtime_multiplier: 1.5,
    late_deduction_type: "per_occurrence", late_deduction_amount: 0, late_threshold_count: 3,
  };
  // Older rows can hold a type the payroll calculation does not know, such as "fixed"
  const storedLateType: string = currentSettings.late_deduction_type;
  const unsupportedLateType = ["per_occurrence", "threshold"].includes(storedLateType) ? null : storedLateType;

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Payroll Settings</h1>
        <p className="text-muted-foreground mt-1">
          Configure working days, allowances, tax brackets, and loan policies used in payroll calculation.
        </p>
      </div>

      {/* ── Section 0: Calculation Settings ─────────────────────────────── */}
      <div>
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
            ) : settingsFailed ? (
              <ErrorState title="Could not load the payroll settings." onRetry={() => void loadSettings()} />
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="payroll-settings-working-days-month">Working Days / Month</Label>
                    <Input id="payroll-settings-working-days-month"
                      type="number" min={1} max={31}
                      value={currentSettings.default_working_days}
                      onChange={settingsNumberField("default_working_days", 26)}
                      onFocus={(e) => e.target.select()}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="payroll-settings-hours-day">Hours / Day</Label>
                    <Input id="payroll-settings-hours-day"
                      type="number" min={1} max={24}
                      value={currentSettings.hours_per_day}
                      onChange={settingsNumberField("hours_per_day", 8)}
                      onFocus={(e) => e.target.select()}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="payroll-settings-overtime-multiplier">Overtime Multiplier</Label>
                    <Input id="payroll-settings-overtime-multiplier"
                      type="number" min={1} max={5} step={0.1}
                      value={currentSettings.overtime_multiplier}
                      onChange={settingsNumberField("overtime_multiplier", 1.5)}
                      onFocus={(e) => e.target.select()}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="payroll-settings-late-deduction-type">Late Deduction Type</Label>
                    <Select
                      value={currentSettings.late_deduction_type}
                      onValueChange={(v) => settingsField("late_deduction_type", v as OrgPayrollSettings["late_deduction_type"])}
                    >
                      <SelectTrigger id="payroll-settings-late-deduction-type"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="per_occurrence">Per Occurrence</SelectItem>
                        <SelectItem value="threshold">Threshold-based</SelectItem>
                        {unsupportedLateType && (
                          <SelectItem value={unsupportedLateType} disabled className="capitalize">
                            {unsupportedLateType.replace(/_/g, " ")} (not supported)
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    {unsupportedLateType && (
                      <p className="text-xs text-amber-700">
                        Payroll applies no late deduction for this type. Choose one of the others.
                      </p>
                    )}
                  </div>
                  {currentSettings.late_deduction_type === "per_occurrence" && (
                    <div className="space-y-2">
                      <Label htmlFor="payroll-settings-late-deduction-amount-pkr">Late Deduction Amount (PKR)</Label>
                      <Input id="payroll-settings-late-deduction-amount-pkr"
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
                      <Label htmlFor="payroll-settings-lates-per-half-day-deduction">Lates per half-day deduction</Label>
                      <Input id="payroll-settings-lates-per-half-day-deduction"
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
      </div>

      {/* ── Section 1: Allowances ────────────────────────────────────────── */}
      <div>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <DollarSign className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-xl">Pay Components</CardTitle>
                <CardDescription>Define recurring earnings and deductions, fixed or as a percentage of basic</CardDescription>
              </div>
            </div>
            <Button
              size="sm"
              onClick={() => { setEditingAllowance(null); setAllowanceModalOpen(true); }}
            >
              <Plus className="mr-2 h-4 w-4" /> Add Component
            </Button>
          </CardHeader>
          <CardContent>
            {allowancesLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : allowancesFailed ? (
              <ErrorState title="Could not load pay components." onRetry={() => void loadAllowances()} />
            ) : allowances.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                <DollarSign className="h-10 w-10 mb-3 opacity-30" />
                <p className="font-medium">No pay components configured</p>
                <p className="text-sm mt-1">Add pay components here to include them in payroll calculations.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Value</TableHead>
                    <TableHead>Taxable</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allowances.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell className="font-medium">{a.name}</TableCell>
                      <TableCell>{a.kind === "deduction" ? "Deduction" : "Earning"}</TableCell>
                      <TableCell className="text-right">{componentValueLabel(a)}</TableCell>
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
                            aria-label={`Edit ${a.name}`}
                            onClick={() => { setEditingAllowance(a); setAllowanceModalOpen(true); }}
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost" size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            aria-label={`Delete ${a.name}`}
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
            {allowancesTotal > allowances.length && (
              <p className="mt-3 text-sm text-muted-foreground">Showing the first 100 pay components.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <SalaryStructuresCard allowances={allowances} employees={employees} />

      {/* ── Section 2: Tax Slabs ─────────────────────────────────────────── */}
      <div>
        <TaxSlabsCard />
      </div>

      <ContributionRatesCard />

      {/* ── Section 3: Loans & Advances ──────────────────────────────────── */}
      <div>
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
              <Label htmlFor="payroll-settings-filter-by-status" className="shrink-0 text-sm text-muted-foreground">Filter by status:</Label>
              <Select value={loanStatusFilter} onValueChange={setLoanStatusFilter}>
                <SelectTrigger id="payroll-settings-filter-by-status" className="w-40 h-8"><SelectValue /></SelectTrigger>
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
            ) : loansFailed ? (
              <ErrorState title="Could not load loans." onRetry={() => void loadLoans()} />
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
                        {loanEmployeeName(loan)}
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
                            aria-label={`Cancel ${loan.loan_type} loan for ${loanEmployeeName(loan)}`}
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
      </div>

      {/* ── Section 4: Assign Allowances to Employees ────────────────────── */}
      <div>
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
                <Label htmlFor="payroll-settings-employee-2">Employee</Label>
                <Select value={assignEmpId} onValueChange={setAssignEmpId}>
                  <SelectTrigger id="payroll-settings-employee-2"><SelectValue placeholder="Select employee" /></SelectTrigger>
                  <SelectContent>{employees.map((e) => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              {assignEmpId && (
                <>
                  <div className="flex-1 min-w-[180px] space-y-2">
                    <Label htmlFor="payroll-settings-allowance">Allowance</Label>
                    <Select value={assignAllowanceId} onValueChange={setAssignAllowanceId}>
                      <SelectTrigger id="payroll-settings-allowance"><SelectValue placeholder="Select allowance" /></SelectTrigger>
                      <SelectContent>{allowances.map((a) => <SelectItem key={a.id} value={String(a.id)}>{a.name} ({componentValueLabel(a)}){a.kind === "deduction" ? DEDUCTION_SUFFIX : ""}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="w-36 space-y-2">
                    <Label htmlFor="payroll-settings-custom-amount-pkr">Custom Amount (PKR)</Label>
                    <Input id="payroll-settings-custom-amount-pkr" type="number" placeholder="Leave blank = default" value={assignCustomAmount} onChange={(e) => setAssignCustomAmount(e.target.value)} />
                    {allowances.find((a) => String(a.id) === assignAllowanceId)?.percentage != null && (
                      <p className="text-xs text-muted-foreground">{CUSTOM_AMOUNT_HINT}</p>
                    )}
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
                  <TableHeader><TableRow><TableHead>Allowance</TableHead><TableHead className="text-right">Default</TableHead><TableHead className="text-right">Custom (PKR)</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {employeeAllowances.map((ea) => (
                      <TableRow key={ea.id}>
                        <TableCell className="font-medium">{ea.allowance?.name ?? `Allowance #${ea.allowance_id}`}</TableCell>
                        <TableCell className="text-right">{defaultAmountFor(ea.allowance_id)}</TableCell>
                        <TableCell className="text-right">{ea.amount != null ? fmtPKR(Number(ea.amount)) : <span className="text-muted-foreground italic text-sm">default</span>}</TableCell>
                        <TableCell><Badge variant={isAssignmentActive(ea) ? "default" : "secondary"}>{isAssignmentActive(ea) ? "Active" : "Ended"}</Badge></TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" aria-label={`Revoke ${ea.allowance?.name ?? "allowance"}`} onClick={() => handleRevokeAllowance(ea.id)} disabled={revokingId === ea.id}>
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
      </div>

      <div>
        <PenaltyAssignmentsCard employees={employees} />
      </div>

      {/* ── Section 5: Employee Packages ─────────────────────────────────── */}
      <div>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-teal-100 rounded-lg"><Package className="h-5 w-5 text-teal-600" /></div>
              <div>
                <CardTitle className="text-xl">Employee Benefit Package</CardTitle>
                <CardDescription>Medical and OPD allowances are paid in cash every month, tax free up to 10% of basic salary together. Do not enter a premium you pay to an insurer.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3 items-end flex-wrap">
              <div className="w-64 space-y-2">
                <Label htmlFor="payroll-settings-select-employee">Select Employee</Label>
                <Select value={pkgEmployeeId} onValueChange={setPkgEmployeeId}>
                  <SelectTrigger id="payroll-settings-select-employee"><SelectValue placeholder="Select employee" /></SelectTrigger>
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
                    <div className="space-y-2"><Label htmlFor="payroll-settings-field">{PACKAGE_FIELD_LABELS.medical_insurance_amount}</Label><Input id="payroll-settings-field" type="number" min={0} placeholder="e.g. 5000" value={pkgForm.medical_insurance_amount || ''} onFocus={(e) => e.target.select()} onChange={(e) => setPkgForm((p) => ({ ...p, medical_insurance_amount: e.target.value === '' ? 0 : Number(e.target.value) }))} /></div>
                    <div className="space-y-2"><Label htmlFor="payroll-settings-field-2">{PACKAGE_FIELD_LABELS.medical_insurance_limit}</Label><Input id="payroll-settings-field-2" type="number" min={0} placeholder="e.g. 100000" value={pkgForm.medical_insurance_limit || ''} onFocus={(e) => e.target.select()} onChange={(e) => setPkgForm((p) => ({ ...p, medical_insurance_limit: e.target.value === '' ? 0 : Number(e.target.value) }))} /></div>
                    <div className="space-y-2"><Label htmlFor="payroll-settings-field-3">{PACKAGE_FIELD_LABELS.opd_amount}</Label><Input id="payroll-settings-field-3" type="number" min={0} placeholder="e.g. 3000" value={pkgForm.opd_amount || ''} onFocus={(e) => e.target.select()} onChange={(e) => setPkgForm((p) => ({ ...p, opd_amount: e.target.value === '' ? 0 : Number(e.target.value) }))} /></div>
                    <div className="space-y-2"><Label htmlFor="payroll-settings-field-4">{PACKAGE_FIELD_LABELS.opd_balance}</Label><Input id="payroll-settings-field-4" type="number" min={0} placeholder="e.g. 3000" value={pkgForm.opd_balance || ''} onFocus={(e) => e.target.select()} onChange={(e) => setPkgForm((p) => ({ ...p, opd_balance: e.target.value === '' ? 0 : Number(e.target.value) }))} /></div>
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
      </div>

      {/* ── Section 6: Bonuses ───────────────────────────────────────────── */}
      <div>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg"><Gift className="h-5 w-5 text-yellow-600" /></div>
              <div>
                <CardTitle className="text-xl">Bonuses</CardTitle>
                <CardDescription>Bonuses, commission, arrears and other one-off pay, added to the payroll of the chosen month</CardDescription>
              </div>
            </div>
            <Button size="sm" onClick={() => setBonusModalOpen(true)}><Plus className="mr-2 h-4 w-4" /> Add Bonus</Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3 items-end flex-wrap">
              <div className="w-56 space-y-2">
                <Label htmlFor="payroll-settings-employee-3">Employee</Label>
                <Select value={bonusEmployeeId} onValueChange={setBonusEmployeeId}>
                  <SelectTrigger id="payroll-settings-employee-3"><SelectValue placeholder="Select employee" /></SelectTrigger>
                  <SelectContent>{employees.map((e) => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="w-28 space-y-2">
                <Label htmlFor="payroll-settings-year">Year</Label>
                <Input id="payroll-settings-year" type="number" value={bonusYear} onChange={(e) => setBonusYear(Number(e.target.value))} />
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
                <TableHeader><TableRow><TableHead>Type</TableHead><TableHead className="text-right">Amount (PKR)</TableHead><TableHead>Year</TableHead><TableHead>Month</TableHead><TableHead>Notes</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {bonuses.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-medium">{BONUS_TYPE_LABELS[b.type] ?? b.type}</TableCell>
                      <TableCell className="text-right">{fmtPKR(Number(b.amount))}</TableCell>
                      <TableCell>{b.year}</TableCell>
                      <TableCell>{b.month}</TableCell>
                      <TableCell className="max-w-[150px] truncate">{b.description ?? '—'}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" aria-label={`Delete ${BONUS_TYPE_LABELS[b.type] ?? b.type}`} onClick={() => handleDeleteBonus(b.id)} disabled={deletingBonusId === b.id}>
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
      </div>

      {/* ── Modals ───────────────────────────────────────────────────────── */}
      <PayComponentModal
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
            <DialogDescription>Adding the same type again for the same month replaces the earlier amount.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateBonus} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="payroll-settings-employee-4">Employee *</Label>
              <Select value={bonusForm.employee_id} onValueChange={(v) => setBonusForm((p) => ({ ...p, employee_id: v }))}>
                <SelectTrigger id="payroll-settings-employee-4"><SelectValue placeholder="Select employee" /></SelectTrigger>
                <SelectContent>{employees.map((e) => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="payroll-settings-bonus-type">Bonus Type</Label>
              <Select value={bonusForm.type} onValueChange={(v) => setBonusForm((p) => ({ ...p, type: v as BonusType }))}>
                <SelectTrigger id="payroll-settings-bonus-type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(BONUS_TYPE_LABELS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="payroll-settings-amount-pkr">Amount (PKR) *</Label><Input id="payroll-settings-amount-pkr" type="number" min={1} placeholder="e.g. 10000" value={bonusForm.amount} onChange={(e) => setBonusForm((p) => ({ ...p, amount: e.target.value }))} required /></div>
              <div className="space-y-2"><Label htmlFor="payroll-settings-year-2">Year *</Label><Input id="payroll-settings-year-2" type="number" min={2020} value={bonusForm.year} onChange={(e) => setBonusForm((p) => ({ ...p, year: e.target.value }))} required /></div>
            </div>
            <div className="space-y-2"><Label htmlFor="payroll-settings-month">Month *</Label><Input id="payroll-settings-month" type="number" min={1} max={12} placeholder="1–12" value={bonusForm.month} onChange={(e) => setBonusForm((p) => ({ ...p, month: e.target.value }))} required /></div>
            <div className="space-y-2"><Label htmlFor="payroll-settings-notes-2">Notes</Label><Textarea id="payroll-settings-notes-2" rows={2} value={bonusForm.description} onChange={(e) => setBonusForm((p) => ({ ...p, description: e.target.value }))} placeholder="Optional remarks..." /></div>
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
