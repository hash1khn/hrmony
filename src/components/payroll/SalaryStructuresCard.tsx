"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUp, Layers, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { useConfirm } from "@/components/ui/confirm-provider";
import { apiClient } from "@/lib/api";
import { componentValueLabel, DEDUCTION_SUFFIX } from "@/lib/pay-components";
import { PayComponentLabel } from "@/components/payroll/PayComponentLabel";
import type { Allowance, SalaryStructure, SalaryStructureComponent } from "@/types/payroll.types";
import type { Employee } from "@/types/employee.types";

type PickedComponent = SalaryStructureComponent["allowance"];

const NO_STRUCTURE = "none";

const CALCULATION_ORDER = [
  "Basic salary (prorated for someone who joins or leaves mid-month).",
  "Medical and OPD allowances from the employee package.",
  "Bonuses and other variable pay for the month.",
  "Attendance: overtime, absence, half-day and late.",
  "Unpaid leave.",
  "Penalties.",
  "Pay component earnings, structure order first, then individual ones; percentages use the basic from step 1.",
  "Loans and advances.",
  "Income tax on basic, taxable earnings and any medical and OPD allowance above 10% of basic; overtime and bonuses are taxed as irregular income.",
  "EOBI and social security for enrolled employees, on the salary up to the wage limit.",
  "Pay component deductions, reduced so net pay never goes below zero.",
];

const ORDER_NOTE =
  "Percentages use the basic paid for the month, so they are prorated with it; fixed amounts are paid in full. A custom amount on an employee's assignment replaces the component for that employee. Changes apply to payroll runs created afterwards.";

const errorMessage = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

interface StructureDialogProps {
  open: boolean;
  editing: SalaryStructure | null;
  allowances: Allowance[];
  onClose: () => void;
  onSaved: () => void;
}

function StructureDialog({ open, editing, allowances, onClose, onSaved }: StructureDialogProps) {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<PickedComponent[]>([]);
  const [addValue, setAddValue] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(editing?.name ?? "");
    setPicked(editing ? editing.components.map((c) => c.allowance) : []);
    setAddValue("");
  }, [editing, open]);

  const available = allowances.filter((a) => a.is_active && !picked.some((p) => p.id === a.id));

  const add = (id: string) => {
    const found = allowances.find((a) => String(a.id) === id);
    if (found) setPicked((prev) => [...prev, found]);
    setAddValue("");
  };

  const move = (index: number, delta: number) =>
    setPicked((prev) => {
      const next = [...prev];
      [next[index], next[index + delta]] = [next[index + delta], next[index]];
      return next;
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const dto = { name: name.trim(), allowance_ids: picked.map((p) => p.id) };
    try {
      setSaving(true);
      if (editing) await apiClient.updateSalaryStructure(editing.id, dto);
      else await apiClient.createSalaryStructure(dto);
      toast({ title: editing ? "Salary structure updated." : "Salary structure created." });
      onSaved();
      onClose();
    } catch (err: unknown) {
      toast({ title: "Error", description: errorMessage(err, "Failed to save salary structure."), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit Salary Structure" : "Add Salary Structure"}</DialogTitle>
          <DialogDescription>Group pay components and set the order they appear on the payslip.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="structure-name">Structure name *</Label>
            <Input id="structure-name" maxLength={100} placeholder="e.g. Grade A" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="structure-add-component">Add component</Label>
            <Select value={addValue} onValueChange={add} disabled={available.length === 0 || picked.length >= 50}>
              <SelectTrigger id="structure-add-component"><SelectValue placeholder="Select a pay component" /></SelectTrigger>
              <SelectContent>
                {available.map((a) => (
                  <SelectItem key={a.id} value={String(a.id)}>{a.name} ({componentValueLabel(a)}){a.kind === "deduction" ? DEDUCTION_SUFFIX : ""}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <p id="structure-order-heading" className="text-sm font-medium">Order on the payslip</p>
            {picked.length === 0 ? (
              <p className="text-sm text-muted-foreground">No components added yet.</p>
            ) : (
              <ol aria-labelledby="structure-order-heading" className="space-y-1">
                {picked.map((p, i) => (
                  <li key={p.id} className="flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm">
                    <span className="w-5 text-muted-foreground">{i + 1}.</span>
                    <span className="flex-1"><PayComponentLabel component={p} /></span>
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7" aria-label={`Move ${p.name} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7" aria-label={`Move ${p.name} down`} disabled={i === picked.length - 1} onClick={() => move(i, 1)}>
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" aria-label={`Remove ${p.name}`} onClick={() => setPicked((prev) => prev.filter((x) => x.id !== p.id))}>
                      <X className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ol>
            )}
          </div>
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>Cancel</Button>
            <Button type="submit" disabled={saving || !name.trim() || picked.length === 0}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editing ? "Save Changes" : "Create Structure"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface SalaryStructuresCardProps {
  allowances: Allowance[];
  employees: Employee[];
}

export function SalaryStructuresCard({ allowances, employees }: SalaryStructuresCardProps) {
  const confirm = useConfirm();
  const { toast } = useToast();
  const [structures, setStructures] = useState<SalaryStructure[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [total, setTotal] = useState(0);
  const loadedOnce = useRef(false);
  const lookupId = useRef("");
  const loadSeq = useRef(0);
  const savedValue = useRef(NO_STRUCTURE);
  const [lookupFailed, setLookupFailed] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<SalaryStructure | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [empId, setEmpId] = useState("");
  const [structureValue, setStructureValue] = useState(NO_STRUCTURE);
  const [assignLoading, setAssignLoading] = useState(false);
  const [assignReady, setAssignReady] = useState(false);
  const [assignSaving, setAssignSaving] = useState(false);

  const load = useCallback(async () => {
    const seq = ++loadSeq.current;
    try {
      if (!loadedOnce.current) setLoading(true);
      const r = await apiClient.getSalaryStructures();
      if (seq !== loadSeq.current) return;
      setStructures(r?.data?.items ?? []);
      setTotal(r?.data?.pagination?.total ?? 0);
      setLoadFailed(false);
      loadedOnce.current = true;
    } catch (err: unknown) {
      if (seq !== loadSeq.current) return;
      setLoadFailed(true);
      toast({ title: "Error", description: errorMessage(err, "Failed to load salary structures."), variant: "destructive" });
    } finally {
      if (seq === loadSeq.current) setLoading(false);
    }
  }, [toast]);

  const seenAllowances = useRef(allowances);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (seenAllowances.current === allowances) return;
    const hadItems = seenAllowances.current.length > 0;
    seenAllowances.current = allowances;
    if (hadItems) load();
  }, [allowances, load]);

  const selectEmployee = async (id: string) => {
    lookupId.current = id;
    savedValue.current = NO_STRUCTURE;
    setEmpId(id);
    setStructureValue(NO_STRUCTURE);
    setAssignReady(false);
    setLookupFailed(false);
    setAssignLoading(true);
    try {
      const r = await apiClient.getEmployeeSalaryStructure(Number(id));
      if (lookupId.current !== id) return;
      const current = r?.data?.salary_structure;
      savedValue.current = current ? String(current.id) : NO_STRUCTURE;
      setStructureValue(savedValue.current);
      setAssignReady(true);
    } catch (err: unknown) {
      if (lookupId.current !== id) return;
      setLookupFailed(true);
      toast({ title: "Error", description: errorMessage(err, "Failed to load the employee's structure."), variant: "destructive" });
    } finally {
      if (lookupId.current === id) setAssignLoading(false);
    }
  };

  const handleAssign = async () => {
    try {
      setAssignSaving(true);
      await apiClient.setEmployeeSalaryStructure(Number(empId), structureValue === NO_STRUCTURE ? null : Number(structureValue));
      savedValue.current = structureValue;
      toast({ title: "Salary structure assigned." });
      load();
    } catch (err: unknown) {
      toast({ title: "Error", description: errorMessage(err, "Failed to assign salary structure."), variant: "destructive" });
    } finally {
      setAssignSaving(false);
    }
  };

  const handleDelete = async (id: number, structureName: string) => {
    if (!(await confirm({ title: `Delete salary structure ${structureName}?`, description: "This cannot be undone.", confirmLabel: "Delete structure" }))) return;
    try {
      setDeletingId(id);
      await apiClient.deleteSalaryStructure(id);
      load();
      setStructures((prev) => prev.filter((s) => s.id !== id));
      setTotal((prev) => Math.max(0, prev - 1));
      if (savedValue.current === String(id)) savedValue.current = NO_STRUCTURE;
      setStructureValue((prev) => (prev === String(id) ? savedValue.current : prev));
      toast({ title: "Salary structure deleted." });
    } catch (err: unknown) {
      toast({ title: "Error", description: errorMessage(err, "Failed to delete salary structure."), variant: "destructive" });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.07, duration: 0.4 }}>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 rounded-lg">
              <Layers className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <CardTitle className="text-xl">Salary Structures</CardTitle>
              <CardDescription>Group pay components into a template and assign it to employees</CardDescription>
            </div>
          </div>
          <Button size="sm" onClick={() => { setEditing(null); setDialogOpen(true); }}>
            <Plus className="mr-2 h-4 w-4" /> Add Structure
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : loadFailed && structures.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
              <p className="font-medium">Could not load salary structures.</p>
            </div>
          ) : structures.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
              <Layers className="h-10 w-10 mb-3 opacity-30" />
              <p className="font-medium">No salary structures configured</p>
              <p className="text-sm mt-1">Create one to give employees the same set of pay components.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Components in order</TableHead>
                  <TableHead className="text-right">Employees</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {structures.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell>
                      <ol className="space-y-0.5 text-sm">
                        {s.components.map((c, i) => (
                          <li key={c.allowance_id}>
                            {i + 1}. <PayComponentLabel component={c.allowance} />
                          </li>
                        ))}
                      </ol>
                    </TableCell>
                    <TableCell className="text-right">{s.employee_count}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Edit ${s.name}`} onClick={() => { setEditing(s); setDialogOpen(true); }}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" aria-label={`Delete ${s.name}`} onClick={() => handleDelete(s.id, s.name)} disabled={deletingId === s.id}>
                          {deletingId === s.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {total > structures.length && <p className="text-sm text-muted-foreground">Showing the first 100 structures.</p>}

          <div className="space-y-2 border-t pt-4">
            <p className="text-sm font-medium">Assign to employee</p>
            <div className="flex gap-3 flex-wrap items-end">
              <div className="flex-1 min-w-[200px] space-y-2">
                <Label htmlFor="structure-assign-employee">Employee</Label>
                <Select value={empId} onValueChange={selectEmployee} disabled={assignSaving}>
                  <SelectTrigger id="structure-assign-employee"><SelectValue placeholder="Select employee" /></SelectTrigger>
                  <SelectContent>{employees.map((e) => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              {empId && (
                <>
                  <div className="flex-1 min-w-[200px] space-y-2">
                    <Label htmlFor="structure-assign-structure">Salary structure</Label>
                    <Select value={structureValue} onValueChange={setStructureValue} disabled={assignLoading}>
                      <SelectTrigger id="structure-assign-structure"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value={NO_STRUCTURE}>No structure</SelectItem>
                        {structures.map((s) => <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleAssign} disabled={assignSaving || assignLoading || !assignReady}>
                    {assignSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save assignment
                  </Button>
                </>
              )}
            </div>
            {empId && lookupFailed && (
              <div className="flex items-center gap-3 text-sm text-destructive">
                <span>Could not load this employee&apos;s salary structure.</span>
                <Button type="button" variant="outline" size="sm" onClick={() => selectEmployee(empId)}>Retry</Button>
              </div>
            )}
          </div>

          <div className="space-y-2 border-t pt-4">
            <p id="calculation-order-heading" className="text-sm font-medium">Calculation order</p>
            <ol aria-labelledby="calculation-order-heading" className="list-decimal space-y-1 pl-5 text-sm">
              {CALCULATION_ORDER.map((step) => <li key={step}>{step}</li>)}
            </ol>
            <p className="text-xs text-muted-foreground">{ORDER_NOTE}</p>
          </div>
        </CardContent>
      </Card>
      <StructureDialog open={dialogOpen} editing={editing} allowances={allowances} onClose={() => setDialogOpen(false)} onSaved={load} />
    </motion.div>
  );
}
