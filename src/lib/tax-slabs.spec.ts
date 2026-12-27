import { describe, expect, it } from 'vitest';
import type { TaxSlab } from '@/store/slices/organizationSlice';
import { UNDATED_TABLE, currentMonthStart, fixedAmountJumps, groupTaxTables, hasOverlap, startMonthLabel, tableTitle } from './tax-slabs';

const slab = (id: number, min: number, max: number | null, rate: number, fixed = 0, from?: string): TaxSlab => ({
  id, min_income: min, max_income: max, tax_rate: rate, fixed_amount: fixed, effective_from: from,
});

const slabs = [
  slab(1, 600000, null, 5, 0, '2000-01-01T00:00:00.000Z'),
  slab(2, 0, 600000, 0, 0),
  slab(3, 600000, null, 1, 0, '2026-07-01T00:00:00.000Z'),
  slab(4, 0, 600000, 0, 0, '2026-07-01T00:00:00.000Z'),
];

describe('groupTaxTables', () => {
  it('keeps each start month apart, newest first, with slabs in income order', () => {
    const tables = groupTaxTables(slabs, '2026-12-01');
    expect(tables.map((t) => [t.start, t.slabs.map((s) => s.id), t.current])).toEqual([
      ['2026-07-01', [4, 3], true],
      [UNDATED_TABLE, [2, 1], false],
    ]);
    // Together these would overlap; apart they do not.
    expect(tables.some((t) => hasOverlap(t.slabs))).toBe(false);
  });

  it('keeps the old table in use until the new one starts', () => {
    const inUse = (month: string) => groupTaxTables(slabs, month).find((t) => t.current)?.start;
    expect(inUse('2026-06-01')).toBe(UNDATED_TABLE);
    expect(inUse('2026-07-01')).toBe('2026-07-01');
    expect(groupTaxTables(slabs.slice(2), '2026-06-01').some((t) => t.current)).toBe(false);
  });
});

it('labels months without shifting them', () => {
  expect(startMonthLabel('2026-07-01')).toBe('July 2026');
  expect(tableTitle(UNDATED_TABLE)).toBe('Original table (no start month)');
  expect(currentMonthStart(new Date(2026, 0, 31))).toBe('2026-01-01');
});

it('reports overlaps and jumps inside one table', () => {
  expect(hasOverlap([slab(1, 0, null, 0), slab(2, 600000, null, 1)])).toBe(true);
  expect(fixedAmountJumps([slab(1, 600000, 1200000, 1), slab(2, 1200000, null, 11, 0)])).toEqual([
    { id: 2, min: 1200000, fixed: 0, expected: 6000 },
  ]);
});
