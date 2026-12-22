import type { TaxSlab } from '@/store/slices/organizationSlice';

/** Slabs saved before tables had a start month; the backend dates them this far back. */
export const UNDATED_TABLE = '2000-01-01';

const byIncome = (a: TaxSlab, b: TaxSlab) => Number(a.min_income) - Number(b.min_income);

export const tableStart = (slab: Pick<TaxSlab, 'effective_from'>) =>
  slab.effective_from?.slice(0, 10) ?? UNDATED_TABLE;

/** "July 2026" from "2026-07-01", read as a calendar date without time-zone shifts. */
export function startMonthLabel(date: string): string {
  const [year, month] = date.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export const tableTitle = (start: string) =>
  start === UNDATED_TABLE ? 'Original table (no start month)' : `From ${startMonthLabel(start)}`;

/** This month as YYYY-MM-01, in the browser's calendar. */
export const currentMonthStart = (now: Date = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;

export interface TaxTable {
  start: string;
  slabs: TaxSlab[];
  /** The table payroll uses for the current month. */
  current: boolean;
}

/** One table per start month, newest first. A month uses the newest table that has started. */
export function groupTaxTables(slabs: TaxSlab[], month: string = currentMonthStart()): TaxTable[] {
  const starts = [...new Set(slabs.map(tableStart))].sort().reverse();
  const inForce = starts.find((start) => start <= month);
  return starts.map((start) => ({
    start,
    slabs: slabs.filter((slab) => tableStart(slab) === start).sort(byIncome),
    current: start === inForce,
  }));
}

/** Checks one table: slabs of different start months never meet. */
export function hasOverlap(slabs: TaxSlab[]): boolean {
  const sorted = [...slabs].sort(byIncome);
  return sorted.some((slab, i) => {
    const next = sorted[i + 1];
    return !!next && (slab.max_income == null ? Infinity : Number(slab.max_income)) > Number(next.min_income);
  });
}

export function fixedAmountJumps(slabs: TaxSlab[]): { id: number; min: number; fixed: number; expected: number }[] {
  const sorted = [...slabs].sort(byIncome);
  const taxAt = (slab: TaxSlab, income: number) =>
    Number(slab.fixed_amount ?? 0) + (Number(slab.tax_rate) / 100) * (income - Number(slab.min_income));
  return sorted.flatMap((slab) => {
    const min = Number(slab.min_income);
    const covering = sorted.find((s) => min > Number(s.min_income) && (s.max_income == null || min <= Number(s.max_income)));
    const below = sorted.filter((s) => s.max_income != null && Number(s.max_income) <= min).at(-1);
    const expected = Math.round((covering ? taxAt(covering, min) : below ? taxAt(below, Number(below.max_income)) : 0) * 100) / 100;
    const fixed = Number(slab.fixed_amount ?? 0);
    return Math.abs(expected - fixed) >= 0.01 ? [{ id: slab.id, min, fixed, expected }] : [];
  });
}
