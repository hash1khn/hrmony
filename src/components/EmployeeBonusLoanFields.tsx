'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { CreateEmployeeDto } from '@/types/employee.types';

type BonusItem = NonNullable<CreateEmployeeDto['bonuses']>[number];
type LoanItem = NonNullable<CreateEmployeeDto['loans']>[number];

export const AMOUNT_PATTERN = /^\d{1,10}(\.\d{1,2})?$/;

const MAX_BONUSES = 20;
const MAX_LOANS = 10;
const DEFAULT_BONUS_TYPE: BonusItem['type'] = 'bonus';
const DEFAULT_LOAN_TYPE = 'loan';
const BONUS_TYPES: BonusItem['type'][] = ['commission', 'bonus', 'arrear', 'retention', 'others'];

export type BonusRow = { type: BonusItem['type']; amount: string; month: string; year: string; description: string };
export type LoanRow = { loan_type: string; total_amount: string; monthly_deduction: string; notes: string };
export type BonusLoanForm = { bonuses: BonusRow[]; loans: LoanRow[] };

export const emptyBonusLoan = (): BonusLoanForm => ({ bonuses: [], loans: [] });

const blankBonus = (): BonusRow => ({ type: DEFAULT_BONUS_TYPE, amount: '', month: '', year: '', description: '' });
const blankLoan = (): LoanRow => ({ loan_type: DEFAULT_LOAN_TYPE, total_amount: '', monthly_deduction: '', notes: '' });

const isBlank = (...texts: string[]) => texts.every((t) => t.trim() === '');
const validMonth = (t: string) => /^\d{1,2}$/.test(t) && Number(t) >= 1 && Number(t) <= 12;
const validYear = (t: string) => /^\d{4}$/.test(t);

function bonusState(row: BonusRow): 'empty' | 'valid' | 'invalid' {
  const month = row.month.trim();
  const year = row.year.trim();
  if (row.type === DEFAULT_BONUS_TYPE && isBlank(row.amount, month, year, row.description)) return 'empty';
  if (!AMOUNT_PATTERN.test(row.amount.trim())) return 'invalid';
  if (month === '' && year === '') return 'valid';
  return validMonth(month) && validYear(year) ? 'valid' : 'invalid';
}

function loanState(row: LoanRow): 'empty' | 'valid' | 'invalid' {
  const loanType = row.loan_type.trim();
  if ((loanType === '' || loanType === DEFAULT_LOAN_TYPE) && isBlank(row.total_amount, row.monthly_deduction, row.notes)) {
    return 'empty';
  }
  const total = row.total_amount.trim();
  const monthly = row.monthly_deduction.trim();
  if (loanType === '' || !AMOUNT_PATTERN.test(total) || !AMOUNT_PATTERN.test(monthly)) return 'invalid';
  return Number(total) >= 1 && Number(monthly) >= 1 && Number(monthly) <= Number(total) ? 'valid' : 'invalid';
}

export function invalidBonusLoanRows(form: BonusLoanForm): boolean {
  return form.bonuses.some((r) => bonusState(r) === 'invalid') || form.loans.some((r) => loanState(r) === 'invalid');
}

export function toBonusLoanPayload(form: BonusLoanForm): Pick<CreateEmployeeDto, 'bonuses' | 'loans'> {
  const out: Pick<CreateEmployeeDto, 'bonuses' | 'loans'> = {};

  const bonuses = form.bonuses
    .filter((r) => bonusState(r) === 'valid')
    .map((r): BonusItem => {
      const item: BonusItem = { type: r.type, amount: Number(r.amount.trim()) };
      if (r.month.trim() !== '') {
        item.month = Number(r.month.trim());
        item.year = Number(r.year.trim());
      }
      if (r.description.trim() !== '') item.description = r.description.trim();
      return item;
    });
  if (bonuses.length > 0) out.bonuses = bonuses;

  const loans = form.loans
    .filter((r) => loanState(r) === 'valid')
    .map((r): LoanItem => {
      const item: LoanItem = {
        loan_type: r.loan_type.trim(),
        total_amount: Number(r.total_amount.trim()),
        monthly_deduction: Number(r.monthly_deduction.trim()),
      };
      if (r.notes.trim() !== '') item.notes = r.notes.trim();
      return item;
    });
  if (loans.length > 0) out.loans = loans;

  return out;
}

const replaceAt = <T,>(rows: T[], index: number, patch: Partial<T>) =>
  rows.map((row, i) => (i === index ? { ...row, ...patch } : row));

interface Props {
  value: BonusLoanForm;
  onChange: (next: BonusLoanForm) => void;
}

export default function EmployeeBonusLoanFields({ value, onChange }: Props) {
  const text = (label: string, current: string, onText: (v: string) => void, className = '', decimal = true) => (
    <Input
      aria-label={label}
      type="text"
      inputMode={decimal ? 'decimal' : undefined}
      className={className}
      placeholder={label.split(' ').slice(2).join(' ')}
      value={current}
      onChange={(e) => onText(e.target.value)}
    />
  );

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h4 className="text-sm font-medium">Bonuses</h4>
        <p className="text-sm text-muted-foreground">Month and year default to the hire month. Fill both or neither.</p>
        {value.bonuses.map((row, i) => {
          const n = i + 1;
          const set = (patch: Partial<BonusRow>) => onChange({ ...value, bonuses: replaceAt(value.bonuses, i, patch) });
          return (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <Select value={row.type} onValueChange={(v) => set({ type: v as BonusRow['type'] })}>
                <SelectTrigger aria-label={`Bonus ${n} type`} className="w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BONUS_TYPES.map((t) => (
                    <SelectItem key={t} value={t} className="capitalize">
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {text(`Bonus ${n} amount`, row.amount, (v) => set({ amount: v }), 'w-28')}
              {text(`Bonus ${n} month`, row.month, (v) => set({ month: v }), 'w-20', false)}
              {text(`Bonus ${n} year`, row.year, (v) => set({ year: v }), 'w-20', false)}
              {text(`Bonus ${n} description`, row.description, (v) => set({ description: v }), 'min-w-40 flex-1', false)}
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label={`Remove bonus ${n}`}
                onClick={() => onChange({ ...value, bonuses: value.bonuses.filter((_, j) => j !== i) })}
              >
                Remove
              </Button>
            </div>
          );
        })}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={value.bonuses.length >= MAX_BONUSES}
          onClick={() => onChange({ ...value, bonuses: [...value.bonuses, blankBonus()] })}
        >
          Add a bonus
        </Button>
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-medium">Loans</h4>
        <p className="text-sm text-muted-foreground">The monthly deduction cannot exceed the total.</p>
        {value.loans.map((row, i) => {
          const n = i + 1;
          const set = (patch: Partial<LoanRow>) => onChange({ ...value, loans: replaceAt(value.loans, i, patch) });
          return (
            <div key={i} className="flex flex-wrap items-center gap-2">
              {text(`Loan ${n} type`, row.loan_type, (v) => set({ loan_type: v }), 'w-32', false)}
              {text(`Loan ${n} total`, row.total_amount, (v) => set({ total_amount: v }), 'w-28')}
              {text(`Loan ${n} monthly deduction`, row.monthly_deduction, (v) => set({ monthly_deduction: v }), 'w-36')}
              {text(`Loan ${n} notes`, row.notes, (v) => set({ notes: v }), 'min-w-40 flex-1', false)}
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label={`Remove loan ${n}`}
                onClick={() => onChange({ ...value, loans: value.loans.filter((_, j) => j !== i) })}
              >
                Remove
              </Button>
            </div>
          );
        })}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={value.loans.length >= MAX_LOANS}
          onClick={() => onChange({ ...value, loans: [...value.loans, blankLoan()] })}
        >
          Add a loan
        </Button>
      </div>
    </div>
  );
}
