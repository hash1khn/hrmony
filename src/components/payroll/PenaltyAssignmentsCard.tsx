"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Gavel, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import { useConfirm } from "@/components/ui/confirm-provider";
import { apiClient } from "@/lib/api";
import { formatPKR } from "@/lib/format-pkr";
import type { PenaltyAssignment } from "@/types/payroll.types";

interface CatalogPenalty {
  id: number;
  name: string;
  amount: number | string;
  is_active?: boolean | null;
}

interface Props {
  employees: { id: number | string; name: string }[];
}

const PAGE_SIZE = 10;
const today = () => new Date().toISOString().slice(0, 10);
const monthStart = () => `${new Date().toISOString().slice(0, 7)}-01`;
const dateOf = (row: PenaltyAssignment) => (row.date_applied ? row.date_applied.slice(0, 10) : "-");
const messageOf = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong");

export function PenaltyAssignmentsCard({ employees }: Props) {
  const confirm = useConfirm();
  const { toast } = useToast();
  const [empId, setEmpId] = useState("");
  const [rows, setRows] = useState<PenaltyAssignment[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [catalog, setCatalog] = useState<CatalogPenalty[]>([]);
  const [open, setOpen] = useState(false);
  const [penaltyId, setPenaltyId] = useState("");
  const [dateApplied, setDateApplied] = useState(today());
  const [remarks, setRemarks] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [catalogFailed, setCatalogFailed] = useState(false);
  const latest = useRef(0);
  const requested = useRef(1);
  const empRef = useRef("");

  const load = useCallback(
    async (employeeId: string, nextPage: number) => {
      const ticket = ++latest.current;
      requested.current = nextPage;
      setLoading(true);
      setLoadFailed(false);
      try {
        const res = await apiClient.getEmployeePenalties(Number(employeeId), nextPage, PAGE_SIZE);
        if (ticket !== latest.current) return;
        setRows(res?.data?.items ?? []);
        setPages(res?.data?.pagination?.pages ?? 1);
        setPage(nextPage);
      } catch {
        if (ticket !== latest.current) return;
        setRows([]);
        setPages(1);
        setLoadFailed(true);
      } finally {
        if (ticket === latest.current) setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (empId) load(empId, 1);
  }, [empId, load]);

  const loadCatalog = useCallback(async () => {
    setCatalogFailed(false);
    try {
      const res = await apiClient.getPenalties(true);
      const list: CatalogPenalty[] = Array.isArray(res?.data) ? res.data : [];
      setCatalog(list.filter((p) => p.is_active !== false && Number(p.amount) > 0));
    } catch {
      setCatalog([]);
      setCatalogFailed(true);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const changeEmployee = (value: string) => {
    empRef.current = value;
    setEmpId(value);
  };

  const openDialog = () => {
    setPenaltyId("");
    setDateApplied(today());
    setRemarks("");
    setOpen(true);
  };

  const handleAssign = async () => {
    setSaving(true);
    try {
      await apiClient.assignPenalty({
        employee_id: Number(empId),
        penalty_id: Number(penaltyId),
        date_applied: dateApplied || undefined,
        remarks: remarks.trim() || undefined,
      });
      toast({ title: "Penalty assigned." });
      setOpen(false);
      await load(empRef.current, 1);
    } catch (e) {
      toast({ title: "Error", description: messageOf(e), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (id: number) => {
    if (!(await confirm({ title: "Remove this penalty from the employee?", description: "This cannot be undone.", confirmLabel: "Remove penalty" }))) return;
    setRemovingId(id);
    try {
      await apiClient.removePenaltyAssignment(id);
      toast({ title: "Penalty removed." });
      await load(empRef.current, 1);
    } catch (e) {
      toast({ title: "Error", description: messageOf(e), variant: "destructive" });
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <Card data-testid="penalty-assignments-card">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-100 rounded-lg"><Gavel className="h-5 w-5 text-red-600" /></div>
          <div>
            <CardTitle className="text-xl">Penalty Assignments</CardTitle>
            <CardDescription>Fine an employee with a penalty from the catalog. Each fine is a separate deduction line in that month&apos;s payroll.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-3 flex-wrap items-end">
          <div className="flex-1 min-w-[200px] space-y-2">
            <Label htmlFor="penalty-employee">Employee</Label>
            <Select value={empId} onValueChange={changeEmployee}>
              <SelectTrigger id="penalty-employee"><SelectValue placeholder="Select employee" /></SelectTrigger>
              <SelectContent>{employees.map((e) => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <Button onClick={openDialog} disabled={!empId}>
            <Plus className="mr-2 h-4 w-4" />
            Assign Penalty
          </Button>
        </div>
        {empId && (
          loading ? (
            <div className="flex justify-center py-6"><Loader2 aria-label="Loading" className="h-5 w-5 animate-spin text-muted-foreground" /></div>
          ) : loadFailed ? (
            <div className="flex flex-col items-center gap-2 py-6">
              <p className="text-sm text-destructive">Could not load penalties.</p>
              <Button variant="outline" size="sm" onClick={() => load(empId, requested.current)}>Retry</Button>
            </div>
          ) : rows.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No penalties assigned to this employee.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Penalty</TableHead>
                  <TableHead className="text-right">Amount (PKR)</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Remarks</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id} data-testid="penalty-row">
                    <TableCell className="font-medium">{row.penalties.name}</TableCell>
                    <TableCell className="text-right">{formatPKR(Number(row.penalties.amount))}</TableCell>
                    <TableCell>{dateOf(row)}</TableCell>
                    <TableCell>{row.remarks ?? ""}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        aria-label={`Remove ${row.penalties.name} on ${dateOf(row)}`}
                        onClick={() => handleRemove(row.id)}
                        disabled={removingId !== null}
                      >
                        {removingId === row.id ? <Loader2 aria-label="Loading" className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )
        )}
        {empId && pages > 1 && (
          <div className="flex items-center justify-end gap-2">
            <Button variant="outline" size="sm" disabled={loading || page <= 1} onClick={() => load(empId, page - 1)}>Previous</Button>
            <span className="text-sm text-muted-foreground">Page {page} of {pages}</span>
            <Button variant="outline" size="sm" disabled={loading || page >= pages} onClick={() => load(empId, page + 1)}>Next</Button>
          </div>
        )}
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Assign Penalty</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="penalty-choice">Penalty</Label>
              {catalogFailed ? (
                <div className="flex items-center gap-3">
                  <p className="text-sm text-destructive">Could not load penalties.</p>
                  <Button variant="outline" size="sm" onClick={loadCatalog}>Retry</Button>
                </div>
              ) : catalog.length === 0 ? (
                <p className="text-sm text-muted-foreground">No penalties with an amount are available.</p>
              ) : (
                <Select value={penaltyId} onValueChange={setPenaltyId}>
                  <SelectTrigger id="penalty-choice"><SelectValue placeholder="Select penalty" /></SelectTrigger>
                  <SelectContent>
                    {catalog.map((p) => <SelectItem key={p.id} value={String(p.id)}>{`${p.name} (${formatPKR(Number(p.amount))})`}</SelectItem>)}
                  </SelectContent>
                </Select>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="penalty-date">Date</Label>
              <Input id="penalty-date" type="date" min={monthStart()} value={dateApplied} onChange={(e) => setDateApplied(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="penalty-remarks">Remarks</Label>
              <Textarea id="penalty-remarks" maxLength={1000} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleAssign} disabled={saving || !penaltyId}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Assign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
