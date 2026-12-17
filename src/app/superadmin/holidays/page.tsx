"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import { formatDateOnly } from "@/lib/dateUtils";
import { HolidayFormDialog } from "@/components/holidays/HolidayFormDialog";
import { HOLIDAY_PAGE_SIZE, HolidayPager, holidayTotalPages, pageAfterDelete } from "@/components/holidays/HolidayPager";
import type { Holiday } from "@/types/organization.types";

export default function SuperAdminHolidaysPage() {
  const { toast } = useToast();
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Holiday | null>(null);
  const [deleting, setDeleting] = useState<Holiday | null>(null);

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [failed, setFailed] = useState(false);
  const latestRequest = useRef(0);

  const loadHolidays = useCallback(async () => {
    const request = ++latestRequest.current;
    setLoading(true);
    try {
      const response = await apiClient.getGlobalHolidays({ page, limit: HOLIDAY_PAGE_SIZE });
      if (request !== latestRequest.current) return;
      const items = response.data?.items ?? [];
      setHolidays(items);
      setTotal(response.data?.pagination?.total ?? items.length);
      setFailed(false);
    } catch (err) {
      if (request !== latestRequest.current) return;
      setFailed(true);
      toast({
        title: "Could not load holidays",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      if (request === latestRequest.current) setLoading(false);
    }
  }, [toast, page]);

  useEffect(() => {
    loadHolidays();
  }, [loadHolidays]);

  const confirmDelete = async () => {
    if (!deleting) return;
    const holiday = deleting;
    setDeleting(null);
    try {
      await apiClient.deleteGlobalHoliday(holiday.id);
      toast({ title: "Holiday Deleted", description: `${holiday.name} has been deleted.` });
      const next = pageAfterDelete(page, holidays.length);
      if (next !== page) setPage(next);
      else await loadHolidays();
    } catch (err) {
      toast({
        title: "Could not delete holiday",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Global Holidays</h1>
          <p className="text-sm text-muted-foreground">
            Global holidays apply to every organization unless an organization excludes them.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Holiday
        </Button>
      </div>

      <Card className="frosted-glass">
        <CardHeader>
          <CardTitle>All global holidays</CardTitle>
          <CardDescription>Changes here reach every organization.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {loading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Loading holidays...</p>
          ) : failed ? (
            <Table>
              <TableBody>
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-sm text-muted-foreground">
                    <span className="mr-3">Could not load holidays</span>
                    <Button variant="outline" size="sm" onClick={loadHolidays}>
                      Retry
                    </Button>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          ) : holidays.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No global holidays yet</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Holiday Name</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Recurring</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {holidays.map((holiday) => (
                  <TableRow key={holiday.id}>
                    <TableCell className="font-medium">{holiday.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{formatDateOnly(holiday.date)}</Badge>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{holiday.description || "-"}</TableCell>
                    <TableCell>
                      <Badge variant={holiday.is_recurring ? "default" : "secondary"}>
                        {holiday.is_recurring ? "Yes" : "No"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${holiday.name}`}
                          onClick={() => {
                            setEditing(holiday);
                            setModalOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label={`Delete ${holiday.name}`} onClick={() => setDeleting(holiday)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {!loading && !failed && holidays.length > 0 && <HolidayPager page={page} totalPages={holidayTotalPages(total)} onPageChange={setPage} />}
        </CardContent>
      </Card>

      <HolidayFormDialog
        open={modalOpen}
        holiday={editing}
        onOpenChange={(open) => {
          setModalOpen(open);
          if (!open) setEditing(null);
        }}
        scope="global"
        onSaved={loadHolidays}
      />

      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the holiday for every organization.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
