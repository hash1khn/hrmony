"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Download,
  Plus,
  ArrowLeft,
  Eye,
  Pencil,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  DollarSign,
  MoreHorizontal,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { useConfirm } from "@/components/ui/confirm-provider";
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchPayrollRuns,
  fetchPayrollRunById,
  retryFailedEmployees,
  submitRunForReview,
  releaseRun,
  cancelRun,
  markRunPaid,
} from '@/store/slices/payrollSlice';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import RejectRunDialog from '@/components/payroll/RejectRunDialog';
import {
  SELF_RELEASE_NOTE,
  canRejectRun,
  canReleaseRun,
  isSelfRelease,
  lastReleaseSelfApproved,
  releaseBlockedLabel,
} from '@/lib/payroll-approval';
import { RUN_STATUS_LABELS, canCancelRun, isRunIncomplete, mapToPayslipViewModel, runConfirmation, runResultToast } from '@/lib/payroll-mapper';
import { toErrorMessage } from '@/lib/utils';
import PrintPayslipButton from '@/components/payroll/PrintPayslipButton';
import RunExportMenuItems from '@/components/payroll/RunExportMenuItems';
import PakistanPayslip from '@/components/PakistanPayslip';
import { IncompleteRunBadge, RunFailuresAlert } from '@/components/payroll/RunFailures';
import {
  PayrollRunsFilters,
  PayrollRunsListMessage,
  PayrollRunsPager,
  hasRunsListMessage,
  usePayrollRunsList,
  type PayrollRunsList,
} from '@/components/payroll/PayrollRunsListControls';
import type {
  PayrollRun,
  PayrollRunSummaryItem,
  PayrollRunStatus,
  CreateRunDto,
  UpdateRunEmployeeDto,
  PayrollDetail,
  PayrollLineType,
} from '@/types/payroll.types';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const fmt = (n: number) =>
  new Intl.NumberFormat('en-PK', { minimumFractionDigits: 0 }).format(n);

// ─── Status badge ─────────────────────────────────────────────────────────────
function RunStatusBadge({ status }: { status: PayrollRunStatus }) {
  switch (status) {
    case 'draft':
      return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-gray-700 shadow-none hover:bg-transparent">{RUN_STATUS_LABELS[status]}</Badge>;
    case 'in_review':
      return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-amber-800 shadow-none hover:bg-transparent">{RUN_STATUS_LABELS[status]}</Badge>;
    case 'released':
      return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-green-800 shadow-none hover:bg-transparent">{RUN_STATUS_LABELS[status]}</Badge>;
    case 'paid':
      return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-blue-800 shadow-none hover:bg-transparent">{RUN_STATUS_LABELS[status]}</Badge>;
    case 'cancelled':
      return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-red-800 shadow-none hover:bg-transparent">{RUN_STATUS_LABELS[status]}</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function periodLabel(run: PayrollRun) {
  return `${MONTHS[run.month - 1]} ${run.year}`;
}

// ─── Edit Lines Modal ─────────────────────────────────────────────────────────
interface EditLine {
  type: PayrollLineType;
  code: string;
  name: string;
  amount: number;
  /** How the amount was worked out; dropped once someone changes the line. */
  meta?: Record<string, any>;
}

interface EditLinesModalProps {
  open: boolean;
  runId: number;
  employee: PayrollRunSummaryItem;
  onClose: () => void;
  onSaved: () => void;
}

function EditLinesModal({ open, runId, employee, onClose, onSaved }: EditLinesModalProps) {
  const { toast } = useToast();
  const [lines, setLines] = useState<EditLine[]>([]);
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [loadingLines, setLoadingLines] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoadingLines(true);
    apiClient.getRunEmployee(runId, employee.employee_id)
      .then((res) => {
        const details: PayrollDetail[] = res?.data?.details ?? [];
        setLines(
          details.map((d) => ({
            type: d.type,
            code: d.code,
            name: d.name,
            amount: d.amount,
            meta: d.meta ?? undefined,
          })),
        );
        setNotes(res?.data?.notes ?? '');
      })
      .catch(() => setLines([]))
      .finally(() => setLoadingLines(false));
  }, [open, runId, employee.employee_id]);

  const totalEarnings = lines.filter((l) => l.type === 'earning').reduce((s, l) => s + Number(l.amount), 0);
  const totalDeductions = lines.filter((l) => l.type === 'deduction').reduce((s, l) => s + Number(l.amount), 0);
  const net = totalEarnings - totalDeductions;

  const updateLine = (idx: number, field: keyof EditLine, value: string | number) => {
    setLines((prev) => prev.map((l, i) => (i === idx ? { ...l, [field]: value, meta: undefined } : l)));
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const payload: UpdateRunEmployeeDto = { lines, notes: notes || undefined };
      await apiClient.updateRunEmployee(runId, employee.employee_id, payload);
      toast({ title: 'Payroll updated successfully.' });
      onSaved();
      onClose();
    } catch (err: any) {
      toast({ title: 'Error', description: err?.message ?? 'Failed to update payroll.', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Payroll Lines</DialogTitle>
          <DialogDescription>{employee.employeeName ?? `Employee #${employee.employee_id}`}</DialogDescription>
        </DialogHeader>
        {loadingLines ? (
          <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : (
          <div className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead className="text-right">Amount (PKR)</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {lines.map((line, idx) => line.type !== 'employer_contribution' && (
                  <TableRow key={idx}>
                    <TableCell>
                      <Select value={line.type} onValueChange={(v) => updateLine(idx, 'type', v)}>
                        <SelectTrigger aria-label="Filter by leave type" className="h-8 w-28"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="earning">Earning</SelectItem>
                          <SelectItem value="deduction">Deduction</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Input aria-label="Line name" className="h-8" value={line.name} onChange={(e) => updateLine(idx, 'name', e.target.value)} />
                    </TableCell>
                    <TableCell>
                      <Input aria-label="Line amount" className="h-8 text-right" type="number" min={0} value={line.amount}
                        onChange={(e) => updateLine(idx, 'amount', parseFloat(e.target.value) || 0)} />
                    </TableCell>
                    <TableCell>
                      <Button aria-label={`Remove ${line.name || "line"}`} variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => setLines((prev) => prev.filter((_, i) => i !== idx))}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Button variant="outline" size="sm"
              onClick={() => setLines((prev) => [...prev, { type: 'earning', code: 'CUSTOM', name: '', amount: 0 }])}>
              <Plus className="mr-2 h-4 w-4" /> Add Line
            </Button>
            <div className="rounded-lg bg-muted/50 p-3 text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Earnings</span>
                <span className="font-medium text-green-700">PKR {fmt(totalEarnings)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Deductions</span>
                <span className="font-medium text-red-600">PKR {fmt(totalDeductions)}</span>
              </div>
              <div className="flex justify-between border-t pt-1">
                <span className="font-semibold">Net Salary</span>
                <span className="font-bold">PKR {fmt(net)}</span>
              </div>
              {lines.filter((l) => l.type === 'employer_contribution').map((l) => (
                <div key={l.code} className="flex justify-between text-muted-foreground">
                  <span>{l.name} (paid by the company)</span>
                  <span>PKR {fmt(l.amount)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-1">
              <Label htmlFor="payroll-notes-optional">Notes (optional)</Label>
              <Textarea id="payroll-notes-optional" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any remarks…" />
            </div>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>Cancel</Button>
          <Button onClick={handleSave} disabled={isSaving || loadingLines}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Payslip Preview Modal ────────────────────────────────────────────────────
interface PayslipModalProps {
  open: boolean;
  runId: number;
  employee: PayrollRunSummaryItem;
  onClose: () => void;
}

function PayslipModal({ open, runId, employee, onClose }: PayslipModalProps) {
  const payslipRef = useRef<HTMLDivElement>(null);
  const [payslipData, setPayslipData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    apiClient.getRunEmployee(runId, employee.employee_id)
      .then((res) => setPayslipData(res?.data ?? null))
      .catch(() => setPayslipData(null))
      .finally(() => setLoading(false));
  }, [open, runId, employee.employee_id]);

  const payslip = useMemo(() => {
    if (!payslipData) return null;
    const nameParts = (employee.employeeName ?? '').split(' ');
    return mapToPayslipViewModel(payslipData, {
      firstName: nameParts[0] ?? '',
      lastName: nameParts.slice(1).join(' '),
      designation: employee.position,
      department: employee.department,
    });
  }, [payslipData, employee]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Payslip Preview</DialogTitle></DialogHeader>
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : payslip ? (
          <>
            <div ref={payslipRef}>
              <PakistanPayslip data={payslip} />
            </div>
            <PrintPayslipButton target={payslipRef} payslip={payslip} className="ml-auto" />
          </>
        ) : (
          <p className="text-center text-muted-foreground py-8">Could not load payslip data.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ─── Run Detail View ──────────────────────────────────────────────────────────
interface RunDetailProps {
  run: PayrollRun;
  isLoading: boolean;
  onBack: () => void;
  onAction: (action: 'submit' | 'release' | 'cancel' | 'paid' | 'retry') => void;
  actionLoading: string | null;
  onRefresh: () => void;
}

function BackToRunsButton({ onBack }: { onBack: () => void }) {
  return <Button variant="ghost" onClick={onBack} className="gap-1.5"><ArrowLeft className="h-4 w-4" /> Back to Runs</Button>;
}

function RunSpinner() {
  return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
}

function RunDetail({ run, isLoading, onBack, onAction, actionLoading, onRefresh }: RunDetailProps) {
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [payslipModalOpen, setPayslipModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<PayrollRunSummaryItem | null>(null);
  const [payslipEmployee, setPayslipEmployee] = useState<PayrollRunSummaryItem | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const { user } = useAuth();

  const payrolls: PayrollRunSummaryItem[] = run.payrolls ?? [];
  const totalNet = payrolls.reduce((s, p) => s + Number(p.net_salary), 0);
  // Only draft runs can be edited; reject an in-review run back to draft to change it
  const canEdit = run.status === 'draft';
  const canRelease = canReleaseRun(run, user);
  const canReject = canRejectRun(run, user);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <BackToRunsButton onBack={onBack} />
        <div className="flex items-center gap-2 flex-wrap">
          {run.status === 'draft' && (
            <Button size="sm" variant="outline" onClick={() => onAction('submit')} disabled={!!actionLoading || isRunIncomplete(run)}>
              {actionLoading === 'submit' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit for Review
            </Button>
          )}
          {canReject && (
            <Button size="sm" variant="outline" className="text-destructive hover:text-destructive"
              onClick={() => setRejectOpen(true)} disabled={!!actionLoading}>
              Reject
            </Button>
          )}
          {run.status === 'in_review' && (
            <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground"
              onClick={() => onAction('release')} disabled={!!actionLoading || !canRelease || isRunIncomplete(run)}
              title={canRelease ? undefined : 'You submitted this run, so another admin or HR manager must release it.'}>
              {actionLoading === 'release' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {canRelease ? 'Release Payroll' : releaseBlockedLabel}
            </Button>
          )}
          {run.status === 'released' && (
            <Button size="sm" variant="outline" onClick={() => onAction('paid')} disabled={!!actionLoading}>
              {actionLoading === 'paid' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Mark as Paid
            </Button>
          )}
          {(run.status === 'released' || run.status === 'paid') && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="outline"><Download className="mr-2 h-4 w-4" /> Download</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end"><RunExportMenuItems run={run} /></DropdownMenuContent>
            </DropdownMenu>
          )}
          {canCancelRun(run) && (
            <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive"
              onClick={() => onAction('cancel')} disabled={!!actionLoading}>
              {actionLoading === 'cancel' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Cancel Run
            </Button>
          )}
          <Button aria-label="Refresh" variant="ghost" size="icon" onClick={onRefresh} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <CardTitle className="text-2xl">{periodLabel(run)}</CardTitle>
              <p className="text-sm text-muted-foreground mt-0.5">
                Created {run.created_at ? new Date(run.created_at).toLocaleDateString() : ''}
                {run.notes && ` · ${run.notes}`}
              </p>
            </div>
            <RunStatusBadge status={run.status} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Employees</p>
              <p className="font-semibold">{payrolls.length}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Total Net</p>
              <p className="font-semibold">PKR {fmt(totalNet)}</p>
            </div>
            {run.submitted_at && (
              <div>
                <p className="text-muted-foreground">Submitted</p>
                <p className="font-semibold">{new Date(run.submitted_at).toLocaleDateString()}</p>
              </div>
            )}
            {run.released_at && (
              <div>
                <p className="text-muted-foreground">Released</p>
                <p className="font-semibold">
                  {new Date(run.released_at).toLocaleDateString()}
                  {lastReleaseSelfApproved(run) && <Badge variant="outline" className="ml-2">Self-approved</Badge>}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <RunFailuresAlert run={run} retrying={actionLoading === 'retry'} disabled={!!actionLoading || isLoading}
        onRetry={() => onAction('retry')} />

      {isLoading ? (
        <RunSpinner />
      ) : payrolls.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <DollarSign className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p>No employee payrolls found in this run.</p>
        </div>
      ) : (
        <Card>
          <CardContent className="pt-4 p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead className="text-right">Gross</TableHead>
                  <TableHead className="text-right">Deductions</TableHead>
                  <TableHead className="text-right">Net</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payrolls.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">
                      {p.employeeName ?? `Employee #${p.employee_id}`}
                      {p.position && <span className="block text-xs text-muted-foreground">{p.position}</span>}
                    </TableCell>
                    <TableCell>{p.department ?? '—'}</TableCell>
                    <TableCell className="text-right">PKR {fmt(Number(p.gross_salary))}</TableCell>
                    <TableCell className="text-right text-red-600">PKR {fmt(Number(p.total_deductions ?? 0))}</TableCell>
                    <TableCell className="text-right font-semibold">PKR {fmt(Number(p.net_salary))}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {canEdit && (
                          <Button aria-label="Edit pay lines" variant="ghost" size="icon" className="h-8 w-8"
                            onClick={() => { setEditingEmployee(p); setEditModalOpen(true); }}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                        )}
                        <Button aria-label="View payslip" variant="ghost" size="icon" className="h-8 w-8"
                          onClick={() => { setPayslipEmployee(p); setPayslipModalOpen(true); }}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {editingEmployee && (
        <EditLinesModal open={editModalOpen} runId={run.id} employee={editingEmployee}
          onClose={() => setEditModalOpen(false)} onSaved={onRefresh} />
      )}
      {payslipEmployee && (
        <PayslipModal open={payslipModalOpen} runId={run.id} employee={payslipEmployee}
          onClose={() => setPayslipModalOpen(false)} />
      )}

      <RejectRunDialog
        run={rejectOpen ? { id: run.id, label: periodLabel(run) } : null}
        onClose={() => setRejectOpen(false)}
        onRejected={onRefresh}
      />
    </div>
  );
}

// ─── Runs List View ───────────────────────────────────────────────────────────
interface RunsListProps {
  list: PayrollRunsList;
  onViewRun: (id: number) => void;
  onSubmit: (id: number) => void;
  onRelease: (id: number) => void;
  onCancel: (id: number) => void;
  onMarkPaid: (id: number) => void;
  actionLoading: string | null;
  onGenerate: () => void;
}

function RunsList({ list, onViewRun, onSubmit, onRelease, onCancel, onMarkPaid, actionLoading, onGenerate }: RunsListProps) {
  const { runs, loading: isLoading } = list;
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Payroll Management</h1>
          <p className="text-muted-foreground mt-1">Generate, review, and release monthly payroll runs.</p>
        </div>
        <Button onClick={onGenerate}><Plus className="mr-2 h-4 w-4" /> Generate Payroll</Button>
      </div>

      <PayrollRunsFilters list={list} />

      {isLoading && runs.length === 0 ? (
        <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
      ) : hasRunsListMessage(list) ? (
        <PayrollRunsListMessage list={list} />
      ) : runs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <DollarSign className="h-12 w-12 mb-4 opacity-30" />
            <p className="font-medium text-lg">No payroll runs yet</p>
            <p className="text-sm mt-1">Click "Generate Payroll" to create your first run.</p>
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
                  <TableHead className="text-right">Total Net</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {runs.map((run) => {
                  const payrolls = run.payrolls ?? [];
                  const count = run._count?.payrolls ?? payrolls.length;
                  return (
                    <TableRow key={run.id}>
                      <TableCell className="font-medium">{periodLabel(run)}</TableCell>
                      <TableCell className="text-right">{count}</TableCell>
                      <TableCell className="text-right">{run.total_net != null ? `PKR ${fmt(run.total_net)}` : '—'}</TableCell>
                      <TableCell><RunStatusBadge status={run.status} /><IncompleteRunBadge run={run} /></TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(run.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button aria-label="Payroll run actions" variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => onViewRun(run.id)}>
                              <Eye className="mr-2 h-4 w-4" /> View
                            </DropdownMenuItem>
                            {run.status === 'draft' && (
                              <DropdownMenuItem disabled={isRunIncomplete(run)} onClick={() => onSubmit(run.id)}>
                                <CheckCircle2 className="mr-2 h-4 w-4" /> Submit for Review
                              </DropdownMenuItem>
                            )}
                            {run.status === 'in_review' && (
                              <DropdownMenuItem disabled={!canReleaseRun(run, user) || isRunIncomplete(run)} onClick={() => onRelease(run.id)}>
                                <CheckCircle2 className="mr-2 h-4 w-4 text-primary" />
                                {canReleaseRun(run, user) ? 'Release Payroll' : releaseBlockedLabel}
                              </DropdownMenuItem>
                            )}
                            {run.status === 'released' && (
                              <DropdownMenuItem onClick={() => onMarkPaid(run.id)}>
                                <DollarSign className="mr-2 h-4 w-4" /> Mark as Paid
                              </DropdownMenuItem>
                            )}
                            {canCancelRun(run) && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="text-destructive" onClick={() => onCancel(run.id)}>
                                  <XCircle className="mr-2 h-4 w-4" /> Cancel Run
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
      <PayrollRunsPager list={list} />
    </div>
  );
}

// ─── Generate Modal ───────────────────────────────────────────────────────────
interface GenerateModalProps {
  open: boolean;
  onClose: () => void;
  onGenerated: (run: PayrollRun) => void;
}

function GenerateModal({ open, onClose, onGenerated }: GenerateModalProps) {
  const { toast } = useToast();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data: CreateRunDto = { year, month, notes: notes || undefined };
      const response = await apiClient.createPayrollRun(data);
      if (response?.data) {
        toast(runResultToast(response.data, `Payroll run for ${MONTHS[month - 1]} ${year} created.`));
        setNotes('');
        onGenerated(response.data.run);
      }
    } catch (err: any) {
      setError(err?.message ?? 'Failed to generate payroll run.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === '') return;
    const nextYear = Number(raw);
    if (Number.isNaN(nextYear)) return;
    setYear(nextYear);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v && !isLoading) onClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Generate Payroll</DialogTitle>
          <DialogDescription>Create a new payroll run for a specific month and year.</DialogDescription>
        </DialogHeader>

        {/* ── Loading overlay ── */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-4 py-10">
            <div className="relative">
              <div className="h-16 w-16 rounded-full border-4 border-muted" />
              <div className="absolute inset-0 h-16 w-16 rounded-full border-4 border-primary border-t-transparent animate-spin" />
              <DollarSign className="absolute inset-0 m-auto h-6 w-6 text-primary" />
            </div>
            <div className="text-center space-y-1">
              <p className="font-semibold text-foreground">Generating Payroll…</p>
              <p className="text-sm text-muted-foreground">
                Calculating salaries for {MONTHS[month - 1]} {year}.<br />
                This may take a few seconds.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="payroll-month">Month</Label>
                <Select value={String(month)} onValueChange={(v) => setMonth(Number(v))}>
                  <SelectTrigger id="payroll-month"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {MONTHS.map((m, i) => (
                      <SelectItem key={i + 1} value={String(i + 1)}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="payroll-year">Year</Label>
                <Input id="payroll-year" type="number" value={year} onChange={handleYearChange} min={2020} max={2100} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="payroll-notes-optional-2">Notes (optional)</Label>
              <Textarea id="payroll-notes-optional-2" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Q1 bonus included" />
            </div>
            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">
                <AlertCircle className="h-4 w-4 shrink-0" /> {error}
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button onClick={handleGenerate} disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
            {isLoading ? 'Generating…' : 'Generate'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function HRManagerPayroll() {
  const { user } = useAuth();
  const confirm = useConfirm();
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const runsList = usePayrollRunsList();
  const selectedRun = useAppSelector((state) => state.payroll.selectedRun);
  const selectedRunLoading = useAppSelector((state) => state.payroll.selectedRunLoading);
  const selectedRunError = useAppSelector((state) => state.payroll.selectedRunError);

  useEffect(() => {
    dispatch(fetchPayrollRuns(undefined));
  }, [dispatch]);

  const [view, setView] = useState<'list' | 'detail'>('list');
  const [selectedRunId, setSelectedRunId] = useState<number | null>(null);
  const viewedRunIdRef = useRef<number | null>(null);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    viewedRunIdRef.current = selectedRunId;
    if (selectedRunId) dispatch(fetchPayrollRunById(selectedRunId));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRunId]);

  const refetchIfViewed = (id: number) => viewedRunIdRef.current === id ? dispatch(fetchPayrollRunById(id)) : undefined;

  const navigateToRun = (id: number) => {
    setSelectedRunId(id);
    setView('detail');
  };

  const handleAction = async (action: 'submit' | 'release' | 'cancel' | 'paid' | 'retry', id?: number) => {
    const runId = id ?? selectedRunId;
    if (!runId) return;
    if (action !== 'submit' && action !== 'retry') {
      const run = runsList.runs.find((r) => r.id === runId) ?? (selectedRun?.id === runId ? selectedRun : null);
      const note = action === 'release' && run && isSelfRelease(run, user) ? SELF_RELEASE_NOTE : undefined;
      if (!(await confirm(runConfirmation(action, run ? periodLabel(run) : 'this period', note)))) return;
    }
    try {
      setActionLoading(action);
      switch (action) {
        case 'retry': toast(runResultToast(await dispatch(retryFailedEmployees(runId)).unwrap(), 'Payroll run is complete.')); break;
        case 'submit': await dispatch(submitRunForReview(runId)).unwrap(); toast({ title: 'Run submitted for review.' }); break;
        case 'release': await dispatch(releaseRun(runId)).unwrap(); toast({ title: 'Payroll released successfully.' }); break;
        case 'cancel': await dispatch(cancelRun(runId)).unwrap(); toast({ title: 'Payroll run cancelled.' }); break;
        case 'paid': await dispatch(markRunPaid(runId)).unwrap(); toast({ title: 'Run marked as paid.' }); break;
      }
    } catch (err: unknown) {
      toast({ title: 'Error', description: toErrorMessage(err, 'Operation failed.'), variant: 'destructive' });
    } finally {
      dispatch(fetchPayrollRuns(undefined));
      await refetchIfViewed(runId);
      setActionLoading(null);
    }
  };

  const backToRuns = () => { setView('list'); setSelectedRunId(null); dispatch(fetchPayrollRuns(undefined)); };
  const runFailed = selectedRunError?.runId === selectedRunId;

  return (
    <div
      className="space-y-6"
    >
      {view === 'list' && (
        <RunsList
          list={runsList}
          onViewRun={navigateToRun}
          onSubmit={(id) => handleAction('submit', id)}
          onRelease={(id) => handleAction('release', id)}
          onCancel={(id) => handleAction('cancel', id)}
          onMarkPaid={(id) => handleAction('paid', id)}
          actionLoading={actionLoading}
          onGenerate={() => setIsGenerateModalOpen(true)}
        />
      )}
      {view === 'detail' && selectedRunId && runFailed && <p role="alert" className="text-center py-3 text-destructive">{selectedRunError?.message}</p>}
      {view === 'detail' && selectedRunId && (selectedRun?.id === selectedRunId ? (
        <RunDetail
          run={selectedRun}
          isLoading={selectedRunLoading}
          onBack={backToRuns}
          onAction={(action) => handleAction(action)}
          actionLoading={actionLoading}
          onRefresh={() => refetchIfViewed(selectedRunId)}
        />
      ) : (
        <div className="space-y-6">
          <BackToRunsButton onBack={backToRuns} />
          {!runFailed && <RunSpinner />}
        </div>
      ))}
      <GenerateModal
        open={isGenerateModalOpen}
        onClose={() => setIsGenerateModalOpen(false)}
        onGenerated={(run) => { setIsGenerateModalOpen(false); navigateToRun(run.id); }}
      />
    </div>
  );
}
