"use client";

import React, { useEffect, useState } from 'react';
import { CalendarDays, Loader2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { useAppDispatch } from '@/store/hooks';
import {
  fetchHolidays,
  createHoliday as createHolidayThunk,
  updateHoliday as updateHolidayThunk,
} from '@/store/slices/organizationSlice';
import type { Holiday } from '@/types/organization.types';

export const HOLIDAY_LIST_QUERY = { limit: 100 };

const EMPTY_FORM = { name: '', date: '', end_date: '', description: '', is_recurring: false };

interface HolidayFormDialogProps {
  open: boolean;
  holiday: Holiday | null;
  onOpenChange: (open: boolean) => void;
}

export function HolidayFormDialog({ open, holiday, onOpenChange }: HolidayFormDialogProps) {
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (!open) return;
    setForm(
      holiday
        ? {
            name: holiday.name ?? '',
            date: (holiday.date ?? '').slice(0, 10),
            end_date: (holiday.end_date ?? '').slice(0, 10),
            description: holiday.description || '',
            is_recurring: !!holiday.is_recurring,
          }
        : EMPTY_FORM,
    );
  }, [open, holiday]);

  const rangeError = !!form.end_date && !!form.date && form.end_date < form.date;

  const handleSave = async () => {
    if (!form.name.trim() || !form.date) {
      toast({ title: 'Error', description: 'Name and date are required.', variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      if (holiday) {
        // An empty end date turns the holiday back into a single day.
        const data = { ...form, end_date: form.end_date || null };
        const result = await dispatch(updateHolidayThunk({ id: holiday.id, data }));
        if (updateHolidayThunk.rejected.match(result)) throw new Error(result.payload as string);
        toast({ title: 'Holiday Updated', description: `${form.name} has been updated.` });
      } else {
        const data = { ...form, end_date: form.end_date || undefined };
        const result = await dispatch(createHolidayThunk(data));
        if (createHolidayThunk.rejected.match(result)) throw new Error(result.payload as string);
        toast({ title: 'Holiday Added', description: `${form.name} has been added.` });
      }
      const refreshed = await dispatch(fetchHolidays(HOLIDAY_LIST_QUERY));
      if (fetchHolidays.rejected.match(refreshed)) {
        toast({ title: 'Holiday list not refreshed', description: 'The holiday was saved. Reload the page to see it.', variant: 'destructive' });
      }
      onOpenChange(false);
    } catch (error) {
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to save holiday', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-primary" />
            {holiday ? 'Edit Holiday' : 'Add Holiday'}
          </DialogTitle>
          <DialogDescription>
            {holiday ? 'Update holiday details' : 'Add a new public holiday'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="holiday-name">Holiday Name <span className="text-red-500">*</span></Label>
            <Input
              id="holiday-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Eid ul Fitr"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="holiday-start-date">Start date <span className="text-red-500">*</span></Label>
              <Input
                id="holiday-start-date"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="holiday-end-date">End date</Label>
              <Input
                id="holiday-end-date"
                type="date"
                min={form.date}
                value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                aria-invalid={rangeError}
                aria-describedby={rangeError ? 'holiday-end-date-error holiday-end-date-hint' : 'holiday-end-date-hint'}
              />
            </div>
          </div>
          {rangeError && (
            <p id="holiday-end-date-error" role="alert" className="text-sm text-red-500">End date must be on or after the start date</p>
          )}
          <p id="holiday-end-date-hint" className="text-sm text-muted-foreground">
            Leave empty for a one-day holiday. A multi-day holiday is saved as one entry covering every day up to the end date.
          </p>
          <div className="space-y-2">
            <Label htmlFor="holiday-description">Description</Label>
            <Input
              id="holiday-description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Optional description"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="holiday-recurring"
              checked={form.is_recurring}
              onChange={(e) => setForm({ ...form, is_recurring: e.target.checked })}
            />
            <Label htmlFor="holiday-recurring">Recurring annually</Label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving || rangeError}>
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            {holiday ? 'Update Holiday' : 'Add Holiday'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
