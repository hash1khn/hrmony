"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { motion } from "framer-motion";
import { 
  DollarSign,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Calendar,
  Download,
  Search,
  Filter,
  Eye,
  Edit,
  MoreHorizontal,
  User,
  Building2,
  CreditCard,
  FileText,
  ArrowRight,
  Sparkles,
  Plus,
  RefreshCw,
  Printer,
  Loader2,
  Undo2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { useConfirm } from "@/components/ui/confirm-provider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';
import { useTheme } from '@/hooks/useTheme';
import { format } from 'date-fns';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useSubmitLock } from '@/hooks/useSubmitLock';
import {
  fetchPayrolls,
  createPayroll as createPayrollThunk,
  updatePayroll as updatePayrollThunk,
  deletePayroll as deletePayrollThunk,
  fetchPayrollRuns,
  createPayrollRun as createPayrollRunThunk,
  calculatePayroll as calculatePayrollThunk,
  fetchPayrollRunById,
  retryFailedEmployees,
  submitRunForReview,
  releaseRun,
  cancelRun,
  markRunPaid,
} from '@/store/slices/payrollSlice';
import { fetchEmployees } from '@/store/slices/employeesSlice';
import type { Payroll, PayrollWithDetails, CreatePayrollDto, PayrollStatus, CreateRunDto, PayrollRunResult, CalculatePayrollDto } from '@/types/payroll.types';
import PrintPayslipButton from '@/components/payroll/PrintPayslipButton';
import RunExportMenuItems from '@/components/payroll/RunExportMenuItems';
import RevertRunDialog from '@/components/payroll/RevertRunDialog';
import PayrollDepartmentDistributionCard from '@/components/payroll/PayrollDepartmentDistributionCard';
import { SELF_RELEASE_NOTE, canReleaseRun, isSelfRelease, releaseBlockedLabel } from '@/lib/payroll-approval';
import {
  PayrollRunsFilters,
  PayrollRunsListMessage,
  PayrollRunsPager,
  hasRunsListMessage,
  usePayrollRunsList,
} from '@/components/payroll/PayrollRunsListControls';
import { RUN_STATUS_LABELS, canCancelRun, isRevertibleStatus, isRunIncomplete, mapToPayslipViewModel, payrollGross, payrollPeriod, revertLabel, runConfirmation, runResultToast } from '@/lib/payroll-mapper';
import { IncompleteRunBadge, RunFailuresDialog } from '@/components/payroll/RunFailures';
import { plural, toErrorMessage } from '@/lib/utils';
import PakistanPayslip from '@/components/PakistanPayslip';
import { apiClient } from '@/lib/api';

// Rows of a payroll run follow the run: release processes them and the run's Mark as Paid pays them
const RUN_ROW_STATUS_HINT = 'Part of a payroll run: use Release and Mark as Paid on the Payroll Runs tab';

export default function AdminPayroll() {
  const { user } = useAuth();
  const payslipRef = useRef<HTMLDivElement>(null);
  const { theme, themeClasses, cssVariables } = useTheme();
  const dispatch = useAppDispatch();
  const payrolls = useAppSelector((state) => state.payroll.payrolls) ?? [];
  const isLoading = useAppSelector((state) => state.payroll.isLoading);
  const recordsPagination = useAppSelector((state) => state.payroll.pagination);
  const runsList = usePayrollRunsList();
  const { runs: payrollRuns, loading: runsLoading } = runsList;

  const employees = useAppSelector((state) => state.employees.employees) ?? [];

  const refreshPayroll = useCallback(() => {
    dispatch(fetchPayrolls(undefined));
    dispatch(fetchPayrollRuns(undefined));
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchPayrolls({ page: 1 }));
    dispatch(fetchPayrollRuns(undefined));
    dispatch(fetchEmployees({ page: 1, pageSize: 100 }));
  }, [dispatch]);

  const [pendingRunId, setPendingRunId] = useState<number | null>(null);

  const runAction = (runId: number, action: { unwrap: () => Promise<unknown> }, title: string, fallback: string) => {
    setPendingRunId(runId);
    return action.unwrap()
      .catch((err) => toast({ title, description: toErrorMessage(err, fallback), variant: 'destructive' }))
      .finally(() => {
        refreshPayroll();
        setPendingRunId(null);
      });
  };

  const [failuresRunId, setFailuresRunId] = useState<number | null>(null);

  const handleRetryFailed = async (runId: number) => {
    setPendingRunId(runId);
    try {
      const result = await dispatch(retryFailedEmployees(runId)).unwrap();
      toast(runResultToast(result, 'Payroll run is complete.'));
      if (result.failed.length === 0) setFailuresRunId(null);
    } catch (err) {
      toast({ title: 'Cannot retry employees', description: toErrorMessage(err, 'Failed to retry employees.'), variant: 'destructive' });
    } finally {
      refreshPayroll();
      await dispatch(fetchPayrollRunById(runId));
      setPendingRunId(null);
    }
  };

  // Create Run modal state
  const [showRunModal, setShowRunModal] = useState(false);
  const [runForm, setRunForm] = useState({ year: new Date().getFullYear(), month: new Date().getMonth() + 1, notes: '' });
  const [runSaving, setRunSaving] = useState(false);
  const [revertTargetId, setRevertTargetId] = useState<number | null>(null);

  // State management
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedPeriod, setSelectedPeriod] = useState<string>("all");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
  const [showPayrollModal, setShowPayrollModal] = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState<Payroll | null>(null);
  const [showProcessPayrollModal, setShowProcessPayrollModal] = useState(false);
  const confirm = useConfirm();
  const { toast } = useToast();

  // Process Payroll Form State (aligned with schema)
  const submitLock = useSubmitLock();
  const [processPayrollForm, setProcessPayrollForm] = useState({
    employee_id: "",
    period_year: String(new Date().getFullYear()),
    period_month: String(new Date().getMonth() + 1),
    basic_salary: "",
    gross_salary: "",
    deductions: "",
    net_salary: "",
    tax_amount: "",
    paid_date: "",
    status: "pending" as PayrollStatus,
    notes: "",
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [calcLoading, setCalcLoading] = useState(false);
  const [calcResult, setCalcResult] = useState<any>(null);
  const [calcWarnings, setCalcWarnings] = useState<string[]>([]);

  // Payslip modal state
  const [showPayslipModal, setShowPayslipModal] = useState(false);
  const [payslipLoading, setPayslipLoading] = useState(false);
  const [payslipRecord, setPayslipRecord] = useState<PayrollWithDetails | null>(null);
  const [payslipSourcePayroll, setPayslipSourcePayroll] = useState<Payroll | null>(null);

  // Security: Only allow Admin access
  if (user?.role !== UserRole.ADMIN) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600">You don&apos;t have permission to access this page.</p>
        </Card>
      </div>
    );
  }

  // Calculate statistics from real data
  const totalPayroll = payrolls.reduce((sum, p) => sum + (p.net_salary ?? 0), 0);
  const pendingPayroll = payrolls.filter(p => p.status === 'pending').reduce((sum, p) => sum + (p.net_salary ?? 0), 0);
  const processedPayroll = payrolls.filter(p => p.status === 'processed').reduce((sum, p) => sum + (p.net_salary ?? 0), 0);
  const paidPayroll = payrolls.filter(p => p.status === 'paid').reduce((sum, p) => sum + (p.net_salary ?? 0), 0);
  
  const stats = {
    totalPayroll,
    pendingPayroll,
    processedPayroll,
    paidPayroll,
    totalEmployees: payrolls.length,
    pendingCount: payrolls.filter(p => p.status === 'pending').length,
    processedCount: payrolls.filter(p => p.status === 'processed').length,
    paidCount: payrolls.filter(p => p.status === 'paid').length,
    avgSalary: payrolls.length > 0 ? Math.round(totalPayroll / payrolls.length) : 0,
    pendingPercentage: totalPayroll > 0 ? (pendingPayroll / totalPayroll) * 100 : 0,
    processedPercentage: totalPayroll > 0 ? (processedPayroll / totalPayroll) * 100 : 0,
    paidPercentage: totalPayroll > 0 ? (paidPayroll / totalPayroll) * 100 : 0,
  };

  // Get unique departments from real data
  const departments = Array.from(new Set(payrolls.map(p => p.department).filter(Boolean) as string[]));

  // Auto-calculate payroll via backend when employee + period are set
  const doAutoCalculate = async (empId: string, yr: string, mo: string) => {
    if (!empId || !yr || !mo) return;
    const yearNum = parseInt(yr);
    const monthNum = parseInt(mo);
    if (!yearNum || yearNum < 2020 || !monthNum || monthNum < 1 || monthNum > 12) return;
    try {
      setCalcLoading(true);
      setCalcResult(null);
      setCalcWarnings([]);
      const dto: CalculatePayrollDto = { employee_id: parseInt(empId), year: yearNum, month: monthNum };
      const result = await dispatch(calculatePayrollThunk(dto));
      if (calculatePayrollThunk.fulfilled.match(result) && result.payload) {
        const calc = result.payload as any;
        setCalcResult(calc);
        setCalcWarnings(calc.warnings ?? []);
        setProcessPayrollForm(prev => ({
          ...prev,
          basic_salary: String(calc.basic_salary ?? ''),
          gross_salary: String(calc.total_earnings ?? calc.gross_salary ?? ''),
          deductions: String(calc.total_deductions ?? 0),
          net_salary: String(calc.net_salary ?? ''),
          tax_amount: String(calc.tax_amount ?? 0),
        }));
      }
    } catch {
      // silently fail — user can fill manually
    } finally {
      setCalcLoading(false);
    }
  };

  // Handle form input changes
  const handleProcessPayrollChange = (field: string, value: string) => {
    setProcessPayrollForm(prev => ({ ...prev, [field]: value }));
    setFormErrors(prev => ({ ...prev, [field]: "" }));

    // Trigger backend auto-calculate when employee or period changes
    if (field === "employee_id" || field === "period_year" || field === "period_month") {
      const empId = field === "employee_id" ? value : processPayrollForm.employee_id;
      const yr = field === "period_year" ? value : processPayrollForm.period_year;
      const mo = field === "period_month" ? value : processPayrollForm.period_month;
      doAutoCalculate(empId, yr, mo);
    }

    // Recalculate net salary when gross or deductions are manually edited
    if (field === "gross_salary" || field === "deductions") {
      const gross = parseFloat(field === "gross_salary" ? value : processPayrollForm.gross_salary) || 0;
      const deductions = parseFloat(field === "deductions" ? value : processPayrollForm.deductions) || 0;
      const net = Math.max(0, gross - deductions);
      setProcessPayrollForm(prev => ({ ...prev, [field]: value, net_salary: net.toString() }));
    }
  };

  // Validate form according to schema
  const validateProcessPayrollForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!processPayrollForm.employee_id) {
      errors.employee_id = "Employee is required";
    }

    const periodYear = Number(processPayrollForm.period_year);
    const periodMonth = Number(processPayrollForm.period_month);
    if (!periodYear || periodYear < 2020 || !periodMonth || periodMonth < 1 || periodMonth > 12) {
      errors.period_year = "Valid year and month are required";
    }

    const grossSalary = parseFloat(processPayrollForm.gross_salary);
    if (!processPayrollForm.gross_salary || isNaN(grossSalary)) {
      errors.gross_salary = "Gross salary is required";
    } else if (grossSalary < 0) {
      errors.gross_salary = "Gross salary must be greater than or equal to 0";
    }

    const deductions = processPayrollForm.deductions !== '' ? parseFloat(processPayrollForm.deductions) : 0;
    if (isNaN(deductions) || deductions < 0) {
      errors.deductions = "Deductions must be a number ≥ 0";
    }

    const netSalary = parseFloat(processPayrollForm.net_salary);
    if (isNaN(netSalary) || netSalary < 0) {
      errors.net_salary = "Net salary must be calculated and greater than or equal to 0";
    }

    if (processPayrollForm.paid_date) {
      const paidDate = new Date(processPayrollForm.paid_date);
      if (isNaN(paidDate.getTime())) {
        errors.paid_date = "Invalid paid date format";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle process payroll submission
  const handleProcessPayrollSubmit = async () => {
    if (!validateProcessPayrollForm()) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors in the form",
        variant: "destructive",
      });
      return;
    }

    try {
      const py = Number(processPayrollForm.period_year);
      const pm = Number(processPayrollForm.period_month);
      const period_start = `${py}-${String(pm).padStart(2,'0')}-01`;
      const period_end = `${py}-${String(pm).padStart(2,'0')}-${String(new Date(py, pm, 0).getDate()).padStart(2,'0')}`;
      const dto: CreatePayrollDto = {
        employee_id: parseInt(processPayrollForm.employee_id),
        period_start,
        period_end,
        ...(processPayrollForm.basic_salary ? { basic_salary: parseFloat(processPayrollForm.basic_salary) } : {}),
        gross_salary: parseFloat(processPayrollForm.gross_salary),
        deductions: processPayrollForm.deductions !== '' ? parseFloat(processPayrollForm.deductions) : 0,
        net_salary: parseFloat(processPayrollForm.net_salary),
        ...(processPayrollForm.tax_amount ? { tax_amount: parseFloat(processPayrollForm.tax_amount) } : {}),
        ...(processPayrollForm.paid_date ? { paid_date: processPayrollForm.paid_date } : {}),
        ...(processPayrollForm.notes ? { notes: processPayrollForm.notes } : {}),
        status: processPayrollForm.status,
      };
      await dispatch(createPayrollThunk(dto)).unwrap();
      toast({
        title: "Payroll Processed",
        description: `Payroll created successfully.`,
      });
      setProcessPayrollForm({
        employee_id: "",
        period_year: String(new Date().getFullYear()),
        period_month: String(new Date().getMonth() + 1),
        basic_salary: "",
        gross_salary: "",
        deductions: "",
        net_salary: "",
        tax_amount: "",
        paid_date: "",
        status: "pending",
        notes: "",
      });
      setCalcResult(null);
      setCalcWarnings([]);
      setFormErrors({});
      setShowProcessPayrollModal(false);
    } catch (err: unknown) {
      toast({
        title: "Error",
        description: toErrorMessage(err, "Failed to process payroll. Please try again."),
        variant: "destructive",
      });
    }
  };

  // Reset form when modal closes
  const handleCloseProcessPayrollModal = () => {
    setProcessPayrollForm({
      employee_id: "",
      period_year: String(new Date().getFullYear()),
      period_month: String(new Date().getMonth() + 1),
      basic_salary: "",
      gross_salary: "",
      deductions: "",
      net_salary: "",
      tax_amount: "",
      paid_date: "",
      status: "pending",
      notes: "",
    });
    setCalcResult(null);
    setCalcWarnings([]);
    setFormErrors({});
    setShowProcessPayrollModal(false);
  };

  // Filter payroll data from real API
  const filteredPayroll = payrolls.filter(payroll => {
    const name = payroll.employeeName ?? '';
    const dept = payroll.department ?? '';
    const matchesSearch = 
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payroll.employee_id.toString().includes(searchTerm.toLowerCase()) ||
      dept.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = selectedStatus === "all" || payroll.status === selectedStatus;
    const matchesDepartment = selectedDepartment === "all" || dept === selectedDepartment;
    
    return matchesSearch && matchesStatus && matchesDepartment;
  });

  const getStatusBadge = (status: PayrollStatus) => {
    switch (status) {
      case 'paid':
        return (
          <Badge variant="outline" className="border-transparent bg-transparent font-bold text-green-800 shadow-none hover:bg-transparent dark:text-green-400">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Paid
          </Badge>
        );
      case 'processed':
        return (
          <Badge variant="outline" className="border-transparent bg-transparent font-bold text-blue-800 shadow-none hover:bg-transparent dark:text-blue-400">
            <Clock className="w-3 h-3 mr-1" />
            Processed
          </Badge>
        );
      case 'pending':
        return (
          <Badge variant="outline" className="border-transparent bg-transparent font-bold text-yellow-800 shadow-none hover:bg-transparent dark:text-yellow-400">
            <AlertCircle className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatCurrency = (amount: number) => {
    return `PKR ${new Intl.NumberFormat('en-PK', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount ?? 0)}`;
  };

  const handleCreateRun = async () => {
    try {
      setRunSaving(true);
      const dto: CreateRunDto = { year: runForm.year, month: runForm.month, notes: runForm.notes || undefined };
      const result = await dispatch(createPayrollRunThunk(dto));
      if (createPayrollRunThunk.rejected.match(result)) {
        const msg = result.payload as string;
        const isConflict = msg?.toLowerCase().includes('already exists') || msg?.toLowerCase().includes('conflict');
        const monthName = ['January','February','March','April','May','June','July','August','September','October','November','December'][runForm.month - 1];
        throw new Error(
          isConflict
            ? `A payroll run for ${monthName} ${runForm.year} already exists. Cancel it first if you want to regenerate.`
            : msg,
        );
      }
      const created = result.payload as PayrollRunResult;
      toast(runResultToast(created, 'Payroll run created.'));
      if (created.failed.length > 0) setFailuresRunId(created.run.id);
      dispatch(fetchPayrollRuns(undefined));
      setShowRunModal(false);
      setRunForm({ year: new Date().getFullYear(), month: new Date().getMonth() + 1, notes: '' });
    } catch (err: unknown) {
      toast({ title: 'Cannot Create Run', description: err instanceof Error ? err.message : 'Failed to create run.', variant: 'destructive' });
    } finally {
      setRunSaving(false);
    }
  };

  const payrollOwner = (payroll: Payroll) => payroll.employeeName ?? `employee #${payroll.employee_id}`;

  /** Reports the real outcome of a payroll record change. Resolves to true on success. */
  const applyPayrollChange = async (change: { unwrap: () => Promise<unknown> }, success: string, failure: string) => {
    try {
      await change.unwrap();
      toast({ title: success });
      return true;
    } catch (err: unknown) {
      toast({ title: 'Error', description: toErrorMessage(err, failure), variant: 'destructive' });
      return false;
    }
  };

  const handleMarkProcessed = async (payroll: Payroll) => {
    if (!(await confirm({
      title: `Mark payroll for ${payrollOwner(payroll)} as processed?`,
      description: `Net salary: ${formatCurrency(payroll.net_salary)}.`,
      confirmLabel: 'Mark as processed',
      destructive: false,
    }))) return;
    await applyPayrollChange(
      dispatch(updatePayrollThunk({ id: payroll.id, data: { status: 'processed' } })),
      'Payroll marked as processed.', 'Failed to update payroll.',
    );
  };

  const handleMarkPaid = async (payroll: Payroll) => {
    if (!(await confirm({
      title: `Mark payroll for ${payrollOwner(payroll)} as paid?`,
      description: `Net salary: ${formatCurrency(payroll.net_salary)}. Only do this once the salary has been sent.`,
      confirmLabel: 'Mark as paid',
      destructive: false,
    }))) return false;
    return applyPayrollChange(
      dispatch(updatePayrollThunk({ id: payroll.id, data: { status: 'paid', paid_date: new Date().toISOString().split('T')[0] } })),
      'Payroll marked as paid.', 'Failed to update payroll.',
    );
  };

  const handleDeletePayroll = async (payroll: Payroll) => {
    if (!(await confirm({
      title: `Delete payroll for ${payrollOwner(payroll)}?`,
      description: 'This cannot be undone.',
      confirmLabel: 'Delete payroll',
    }))) return;
    await applyPayrollChange(dispatch(deletePayrollThunk(payroll.id)), 'Payroll deleted.', 'Failed to delete payroll.');
  };

  const handleViewPayroll = (payroll: Payroll) => {
    setSelectedPayroll(payroll);
    setShowPayrollModal(true);
  };

  // Open payslip preview modal — fetches full details then renders PakistanPayslip
  const handleGeneratePayslip = async (payroll: Payroll) => {
    setPayslipSourcePayroll(payroll);
    setPayslipRecord(null);
    setShowPayslipModal(true);
    setPayslipLoading(true);
    try {
      const res = await apiClient.getPayrollById(payroll.id);
      if (res?.data) setPayslipRecord(res.data as PayrollWithDetails);
    } catch {
      // leave payslipRecord null — modal shows error state
    } finally {
      setPayslipLoading(false);
    }
  };

  // Handle Print - Navigate to print page
  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Payroll Report - Print</title>
          <style>
            @media print {
              @page { margin: 1cm; }
              body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", sans-serif; font-variant-numeric: tabular-nums; }
            }
            body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", sans-serif; font-variant-numeric: tabular-nums; padding: 20px; }
            h1 { color: #333; border-bottom: 2px solid #333; padding-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; font-weight: bold; }
            .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin: 20px 0; }
            .stat-card { border: 1px solid #ddd; padding: 15px; border-radius: 5px; }
            .stat-value { font-size: 24px; font-weight: bold; margin: 10px 0; }
            .header { margin-bottom: 30px; }
            .date { color: #666; margin-top: 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Payroll Report</h1>
            <div class="date">Generated: ${new Date().toLocaleString()}</div>
          </div>
          
          <div class="stats">
            <div class="stat-card">
              <div>Total Payroll</div>
              <div class="stat-value">${formatCurrency(stats.totalPayroll)}</div>
              <div>${plural(stats.totalEmployees, 'employee')}</div>
            </div>
            <div class="stat-card">
              <div>Pending</div>
              <div class="stat-value">${formatCurrency(stats.pendingPayroll)}</div>
              <div>${stats.pendingCount} payments</div>
            </div>
            <div class="stat-card">
              <div>Processed</div>
              <div class="stat-value">${formatCurrency(stats.processedPayroll)}</div>
              <div>${stats.processedCount} ready</div>
            </div>
            <div class="stat-card">
              <div>Paid</div>
              <div class="stat-value">${formatCurrency(stats.paidPayroll)}</div>
              <div>${stats.paidCount} completed</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Period</th>
                <th>Gross Salary</th>
                <th>Deductions</th>
                <th>Net Salary</th>
                <th>Status</th>
                <th>Paid Date</th>
              </tr>
            </thead>
            <tbody>
              ${filteredPayroll.map(p => `
                <tr>
                  <td>${p.employeeName ?? ''}</td>
                  <td>${p.department ?? ''}</td>
                  <td>${format(new Date(p.period_start), 'MMM dd')} - ${format(new Date(p.period_end), 'MMM dd, yyyy')}</td>
                  <td>${formatCurrency(payrollGross(p))}</td>
                  <td>${formatCurrency(p.deductions)}</td>
                  <td><strong>${formatCurrency(p.net_salary)}</strong></td>
                  <td>${p.status.charAt(0).toUpperCase() + p.status.slice(1)}</td>
                  <td>${p.paid_date ? format(new Date(p.paid_date), 'MMM dd, yyyy') : '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  // Handle PDF Export
  const handleExportPDF = () => {
    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Payroll Report</title>
          <style>
            @page { margin: 1cm; size: A4 landscape; }
            body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", sans-serif; font-variant-numeric: tabular-nums; padding: 20px; }
            h1 { color: #333; border-bottom: 2px solid #333; padding-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 10px; }
            th, td { border: 1px solid #ddd; padding: 6px; text-align: left; }
            th { background-color: #f2f2f2; font-weight: bold; }
            .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 20px 0; }
            .stat-card { border: 1px solid #ddd; padding: 12px; border-radius: 5px; }
            .stat-value { font-size: 20px; font-weight: bold; margin: 8px 0; }
            .header { margin-bottom: 20px; }
            .date { color: #666; margin-top: 8px; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Payroll Report - PDF Export</h1>
            <div class="date">Generated: ${new Date().toLocaleString()}</div>
          </div>
          
          <div class="stats">
            <div class="stat-card">
              <div>Total Payroll</div>
              <div class="stat-value">${formatCurrency(stats.totalPayroll)}</div>
              <div>${plural(stats.totalEmployees, 'employee')}</div>
            </div>
            <div class="stat-card">
              <div>Pending</div>
              <div class="stat-value">${formatCurrency(stats.pendingPayroll)}</div>
              <div>${stats.pendingCount} payments</div>
            </div>
            <div class="stat-card">
              <div>Processed</div>
              <div class="stat-value">${formatCurrency(stats.processedPayroll)}</div>
              <div>${stats.processedCount} ready</div>
            </div>
            <div class="stat-card">
              <div>Paid</div>
              <div class="stat-value">${formatCurrency(stats.paidPayroll)}</div>
              <div>${stats.paidCount} completed</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Period</th>
                <th>Gross Salary</th>
                <th>Deductions</th>
                <th>Net Salary</th>
                <th>Status</th>
                <th>Paid Date</th>
              </tr>
            </thead>
            <tbody>
              ${filteredPayroll.map(p => `
                <tr>
                  <td>${p.employeeName ?? ''}</td>
                  <td>${p.department ?? ''}</td>
                  <td>${format(new Date(p.period_start), 'MMM dd')} - ${format(new Date(p.period_end), 'MMM dd, yyyy')}</td>
                  <td>${formatCurrency(payrollGross(p))}</td>
                  <td>${formatCurrency(p.deductions)}</td>
                  <td><strong>${formatCurrency(p.net_salary)}</strong></td>
                  <td>${p.status.charAt(0).toUpperCase() + p.status.slice(1)}</td>
                  <td>${p.paid_date ? format(new Date(p.paid_date), 'MMM dd, yyyy') : '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
      printWindow.print();
      toast({
        title: "PDF Export",
        description: "Use your browser's 'Save as PDF' option in the print dialog",
      });
    }, 250);
  };

  return (
    <div className="space-y-8" style={cssVariables}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-3 mb-2">
           
            <div>
              <h1 className={`text-3xl font-bold ${themeClasses.primaryText}`}>
                Payroll Management
              </h1>
              <p className="text-foreground/70 mt-1">
                Comprehensive payroll oversight and administration
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex items-center gap-2"
        >
          <Button variant="outline" size="sm" onClick={handleExportPDF}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
          <Button 
            className={theme.primary} 
            size="sm"
            onClick={() => setShowProcessPayrollModal(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Process Payroll
          </Button>
        </motion.div>
      </div>

      {/* ── Tab Navigation ─────────────────────────────────────────────── */}
      <Tabs defaultValue="records" className="space-y-6">
        <TabsList>
          <TabsTrigger value="records">Payroll Records</TabsTrigger>
          <TabsTrigger value="runs">Payroll Runs</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* ── Tab: Payroll Records ──────────────────────────────────────── */}
        <TabsContent value="records" className="space-y-8">

      {recordsPagination && recordsPagination.pages > 1 && (
        <p className="text-sm text-muted-foreground">
          The totals below cover the {payrolls.length} records on page {recordsPagination.page} of {recordsPagination.pages}, not all {recordsPagination.total}.
        </p>
      )}
      {/* KPI Cards - Dashboard Style (Big Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        {/* Total Payroll Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="group relative frosted-glass rounded-2xl sm:rounded-3xl p-6 sm:p-8 overflow-hidden transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl min-h-[160px]"
        >
          <div className="relative z-10 h-full flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4 flex-1">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 sm:w-16 sm:h-16 ${theme.primary} rounded-2xl flex items-center justify-center border border-white/40 shadow-inner flex-shrink-0`}>
                  <DollarSign className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm sm:text-base font-medium text-foreground/80 tracking-wide mb-2">Total Payroll</p>
                  <h3 className={`text-lg sm:text-xl lg:text-2xl font-bold ${themeClasses.primaryText} tracking-tight leading-tight truncate`}>
                    {formatCurrency(stats.totalPayroll)}
                  </h3>
                </div>
              </div>
              <span className={`text-sm px-3 sm:px-4 py-2 rounded-full font-semibold border backdrop-blur-sm ${theme.primary}/20 ${themeClasses.primaryText} border-current/30 group-hover:scale-110 self-start sm:self-auto whitespace-nowrap`}>
                {plural(stats.totalEmployees, 'employee')}
              </span>
            </div>
            <div className="w-full bg-black/10 rounded-full h-2.5 overflow-hidden backdrop-blur-sm mt-auto">
              <div 
                className={`h-2.5 rounded-full transition-all duration-1000 ${theme.primary}/80`}
                style={{ width: '100%' }}
              />
            </div>
          </div>
        </motion.div>

        {/* Pending Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="group relative frosted-glass rounded-2xl sm:rounded-3xl p-6 sm:p-8 overflow-hidden transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl min-h-[160px]"
        >
          <div className="relative z-10 h-full flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4 flex-1">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 sm:w-16 sm:h-16 ${theme.primary} rounded-2xl flex items-center justify-center border border-white/40 shadow-inner flex-shrink-0`}>
                  <AlertCircle className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm sm:text-base font-medium text-foreground/80 tracking-wide mb-2">Pending</p>
                  <h3 className={`text-lg sm:text-xl lg:text-2xl font-bold ${themeClasses.primaryText} tracking-tight leading-tight truncate`}>
                    {formatCurrency(stats.pendingPayroll)}
                  </h3>
                </div>
              </div>
              <span className={`text-sm px-3 sm:px-4 py-2 rounded-full font-semibold border backdrop-blur-sm ${theme.primary}/20 ${themeClasses.primaryText} border-current/30 group-hover:scale-110 self-start sm:self-auto whitespace-nowrap`}>
                {stats.pendingCount}
              </span>
            </div>
            <div className="w-full bg-black/10 rounded-full h-2.5 overflow-hidden backdrop-blur-sm mt-auto">
              <div 
                className={`h-2.5 rounded-full transition-all duration-1000 ${theme.primary}/60`}
                style={{ width: `${stats.pendingPercentage}%` }}
              />
            </div>
          </div>
        </motion.div>

        {/* Processed Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="group relative frosted-glass rounded-2xl sm:rounded-3xl p-6 sm:p-8 overflow-hidden transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl min-h-[160px]"
        >
          <div className="relative z-10 h-full flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4 flex-1">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 sm:w-16 sm:h-16 ${theme.primary} rounded-2xl flex items-center justify-center border border-white/40 shadow-inner flex-shrink-0`}>
                  <Clock className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm sm:text-base font-medium text-foreground/80 tracking-wide mb-2">Processed</p>
                  <h3 className={`text-lg sm:text-xl lg:text-2xl font-bold ${themeClasses.primaryText} tracking-tight leading-tight truncate`}>
                    {formatCurrency(stats.processedPayroll)}
                  </h3>
                </div>
              </div>
              <span className={`text-sm px-3 sm:px-4 py-2 rounded-full font-semibold border backdrop-blur-sm ${theme.primary}/20 ${themeClasses.primaryText} border-current/30 group-hover:scale-110 self-start sm:self-auto whitespace-nowrap`}>
                {stats.processedCount}
              </span>
            </div>
            <div className="w-full bg-black/10 rounded-full h-2.5 overflow-hidden backdrop-blur-sm mt-auto">
              <div 
                className={`h-2.5 rounded-full transition-all duration-1000 ${theme.primary}/70`}
                style={{ width: `${stats.processedPercentage}%` }}
              />
            </div>
          </div>
        </motion.div>

        {/* Paid Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="group relative frosted-glass rounded-2xl sm:rounded-3xl p-6 sm:p-8 overflow-hidden transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl min-h-[160px]"
        >
          <div className="relative z-10 h-full flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4 flex-1">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 sm:w-16 sm:h-16 ${theme.primary} rounded-2xl flex items-center justify-center border border-white/40 shadow-inner flex-shrink-0`}>
                  <CheckCircle2 className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm sm:text-base font-medium text-foreground/80 tracking-wide mb-2">Paid</p>
                  <h3 className={`text-lg sm:text-xl lg:text-2xl font-bold ${themeClasses.primaryText} tracking-tight leading-tight truncate`}>
                    {formatCurrency(stats.paidPayroll)}
                  </h3>
                </div>
              </div>
              <span className={`text-sm px-3 sm:px-4 py-2 rounded-full font-semibold border backdrop-blur-sm ${theme.primary}/20 ${themeClasses.primaryText} border-current/30 group-hover:scale-110 self-start sm:self-auto whitespace-nowrap`}>
                {stats.paidCount}
              </span>
            </div>
            <div className="w-full bg-black/10 rounded-full h-2.5 overflow-hidden backdrop-blur-sm mt-auto">
              <div 
                className={`h-2.5 rounded-full transition-all duration-1000 ${theme.primary}/80`}
                style={{ width: `${stats.paidPercentage}%` }}
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Additional Admin Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <Card className="frosted-glass hover:shadow-xl transition-all duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Average Salary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatCurrency(stats.avgSalary)}</div>
            <p className="text-sm text-muted-foreground mt-2">
              Per employee per month
            </p>
          </CardContent>
        </Card>

        <PayrollDepartmentDistributionCard className="lg:col-span-2" />
      </div>

      {/* Filters and Search */}
      <Card className="frosted-glass">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search by employee name, ID, or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
              <SelectTrigger className="w-full md:w-[180px]">
                <Building2 className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map(dept => (
                  <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-full md:w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="processed">Processed</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-full md:w-[180px]">
                <Calendar className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Periods</SelectItem>
                <SelectItem value="current">Current Month</SelectItem>
                <SelectItem value="last">Last Month</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Payroll Table */}
      <Card className="frosted-glass overflow-hidden">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Payroll Records</CardTitle>
              <CardDescription>
                {recordsPagination && recordsPagination.pages > 1
                  ? `${plural(filteredPayroll.length, 'payroll record')} on this page, ${recordsPagination.total} in total. Search and filters apply to this page.`
                  : `${plural(filteredPayroll.length, 'payroll record')} found`}
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={refreshPayroll}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Table containerLabel="Payroll records table">
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead className="text-right">Gross Salary</TableHead>
                  <TableHead className="text-right">Deductions</TableHead>
                  <TableHead className="text-right">Net Salary</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Paid Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayroll.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      No payroll records found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPayroll.map((payroll, index) => (
                    <motion.tr
                      key={payroll.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-muted/50 transition-colors"
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10">
                            <AvatarImage src={payroll.avatar} alt={payroll.employeeName ?? ''} />
                            <AvatarFallback>{(payroll.employeeName ?? 'U').charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{payroll.employeeName ?? '-'}</div>
                            <div className="text-sm text-muted-foreground">ID: {payroll.employee_id}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{payroll.department ?? '-'}</div>
                          <div className="text-sm text-muted-foreground">{payroll.position ?? '-'}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{format(new Date(payroll.period_start), 'MMM dd')}</div>
                          <div className="text-muted-foreground">to {format(new Date(payroll.period_end), 'MMM dd, yyyy')}</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(payrollGross(payroll))}
                      </TableCell>
                      <TableCell className="text-right text-red-600 dark:text-red-400">
                        -{formatCurrency(payroll.deductions)}
                      </TableCell>
                      <TableCell className="text-right font-bold text-lg">
                        {formatCurrency(payroll.net_salary)}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(payroll.status)}
                      </TableCell>
                      <TableCell>
                        {payroll.paid_date ? (
                          <div className="text-sm">
                            {format(new Date(payroll.paid_date), 'MMM dd, yyyy')}
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewPayroll(payroll)}>
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {payroll.payroll_run_id != null && payroll.status !== 'paid' && (
                              <DropdownMenuItem disabled>
                                <Clock className="w-4 h-4 mr-2" />
                                {RUN_ROW_STATUS_HINT}
                              </DropdownMenuItem>
                            )}
                            {payroll.payroll_run_id == null && payroll.status === 'pending' && (
                              <DropdownMenuItem onClick={() => handleMarkProcessed(payroll)}>
                                <Clock className="w-4 h-4 mr-2" />
                                Mark as Processed
                              </DropdownMenuItem>
                            )}
                            {payroll.payroll_run_id == null && payroll.status === 'processed' && (
                              <DropdownMenuItem onClick={() => handleMarkPaid(payroll)}>
                                <CheckCircle2 className="w-4 h-4 mr-2" />
                                Mark as Paid
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleGeneratePayslip(payroll)}>
                              <FileText className="w-4 h-4 mr-2" />
                              Generate Payslip
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => { handleGeneratePayslip(payroll); }}>
                              <Download className="w-4 h-4 mr-2" />
                              Download PDF
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-red-600 dark:text-red-400"
                              onClick={() => handleDeletePayroll(payroll)}
                            >
                              <XCircle className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </motion.tr>
                  ))
                )}
              </TableBody>
            </Table>
          )}
          {recordsPagination && (recordsPagination.pages > 1 || recordsPagination.page > 1) && (
            <div className="flex items-center justify-end gap-3 border-t p-4">
              <Button
                variant="outline"
                size="sm"
                disabled={isLoading || recordsPagination.page <= 1}
                onClick={() => dispatch(fetchPayrolls({ page: recordsPagination.page - 1 }))}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {recordsPagination.page} of {recordsPagination.pages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={isLoading || recordsPagination.page >= recordsPagination.pages}
                onClick={() => dispatch(fetchPayrolls({ page: recordsPagination.page + 1 }))}
              >
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

        </TabsContent>{/* end records tab */}

        {/* ── Tab: Payroll Runs ─────────────────────────────────────────── */}
        <TabsContent value="runs" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Payroll Runs</h2>
              <p className="text-sm text-muted-foreground mt-0.5">Monthly payroll batches — generate, review, and release.</p>
            </div>
            <Button size="sm" onClick={() => setShowRunModal(true)}>
              <Plus className="w-4 h-4 mr-2" /> Create Payroll Run
            </Button>
          </div>
          <PayrollRunsFilters list={runsList} />
          {runsLoading && payrollRuns.length === 0 ? (
            <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
          ) : hasRunsListMessage(runsList) ? (
            <PayrollRunsListMessage list={runsList} />
          ) : payrollRuns.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <DollarSign className="h-12 w-12 mb-4 opacity-30" />
                <p className="font-medium text-lg">No payroll runs yet</p>
                <p className="text-sm mt-1">Click "Create Payroll Run" above to generate a monthly payroll batch.</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Period</TableHead>
                      <TableHead className="text-right">Employees</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payrollRuns.map((run) => {
                      const count = run._count?.payrolls ?? run.payrolls?.length ?? 0;
                      const month = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][run.month - 1];
                      const statusColors: Record<string, string> = {
                        draft: 'text-gray-700',
                        in_review: 'text-amber-800',
                        released: 'text-green-800',
                        paid: 'text-blue-800',
                        cancelled: 'text-red-700',
                      };
                      return (
                        <TableRow key={run.id}>
                          <TableCell className="font-medium">{month} {run.year}</TableCell>
                          <TableCell className="text-right">{count}</TableCell>
                          <TableCell>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${statusColors[run.status] ?? ''}`}>
                              {RUN_STATUS_LABELS[run.status]}
                            </span>
                            <IncompleteRunBadge run={run} />
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(run.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8" disabled={pendingRunId === run.id}>
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                {isRunIncomplete(run) && (
                                  <DropdownMenuItem onClick={() => setFailuresRunId(run.id)}>
                                    <Eye className="mr-2 h-4 w-4" /> View missing employees
                                  </DropdownMenuItem>
                                )}
                                {run.status === 'draft' && (
                                  <DropdownMenuItem disabled={isRunIncomplete(run)} onClick={() => runAction(run.id, dispatch(submitRunForReview(run.id)), 'Cannot submit run', 'Failed to submit run.')}>
                                    <CheckCircle2 className="mr-2 h-4 w-4" /> Submit for Review
                                  </DropdownMenuItem>
                                )}
                                {run.status === 'in_review' && (
                                  <DropdownMenuItem
                                    disabled={!canReleaseRun(run, user) || isRunIncomplete(run)}
                                    onClick={async () => { if (await confirm(runConfirmation('release', `${month} ${run.year}`, isSelfRelease(run, user) ? SELF_RELEASE_NOTE : undefined))) runAction(run.id, dispatch(releaseRun(run.id)), 'Cannot release run', 'Failed to release run.'); }}
                                  >
                                    <CheckCircle2 className="mr-2 h-4 w-4 text-green-600" />
                                    {!canReleaseRun(run, user) ? releaseBlockedLabel : isSelfRelease(run, user) ? 'Release (self-approved)' : 'Release'}
                                  </DropdownMenuItem>
                                )}
                                {run.status === 'released' && (
                                  <DropdownMenuItem onClick={async () => { if (await confirm(runConfirmation('paid', `${month} ${run.year}`))) runAction(run.id, dispatch(markRunPaid(run.id)), 'Cannot mark as paid', 'Failed to mark run paid.'); }}>
                                    <CreditCard className="mr-2 h-4 w-4 text-blue-600" /> Mark as Paid
                                  </DropdownMenuItem>
                                )}
                                {isRevertibleStatus(run.status) && (
                                  <DropdownMenuItem onClick={() => setRevertTargetId(run.id)}>
                                    <Undo2 className="mr-2 h-4 w-4" /> {revertLabel(run.status)}
                                  </DropdownMenuItem>
                                )}
                                <RunExportMenuItems run={run} />
                                {canCancelRun(run) && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem className="text-destructive" onClick={async () => { if (await confirm(runConfirmation('cancel', `${month} ${run.year}`))) runAction(run.id, dispatch(cancelRun(run.id)), 'Cannot cancel run', 'Failed to cancel run.'); }}>
                                      <XCircle className="mr-2 h-4 w-4" /> Cancel
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
          <PayrollRunsPager list={runsList} />
        </TabsContent>

        {/* ── Tab: Settings ────────────────────────────────────────────── */}
        <TabsContent value="settings">
          <Card className="max-w-lg">
            <CardHeader>
              <CardTitle>Payroll Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">Configure tax slabs, allowances, and payroll calculation rules.</p>
              <Button asChild>
                <Link href="/admin/payroll/settings">Open Settings</Link>
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>{/* end tab root */}

      {/* Payroll Detail Modal */}
      <Dialog open={showPayrollModal} onOpenChange={setShowPayrollModal}>
        <DialogContent className="max-w-2xl">
          {selectedPayroll && (
            <>
              <DialogHeader>
                <DialogTitle>Payroll Details</DialogTitle>
                <DialogDescription>
                  Complete payroll information for {selectedPayroll.employeeName ?? `Employee #${selectedPayroll.employee_id}`}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 mt-4">
                <div className="flex items-center gap-4 pb-4 border-b">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={selectedPayroll.avatar} alt={selectedPayroll.employeeName ?? ''} />
                    <AvatarFallback>{(selectedPayroll.employeeName ?? 'U').charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-bold">{selectedPayroll.employeeName ?? '-'}</h3>
                    <p className="text-muted-foreground">{selectedPayroll.position ?? '-'}</p>
                    <p className="text-sm text-muted-foreground">{selectedPayroll.department ?? '-'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Period</label>
                    <p className="text-base font-medium">
                      {format(new Date(selectedPayroll.period_start), 'MMM dd, yyyy')} - {format(new Date(selectedPayroll.period_end), 'MMM dd, yyyy')}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Status</label>
                    <div className="mt-1">{getStatusBadge(selectedPayroll.status)}</div>
                  </div>
                </div>

                {/* Basic Salary + Tax */}
                {(selectedPayroll.basic_salary != null || selectedPayroll.tax_amount != null) && (
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    {selectedPayroll.basic_salary != null && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Basic Salary</label>
                        <p className="text-base font-semibold mt-0.5">{formatCurrency(selectedPayroll.basic_salary)}</p>
                      </div>
                    )}
                    {selectedPayroll.tax_amount != null && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Income Tax</label>
                        <p className="text-base font-semibold text-orange-600 dark:text-orange-400 mt-0.5">{formatCurrency(selectedPayroll.tax_amount)}</p>
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-3 pt-4 border-t">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Gross Salary</span>
                    <span className="font-semibold text-lg">{formatCurrency(payrollGross(selectedPayroll))}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Total Deductions</span>
                    <span className="font-semibold text-red-600 dark:text-red-400">−{formatCurrency(selectedPayroll.deductions)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t">
                    <span className="font-bold text-lg">Net Salary</span>
                    <span className="font-bold text-2xl text-primary">{formatCurrency(selectedPayroll.net_salary)}</span>
                  </div>
                </div>

                {selectedPayroll.paid_date && (
                  <div className="pt-4 border-t">
                    <label className="text-sm font-medium text-muted-foreground">Paid Date</label>
                    <p className="text-base font-medium">
                      {format(new Date(selectedPayroll.paid_date), 'MMMM dd, yyyy')}
                    </p>
                  </div>
                )}

                {selectedPayroll.payroll_run_id != null && selectedPayroll.status !== 'paid' && (
                  <p className="pt-4 border-t text-sm text-muted-foreground">{RUN_ROW_STATUS_HINT}</p>
                )}

                {selectedPayroll.notes && (
                  <div className="pt-4 border-t">
                    <label className="text-sm font-medium text-muted-foreground">Notes</label>
                    <p className="text-sm mt-1 text-foreground/80">{selectedPayroll.notes}</p>
                  </div>
                )}

                <div className="flex gap-2 pt-4">
                  <Button variant="outline" className="flex-1" onClick={() => { setShowPayrollModal(false); handleGeneratePayslip(selectedPayroll); }}>
                    <FileText className="w-4 h-4 mr-2" />
                    Generate Payslip
                  </Button>
                  <Button variant="outline" className="flex-1" onClick={() => { setShowPayrollModal(false); handleGeneratePayslip(selectedPayroll); }}>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  {selectedPayroll.payroll_run_id == null && selectedPayroll.status === 'processed' && (
                    <Button
                      className={`flex-1 ${theme.primary}`}
                      onClick={async () => {
                        if (await handleMarkPaid(selectedPayroll)) setShowPayrollModal(false);
                      }}
                    >
                      <CreditCard className="w-4 h-4 mr-2" />
                      Mark as Paid
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <RevertRunDialog runId={revertTargetId} onClose={() => setRevertTargetId(null)} />

      <RunFailuresDialog runId={failuresRunId} retrying={failuresRunId !== null && pendingRunId === failuresRunId}
        onRetry={handleRetryFailed} onClose={() => setFailuresRunId(null)} />

      {/* Create Payroll Run Modal */}
      <Dialog open={showRunModal} onOpenChange={(v) => !v && setShowRunModal(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Payroll Run</DialogTitle>
            <DialogDescription>Generate a new monthly payroll batch for the organisation.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Year *</Label>
                <Input
                  type="number" min={2020} max={2100}
                  value={runForm.year}
                  onChange={(e) => setRunForm((p) => ({ ...p, year: Number(e.target.value) }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Month *</Label>
                <Select value={String(runForm.month)} onValueChange={(v) => setRunForm((p) => ({ ...p, month: Number(v) }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['January','February','March','April','May','June','July','August','September','October','November','December'].map((m, i) => (
                      <SelectItem key={i + 1} value={String(i + 1)}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Notes (optional)</Label>
              <Textarea
                rows={2}
                placeholder="e.g. March 2026 regular payroll"
                value={runForm.notes}
                onChange={(e) => setRunForm((p) => ({ ...p, notes: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRunModal(false)} disabled={runSaving}>Cancel</Button>
            <Button onClick={handleCreateRun} disabled={runSaving}>
              {runSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Run
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Process Payroll Modal */}
      <Dialog open={showProcessPayrollModal} onOpenChange={handleCloseProcessPayrollModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Process Payroll</DialogTitle>
            <DialogDescription>
              Select an employee and period — salary figures will be auto-calculated from attendance, allowances, tax slabs, and loans.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">

            {/* ── Employee ─────────────────────────────────────── */}
            <div className="space-y-2">
              <Label>Employee <span className="text-red-500">*</span></Label>
              <Select
                value={processPayrollForm.employee_id}
                onValueChange={(v) => handleProcessPayrollChange("employee_id", v)}
              >
                <SelectTrigger className={formErrors.employee_id ? "border-red-500" : ""}>
                  <SelectValue placeholder="Select an employee" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={String(emp.user_id ?? emp.id)}>
                      <div className="flex flex-col">
                        <span className="font-medium">{emp.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {emp.department}{emp.position ? ` • ${emp.position}` : ''}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formErrors.employee_id && <p className="text-sm text-red-500">{formErrors.employee_id}</p>}
            </div>

            {/* ── Period ───────────────────────────────────────── */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Year <span className="text-red-500">*</span></Label>
                <Input
                  type="number" min={2020} max={2100}
                  value={processPayrollForm.period_year}
                  onChange={(e) => handleProcessPayrollChange("period_year", e.target.value)}
                  className={formErrors.period_year ? "border-red-500" : ""}
                />
                {formErrors.period_year && <p className="text-sm text-red-500">{formErrors.period_year}</p>}
              </div>
              <div className="space-y-2">
                <Label>Month <span className="text-red-500">*</span></Label>
                <Select
                  value={processPayrollForm.period_month}
                  onValueChange={(v) => handleProcessPayrollChange("period_month", v)}
                >
                  <SelectTrigger className={formErrors.period_year ? "border-red-500" : ""}>
                    <SelectValue placeholder="Select month" />
                  </SelectTrigger>
                  <SelectContent>
                    {['January','February','March','April','May','June','July','August','September','October','November','December'].map((m, i) => (
                      <SelectItem key={i + 1} value={String(i + 1)}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* ── Auto-calc status ─────────────────────────────── */}
            {calcLoading && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground py-1">
                <Loader2 className="h-4 w-4 animate-spin" />
                Calculating payroll from attendance, allowances &amp; tax slabs…
              </div>
            )}

            {/* ── Warnings ─────────────────────────────────────── */}
            {calcWarnings.length > 0 && !calcLoading && (
              <div className="rounded-md border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20 p-3 space-y-1">
                <p className="text-xs font-semibold text-amber-800 dark:text-amber-200 uppercase tracking-wide">Calculation Notices</p>
                {calcWarnings.map((w, i) => (
                  <p key={i} className="text-xs text-amber-700 dark:text-amber-300">{w}</p>
                ))}
              </div>
            )}

            {/* ── Breakdown table (from auto-calc) ─────────────── */}
            {calcResult && !calcLoading && (
              <div className="rounded-lg border bg-muted/30 p-3 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Payroll Breakdown</p>
                <div className="max-h-44 overflow-y-auto space-y-1 pr-1">
                  {(calcResult.lines ?? []).filter((line: any) => line.type !== 'employer_contribution').map((line: any, i: number) => (
                    <div key={i} className="flex justify-between items-center text-sm">
                      <span className={line.type === 'earning' ? 'text-green-700 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
                        {line.type === 'earning' ? '+' : '−'} {line.name}
                      </span>
                      <span className="font-medium tabular-nums">{formatCurrency(line.amount)}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t space-y-1">
                  <div className="flex justify-between text-sm font-semibold">
                    <span>Total Earnings</span>
                    <span className="text-green-700 dark:text-green-400 tabular-nums">{formatCurrency(calcResult.total_earnings)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold">
                    <span>Total Deductions</span>
                    <span className="text-red-600 dark:text-red-400 tabular-nums">−{formatCurrency(calcResult.total_deductions)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold border-t pt-1">
                    <span>Net Salary</span>
                    <span className="text-primary tabular-nums">{formatCurrency(calcResult.net_salary)}</span>
                  </div>
                </div>
                {(calcResult.lines ?? []).some((line: any) => line.type === 'employer_contribution') && (
                  <div className="pt-2 border-t space-y-1 text-sm text-muted-foreground">
                    <p className="text-xs">Paid by the company on top of the salary</p>
                    {(calcResult.lines ?? []).filter((line: any) => line.type === 'employer_contribution').map((line: any, i: number) => (
                      <div key={i} className="flex justify-between">
                        <span>{line.name}</span>
                        <span className="tabular-nums">{formatCurrency(line.amount)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── Read-only computed fields ─────────────────────── */}
            <div className="grid grid-cols-2 gap-4 pt-2 border-t">
              <div className="space-y-2">
                <Label>Basic Salary</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs font-medium">PKR</span>
                  <Input type="number" readOnly value={processPayrollForm.basic_salary} placeholder="auto-filled" className="pl-12 bg-muted" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Income Tax</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs font-medium">PKR</span>
                  <Input type="number" readOnly value={processPayrollForm.tax_amount} placeholder="auto-filled" className="pl-12 bg-muted" />
                </div>
              </div>
            </div>

            {/* ── Editable salary fields ────────────────────────── */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="gross_salary">Gross Salary (Total Earnings) <span className="text-red-500">*</span></Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs font-medium">PKR</span>
                  <Input
                    id="gross_salary" type="number" step="1" min="0" placeholder="e.g. 50000"
                    value={processPayrollForm.gross_salary}
                    onChange={(e) => handleProcessPayrollChange("gross_salary", e.target.value)}
                    className={`pl-12 ${formErrors.gross_salary ? "border-red-500" : ""}`}
                  />
                </div>
                {formErrors.gross_salary && <p className="text-sm text-red-500">{formErrors.gross_salary}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="deductions">Total Deductions</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs font-medium">PKR</span>
                  <Input
                    id="deductions" type="number" step="1" min="0" placeholder="0"
                    value={processPayrollForm.deductions}
                    onChange={(e) => handleProcessPayrollChange("deductions", e.target.value)}
                    className={`pl-12 ${formErrors.deductions ? "border-red-500" : ""}`}
                  />
                </div>
                {formErrors.deductions && <p className="text-sm text-red-500">{formErrors.deductions}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="net_salary">Net Salary <span className="text-red-500">*</span></Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs font-medium">PKR</span>
                  <Input
                    id="net_salary" type="number" step="1" min="0"
                    value={processPayrollForm.net_salary}
                    readOnly
                    className="pl-12 bg-muted font-semibold"
                  />
                </div>
                {formErrors.net_salary && <p className="text-sm text-red-500">{formErrors.net_salary}</p>}
              </div>
            </div>

            {/* ── Additional Info ───────────────────────────────── */}
            <div className="grid grid-cols-2 gap-4 pt-2 border-t">
              <div className="space-y-2">
                <Label htmlFor="paid_date">Paid Date</Label>
                <Input
                  id="paid_date" type="date"
                  value={processPayrollForm.paid_date}
                  onChange={(e) => handleProcessPayrollChange("paid_date", e.target.value)}
                  max={new Date().toISOString().split("T")[0]}
                  className={formErrors.paid_date ? "border-red-500" : ""}
                />
                {formErrors.paid_date && <p className="text-sm text-red-500">{formErrors.paid_date}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={processPayrollForm.status}
                  onValueChange={(v) => handleProcessPayrollChange("status", v as PayrollStatus)}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processed">Processed</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes" rows={2}
                placeholder="Optional notes for this payroll record…"
                value={processPayrollForm.notes}
                onChange={(e) => handleProcessPayrollChange("notes", e.target.value)}
              />
            </div>

          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseProcessPayrollModal}>
              Cancel
            </Button>
            <Button 
              className={theme.primary} 
              onClick={() => submitLock.run(handleProcessPayrollSubmit)}
              disabled={submitLock.pending}
            >
              {submitLock.pending ? 'Processing...' : 'Process Payroll'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payslip Preview Modal */}
      <Dialog open={showPayslipModal} onOpenChange={(v) => !v && setShowPayslipModal(false)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Payslip</DialogTitle>
            {payslipSourcePayroll && (
              <DialogDescription>
                {payslipSourcePayroll.employeeName ?? `Employee #${payslipSourcePayroll.employee_id}`}
                {' · '}
                {payslipSourcePayroll.period_start
                  ? format(new Date(payslipSourcePayroll.period_start), 'MMMM yyyy')
                  : ''}
              </DialogDescription>
            )}
          </DialogHeader>

          {payslipLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : payslipRecord ? (
            <>
              <div ref={payslipRef}>
                <PakistanPayslip
                  data={mapToPayslipViewModel(
                    payslipRecord,
                    (() => {
                      const name = (payslipRecord as any).employeeName ?? payslipSourcePayroll?.employeeName ?? '';
                      const parts = name.split(' ');
                      return {
                        firstName: parts[0] ?? '',
                        lastName: parts.slice(1).join(' '),
                        designation: (payslipRecord as any).position ?? payslipSourcePayroll?.position ?? '',
                        department: (payslipRecord as any).department ?? payslipSourcePayroll?.department ?? '',
                      };
                    })(),
                  )}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t">
                <Button variant="outline" onClick={() => setShowPayslipModal(false)}>Close</Button>
                <PrintPayslipButton
                  target={payslipRef}
                  payslip={{
                    employeeName: payslipSourcePayroll?.employeeName ?? 'Employee',
                    period: payrollPeriod(payslipRecord).label,
                  }}
                />
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-3">
              <AlertCircle className="h-8 w-8 opacity-50" />
              <p>Could not load payslip data.</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
