"use client";

import { useCallback, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  DEFAULT_RUNS_QUERY,
  fetchPayrollRuns,
  resetRunsQuery,
  setRunsQuery,
} from '@/store/slices/payrollSlice';
import type { PayrollRunStatus, PayrollRunsQuery } from '@/types/payroll.types';

const ALL = 'all';

const STATUS_OPTIONS: { value: PayrollRunStatus; label: string }[] = [
  { value: 'draft', label: 'Draft' },
  { value: 'in_review', label: 'In review' },
  { value: 'released', label: 'Released' },
  { value: 'paid', label: 'Paid' },
  { value: 'cancelled', label: 'Cancelled' },
];

const SORT_OPTIONS: { value: string; label: string; sort_by: PayrollRunsQuery['sort_by']; sort_order: PayrollRunsQuery['sort_order'] }[] = [
  { value: 'period:desc', label: 'Newest period first', sort_by: 'period', sort_order: 'desc' },
  { value: 'period:asc', label: 'Oldest period first', sort_by: 'period', sort_order: 'asc' },
  { value: 'created_at:desc', label: 'Recently created', sort_by: 'created_at', sort_order: 'desc' },
  { value: 'created_at:asc', label: 'Oldest created', sort_by: 'created_at', sort_order: 'asc' },
];

export function usePayrollRunsList() {
  const dispatch = useAppDispatch();
  const runs = useAppSelector((state) => state.payroll.runs) ?? [];
  const loading = useAppSelector((state) => state.payroll.runsLoading);
  const error = useAppSelector((state) => state.payroll.runsError);
  const pagination = useAppSelector((state) => state.payroll.runsPagination);
  const query = useAppSelector((state) => state.payroll.runsQuery);

  const isFiltered = query.status !== DEFAULT_RUNS_QUERY.status || query.year !== DEFAULT_RUNS_QUERY.year;
  const isCustomized =
    isFiltered ||
    query.sort_by !== DEFAULT_RUNS_QUERY.sort_by ||
    query.sort_order !== DEFAULT_RUNS_QUERY.sort_order;

  const update = useCallback(
    (partial: Partial<PayrollRunsQuery>) => {
      dispatch(setRunsQuery({ ...partial, page: partial.page ?? 1 }));
      dispatch(fetchPayrollRuns());
    },
    [dispatch],
  );

  const reset = useCallback(() => {
    dispatch(resetRunsQuery());
    dispatch(fetchPayrollRuns());
  }, [dispatch]);

  const retry = useCallback(() => {
    dispatch(fetchPayrollRuns());
  }, [dispatch]);

  const handledPastEnd = useRef<string | null>(null);
  useEffect(() => {
    if (loading) return;
    if (runs.length > 0) {
      handledPastEnd.current = null;
      return;
    }
    if (!pagination || pagination.page <= 1 || pagination.pages < 1) return;
    const key = `${pagination.page}/${pagination.pages}`;
    if (handledPastEnd.current === key) return;
    handledPastEnd.current = key;
    update({ page: pagination.pages });
  }, [loading, runs.length, pagination, update]);

  return { runs, loading, error, pagination, query, isFiltered, isCustomized, update, reset, retry };
}

export type PayrollRunsList = ReturnType<typeof usePayrollRunsList>;

export function hasRunsListMessage(list: PayrollRunsList) {
  return Boolean(list.error) || (list.runs.length === 0 && list.isFiltered);
}

export function PayrollRunsFilters({ list }: { list: PayrollRunsList }) {
  const { query, update, reset, isCustomized } = list;
  const currentYear = new Date().getFullYear();
  const years: number[] = [];
  for (let y = currentYear + 1; y >= 2020; y--) years.push(y);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Select
        value={query.status ?? ALL}
        onValueChange={(value) => update({ status: value === ALL ? undefined : (value as PayrollRunStatus) })}
      >
        <SelectTrigger className="w-[170px]" aria-label="Filter by status">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All statuses</SelectItem>
          {STATUS_OPTIONS.map((o) => (
            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={query.year ? String(query.year) : ALL}
        onValueChange={(value) => update({ year: value === ALL ? undefined : Number(value) })}
      >
        <SelectTrigger className="w-[140px]" aria-label="Filter by year">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All years</SelectItem>
          {years.map((y) => (
            <SelectItem key={y} value={String(y)}>{y}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={`${query.sort_by}:${query.sort_order}`}
        onValueChange={(value) => {
          const option = SORT_OPTIONS.find((o) => o.value === value);
          if (option) update({ sort_by: option.sort_by, sort_order: option.sort_order });
        }}
      >
        <SelectTrigger className="w-[200px]" aria-label="Sort runs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((o) => (
            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      {isCustomized && (
        <Button variant="ghost" size="sm" onClick={reset}>Reset</Button>
      )}
    </div>
  );
}

export function PayrollRunsPager({ list }: { list: PayrollRunsList }) {
  const { pagination, loading, error, update } = list;
  if (!pagination || pagination.pages <= 1 || error) return null;
  return (
    <div className="flex items-center justify-end gap-3">
      <Button variant="outline" size="sm" disabled={!pagination.hasPrev || loading} onClick={() => update({ page: pagination.page - 1 })}>
        Previous
      </Button>
      <span className="text-sm text-foreground/70">{`Page ${pagination.page} of ${pagination.pages} · ${pagination.total} runs`}</span>
      <Button variant="outline" size="sm" disabled={!pagination.hasNext || loading} onClick={() => update({ page: pagination.page + 1 })}>
        Next
      </Button>
    </div>
  );
}

export function PayrollRunsListMessage({ list }: { list: PayrollRunsList }) {
  if (!hasRunsListMessage(list)) return null;
  if (list.error) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground">
          <p className="font-medium text-lg">Could not load payroll runs.</p>
          <Button variant="outline" size="sm" onClick={list.retry}>Retry</Button>
        </CardContent>
      </Card>
    );
  }
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground">
        <p className="font-medium text-lg">No payroll runs match these filters</p>
        <Button variant="outline" size="sm" onClick={list.reset}>Reset</Button>
      </CardContent>
    </Card>
  );
}
