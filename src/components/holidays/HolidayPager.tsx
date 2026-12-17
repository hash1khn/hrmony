"use client";

import React from 'react';
import { Button } from '@/components/ui/button';

export const HOLIDAY_PAGE_SIZE = 100;

export function holidayTotalPages(total: number) {
  return Math.max(1, Math.ceil(total / HOLIDAY_PAGE_SIZE));
}

export function pageAfterDelete(page: number, rowCount: number) {
  return rowCount === 1 && page > 1 ? page - 1 : page;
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
