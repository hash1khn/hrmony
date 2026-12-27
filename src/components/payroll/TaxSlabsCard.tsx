"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Loader2, Pencil, Percent, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useConfirm } from "@/components/ui/confirm-provider";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import { fixedAmountJumps, groupTaxTables, hasOverlap, startMonthLabel, tableTitle } from "@/lib/tax-slabs";
import { toErrorMessage } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { deleteTaxSlab, fetchTaxSlabs, type TaxSlab, type TaxSlabTemplate } from "@/store/slices/organizationSlice";
import TaxSlabFormDialog from "./TaxSlabFormDialog";
import { formatPKR } from "@/lib/format-pkr";

function Warning({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-yellow-300 bg-yellow-50 px-4 py-3 text-yellow-800">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-600" />
      <p className="text-sm font-medium">{children}</p>
    </div>
  );
}

/** A company's income tax tables, one per start month. */
export function TaxSlabsCard() {
  const dispatch = useAppDispatch();
  const confirm = useConfirm();
  const { toast } = useToast();
  const slabs = useAppSelector((state) => state.organization.taxSlabs) ?? [];
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [templates, setTemplates] = useState<TaxSlabTemplate[]>([]);
  const [applying, setApplying] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  // `table` is the start month a new slab joins; null starts a new table.
  const [dialog, setDialog] = useState<{ editing: TaxSlab | null; table: string | null }>({ editing: null, table: null });
  const [dialogOpen, setDialogOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const result = await dispatch(fetchTaxSlabs());
    setLoadFailed(fetchTaxSlabs.rejected.match(result));
    setLoading(false);
  }, [dispatch]);

  useEffect(() => {
    void load();
    // Ready-made tables are only a shortcut; without them slabs can still be typed in.
    apiClient.getTaxSlabTemplates().then((res) => setTemplates(res?.data ?? [])).catch(() => setTemplates([]));
  }, [load]);

  const tables = groupTaxTables(slabs);
  const starts = tables.map((table) => table.start);
  const offered = loading || loadFailed ? [] : templates.filter((t) => !starts.includes(t.effective_from));

  const openDialog = (editing: TaxSlab | null, table: string | null) => {
    setDialog({ editing, table });
    setDialogOpen(true);
  };

  const handleApply = async (template: TaxSlabTemplate) => {
    const month = startMonthLabel(template.effective_from);
    const ok = await confirm({
      title: `Add ${template.name}?`,
      description: `Payroll from ${month} onwards will use these rates. Earlier months keep their current rates. Source: ${template.source}.`,
      confirmLabel: "Add tax table",
      destructive: false,
    });
    if (!ok) return;
    setApplying(template.key);
    try {
      await apiClient.applyTaxSlabTemplate(template.key);
      toast({ title: "Tax table added.", description: `Used for payroll from ${month}.` });
    } catch (err) {
      toast({ title: "Error", description: toErrorMessage(err, "Failed to add the tax table."), variant: "destructive" });
    } finally {
      setApplying(null);
      await load();
    }
  };

  const handleDelete = async (id: number) => {
    if (!(await confirm({ title: "Delete this tax slab?", description: "Tax in future payroll calculations may change. This cannot be undone.", confirmLabel: "Delete tax slab" }))) return;
    setDeletingId(id);
    const result = await dispatch(deleteTaxSlab(id));
    setDeletingId(null);
    toast(
      deleteTaxSlab.rejected.match(result)
        ? { title: "Error", description: toErrorMessage(result.payload, "Failed to delete tax slab."), variant: "destructive" }
        : { title: "Tax slab deleted." },
    );
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Percent className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <CardTitle className="text-xl">Tax Slabs</CardTitle>
            <CardDescription>Yearly income tax rates. Each month uses the newest table that has started.</CardDescription>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {offered.map((template) => (
            <Button key={template.key} size="sm" onClick={() => handleApply(template)} disabled={applying !== null}>
              {applying === template.key ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
              Add {template.name}
            </Button>
          ))}
          <Button size="sm" variant="outline" onClick={() => openDialog(null, null)}>
            <Plus className="mr-2 h-4 w-4" /> New tax table
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {loading && slabs.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : loadFailed ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center text-muted-foreground">
            <p>Could not load the tax slabs.</p>
            <Button size="sm" variant="outline" onClick={() => void load()}>Try again</Button>
          </div>
        ) : tables.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
            <Percent className="h-10 w-10 mb-3 opacity-30" />
            <p className="font-medium">No tax slabs configured yet</p>
            <p className="text-sm mt-1">Add a tax table to deduct income tax in payroll.</p>
          </div>
        ) : (
          tables.map((table) => (
            <section key={table.start} className="space-y-3" aria-label={tableTitle(table.start)}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  {tableTitle(table.start)}
                  {table.current && <Badge variant="secondary">In use now</Badge>}
                </h3>
                <Button size="sm" variant="ghost" onClick={() => openDialog(null, table.start)}>
                  <Plus className="mr-2 h-4 w-4" /> Add slab
                </Button>
              </div>
              {hasOverlap(table.slabs) && (
                <Warning>Overlapping tax slabs detected. This may cause incorrect tax calculations.</Warning>
              )}
              {fixedAmountJumps(table.slabs).map((jump) => (
                <Warning key={jump.id}>
                  The slab from {formatPKR(jump.min)} has a fixed amount of {formatPKR(jump.fixed)}, but the slab below reaches {formatPKR(jump.expected)} there. Update its fixed amount so tax does not jump at this boundary.
                </Warning>
              ))}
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
                  {table.slabs.map((slab) => {
                    const from = Number(slab.min_income).toLocaleString();
                    return (
                      <TableRow key={slab.id}>
                        <TableCell className="font-medium">{from}</TableCell>
                        <TableCell>
                          {slab.max_income != null
                            ? Number(slab.max_income).toLocaleString()
                            : <span className="text-muted-foreground italic">No limit</span>}
                        </TableCell>
                        <TableCell>{formatPKR(slab.fixed_amount ?? 0)}</TableCell>
                        <TableCell>{Number(slab.tax_rate)}%</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Edit tax slab from ${from}`} onClick={() => openDialog(slab, table.start)}>
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </Button>
                            <Button
                              variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive"
                              aria-label={`Delete tax slab from ${from}`} onClick={() => handleDelete(slab.id)} disabled={deletingId === slab.id}
                            >
                              {deletingId === slab.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </section>
          ))
        )}
      </CardContent>
      <TaxSlabFormDialog open={dialogOpen} editing={dialog.editing} table={dialog.table} existingTables={starts} onOpenChange={setDialogOpen} />
    </Card>
  );
}
