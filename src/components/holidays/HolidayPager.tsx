"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchHolidays, deleteHoliday } from '@/store/slices/organizationSlice';

export const HOLIDAY_PAGE_SIZE = 100;

export function holidayTotalPages(total: number) {
  return Math.max(1, Math.ceil(total / HOLIDAY_PAGE_SIZE));
}

export function pageAfterDelete(page: number, rowCount: number) {
  return rowCount === 1 && page > 1 ? page - 1 : page;
}

/** Pass enabled=false when the holidays module is off, so no request is made */
export function useHolidayPage(enabled = true) {
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const { holidays, holidaysError } = useAppSelector((s) => s.organization);
  const [page, setPage] = React.useState(1);

  React.useEffect(() => {
    if (enabled) dispatch(fetchHolidays({ page, limit: HOLIDAY_PAGE_SIZE }));
  }, [dispatch, page, enabled]);

  React.useEffect(() => {
    if (holidaysError) {
      toast({ title: 'Holiday list not refreshed', description: 'Reload the page to see every day.', variant: 'destructive' });
    }
  }, [holidaysError, toast]);

  const removeHoliday = async (id: number) => {
    const result = await dispatch(deleteHoliday(id));
    if (deleteHoliday.rejected.match(result)) throw new Error(result.payload as string);
    const next = pageAfterDelete(page, holidays.length);
    if (next !== page) setPage(next);
    else await dispatch(fetchHolidays({ page, limit: HOLIDAY_PAGE_SIZE }));
  };

  return { page, setPage, removeHoliday };
}

interface HolidayPagerProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function HolidayPager({ page, totalPages, onPageChange }: HolidayPagerProps) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-end gap-3 pt-4">
      <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        Previous
      </Button>
      <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
      <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        Next
      </Button>
    </div>
  );
}
