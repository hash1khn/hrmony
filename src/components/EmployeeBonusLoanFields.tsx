'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AMOUNT_PATTERN } from '@/constants/payroll.constant';
import type { CreateEmployeeDto } from '@/types/employee.types';

type BonusItem = NonNullable<CreateEmployeeDto['bonuses']>[number];
type LoanItem = NonNullable<CreateEmployeeDto['loans']>[number];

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
const validYear = (t: string) => /^\d{4}$/.test(t) && Number(t) >= 1900 && Number(t) <= 2099;

type RowCheck = { state: 'empty' | 'valid' | 'invalid'; problem?: string };

const EMPTY: RowCheck = { state: 'empty' };
const VALID: RowCheck = { state: 'valid' };
const invalid = (problem: string): RowCheck => ({ state: 'invalid', problem });

function checkBonus(row: BonusRow): RowCheck {
  const month = row.month.trim();
  const year = row.year.trim();
  if (row.type === DEFAULT_BONUS_TYPE && isBlank(row.amount, month, year, row.description)) return EMPTY;
  if (!AMOUNT_PATTERN.test(row.amount.trim())) return invalid('enter an amount of 0 or more with up to 2 decimals.');
  if (month === '' && year === '') return VALID;
  return validMonth(month) && validYear(year)
    ? VALID
    : invalid('month must be 1 to 12 and year 4 digits, both or neither.');
}

function checkLoan(row: LoanRow): RowCheck {
  const loanType = row.loan_type.trim();
  if ((loanType === '' || loanType === DEFAULT_LOAN_TYPE) && isBlank(row.total_amount, row.monthly_deduction, row.notes)) {
    return EMPTY;
  }
  const total = row.total_amount.trim();
  const monthly = row.monthly_deduction.trim();
  if (loanType === '') return invalid('enter a loan type.');
  if (!AMOUNT_PATTERN.test(total) || !AMOUNT_PATTERN.test(monthly) || Number(total) < 1 || Number(monthly) < 1) {
    return invalid('total and monthly deduction must be at least 1 with up to 2 decimals.');
  }
  return Number(monthly) <= Number(total) ? VALID : invalid('the monthly deduction cannot exceed the total.');
}

const bonusState = (row: BonusRow) => checkBonus(row).state;
const loanState = (row: LoanRow) => checkLoan(row).state;

const bonusKey = (row: BonusRow, hireDate: string) => {
  const month = row.month.trim();
  if (month !== '') return `${row.type}|${Number(month)}|${Number(row.year.trim())}`;
  const match = /^(\d{4})-(\d{2})/.exec(hireDate.trim());
  const [year, hireMonth] = match
    ? [Number(match[1]), Number(match[2])]
    : [new Date().getUTCFullYear(), new Date().getUTCMonth() + 1];
  return `${row.type}|${hireMonth}|${year}`;
};

export function firstBonusLoanProblem(form: BonusLoanForm, hireDate: string): string | null {
  const seen = new Map<string, number>();
  for (let i = 0; i < form.bonuses.length; i++) {
    const row = form.bonuses[i];
    const { state, problem } = checkBonus(row);
    if (state === 'invalid') return `Bonus ${i + 1}: ${problem}`;
    if (state === 'empty') continue;
    const key = bonusKey(row, hireDate);
    const first = seen.get(key);
    if (first !== undefined) return `Bonus ${i + 1} repeats the type and month of bonus ${first}.`;
    seen.set(key, i + 1);
  }
  for (let i = 0; i < form.loans.length; i++) {
    const { state, problem } = checkLoan(form.loans[i]);
    if (state === 'invalid') return `Loan ${i + 1}: ${problem}`;
  }
  return null;
}

export function invalidBonusLoanRows(form: BonusLoanForm, hireDate: string): boolean {
  return firstBonusLoanProblem(form, hireDate) !== null;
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
  const text = (
    label: string,
    current: string,
    onText: (v: string) => void,
    className = '',
    inputMode?: 'decimal' | 'numeric',
  ) => (
    <Input
      aria-label={label}
      type="text"
      inputMode={inputMode}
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
        <p className="text-sm text-muted-foreground">Amounts are in PKR. Month and year default to the hire month. Fill both or neither.</p>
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
              {text(`Bonus ${n} amount`, row.amount, (v) => set({ amount: v }), 'w-28', 'decimal')}
              {text(`Bonus ${n} month`, row.month, (v) => set({ month: v }), 'w-20', 'numeric')}
              {text(`Bonus ${n} year`, row.year, (v) => set({ year: v }), 'w-20', 'numeric')}
              {text(`Bonus ${n} description`, row.description, (v) => set({ description: v }), 'min-w-40 flex-1')}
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
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={value.bonuses.length >= MAX_BONUSES}
            onClick={() => onChange({ ...value, bonuses: [...value.bonuses, blankBonus()] })}
          >
            Add a bonus
          </Button>
          {value.bonuses.length >= MAX_BONUSES && (
            <span className="text-sm text-muted-foreground">Maximum {MAX_BONUSES} bonuses.</span>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-medium">Loans</h4>
        <p className="text-sm text-muted-foreground">Amounts are in PKR. The monthly deduction cannot exceed the total.</p>
        {value.loans.map((row, i) => {
          const n = i + 1;
          const set = (patch: Partial<LoanRow>) => onChange({ ...value, loans: replaceAt(value.loans, i, patch) });
          return (
            <div key={i} className="flex flex-wrap items-center gap-2">
              {text(`Loan ${n} type`, row.loan_type, (v) => set({ loan_type: v }), 'w-32')}
              {text(`Loan ${n} total`, row.total_amount, (v) => set({ total_amount: v }), 'w-28', 'decimal')}
              {text(`Loan ${n} monthly deduction`, row.monthly_deduction, (v) => set({ monthly_deduction: v }), 'w-36', 'decimal')}
              {text(`Loan ${n} notes`, row.notes, (v) => set({ notes: v }), 'min-w-40 flex-1')}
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
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={value.loans.length >= MAX_LOANS}
            onClick={() => onChange({ ...value, loans: [...value.loans, blankLoan()] })}
          >
            Add a loan
          </Button>
          {value.loans.length >= MAX_LOANS && (
            <span className="text-sm text-muted-foreground">Maximum {MAX_LOANS} loans.</span>
          )}
        </div>
      </div>
    </div>
  );
}
