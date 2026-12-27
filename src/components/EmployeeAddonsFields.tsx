'use client';

import React, { useEffect, useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiClient } from '@/lib/api';
import { PayComponentLabel } from '@/components/payroll/PayComponentLabel';
import { CUSTOM_AMOUNT_HINT } from '@/lib/pay-components';
import { AMOUNT_PATTERN, PACKAGE_FIELDS, type PackageKey } from '@/constants/payroll.constant';
import type { Allowance } from '@/types/payroll.types';
import type { CreateEmployeeDto } from '@/types/employee.types';
import EmployeeBonusLoanFields, {
  emptyBonusLoan,
  invalidBonusLoanRows,
  toBonusLoanPayload,
  type BonusLoanForm,
} from '@/components/EmployeeBonusLoanFields';

type CreateEmployeeAddons = Pick<CreateEmployeeDto, 'allowances' | 'package' | 'bonuses' | 'loans'>;
type AllowancePick = NonNullable<CreateEmployeeDto['allowances']>[number];

export type EmployeeAddonsForm = BonusLoanForm & {
  allowances: Record<number, string>;
  package: Record<PackageKey, string>;
};

export function emptyEmployeeAddons(): EmployeeAddonsForm {
  return {
    ...emptyBonusLoan(),
    allowances: {},
    package: Object.fromEntries(PACKAGE_FIELDS.map(({ key }) => [key, ''])) as Record<PackageKey, string>,
  };
}

export function toCreateEmployeeAddons(form: EmployeeAddonsForm): CreateEmployeeAddons {
  const out: CreateEmployeeAddons = {};

  const allowances = Object.entries(form.allowances).map(([id, raw]) => {
    const item: AllowancePick = { allowance_id: Number(id) };
    const text = raw.trim();
    if (AMOUNT_PATTERN.test(text)) item.amount = Number(text);
    return item;
  });
  if (allowances.length > 0) out.allowances = allowances;

  const pkg: Partial<Record<PackageKey, number>> = {};
  PACKAGE_FIELDS.forEach(({ key }) => {
    const text = form.package[key].trim();
    if (AMOUNT_PATTERN.test(text)) pkg[key] = Number(text);
  });
  if (Object.keys(pkg).length > 0) out.package = pkg;

  return { ...out, ...toBonusLoanPayload(form) };
}

export function invalidAddonAmounts(form: EmployeeAddonsForm, hireDate: string): boolean {
  const texts = [...Object.values(form.allowances), ...PACKAGE_FIELDS.map(({ key }) => form.package[key])];
  return texts.some((raw) => raw.trim() !== '' && !AMOUNT_PATTERN.test(raw.trim())) || invalidBonusLoanRows(form, hireDate);
}

interface Props {
  value: EmployeeAddonsForm;
  onChange: (next: EmployeeAddonsForm) => void;
  showPackage: boolean;
}

export default function EmployeeAddonsFields({ value, onChange, showPackage }: Props) {
  const [allowances, setAllowances] = useState<Allowance[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [truncated, setTruncated] = useState(false);

  useEffect(() => {
    let active = true;
    apiClient
      .getOrgAllowances({ is_active: true, limit: 100 })
      .then((r) => {
        if (!active) return;
        const items = r?.data?.items ?? [];
        setAllowances(items);
        setTruncated((r?.data?.pagination?.total ?? 0) > items.length);
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggle = (id: number, checked: boolean) => {
    const next = { ...value.allowances };
    if (checked) next[id] = next[id] ?? '';
    else delete next[id];
    onChange({ ...value, allowances: next });
  };

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold">Add-ons</h3>
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading allowances...</p>
      ) : failed ? (
        <p className="text-sm text-destructive">Could not load allowances.</p>
      ) : allowances.length === 0 ? (
        <p className="text-sm text-muted-foreground">No active allowances. Add them in Payroll Settings.</p>
      ) : (
        <div className="space-y-2">
          {allowances.map((a) => {
            const checked = a.id in value.allowances;
            return (
              <div key={a.id} className="flex flex-wrap items-center gap-3">
                <Checkbox
                  id={`addon-allowance-${a.id}`}
                  checked={checked}
                  onCheckedChange={(c) => toggle(a.id, c === true)}
                />
                <Label htmlFor={`addon-allowance-${a.id}`} className="flex-1 font-normal">
                  <PayComponentLabel component={a} />
                </Label>
                {checked && (
                  <Input
                    id={`addon-allowance-amount-${a.id}`}
                    aria-label={`${a.name} override amount`}
                    type="text"
                    inputMode="decimal"
                    className="w-32"
                    placeholder="Custom PKR"
                    value={value.allowances[a.id]}
                    onChange={(e) =>
                      onChange({ ...value, allowances: { ...value.allowances, [a.id]: e.target.value } })
                    }
                  />
                )}
                {checked && a.percentage != null && (
                  <p className="basis-full pl-7 text-xs text-muted-foreground">
                    {CUSTOM_AMOUNT_HINT}
                  </p>
                )}
              </div>
            );
          })}
          {truncated && <p className="text-sm text-muted-foreground">Showing the first 100 active allowances.</p>}
        </div>
      )}
      {showPackage && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Package</h4>
          <p className="text-sm text-muted-foreground">If you fill any package field, the blank ones are saved as 0.</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {PACKAGE_FIELDS.map(({ key, label }) => (
              <div key={key} className="space-y-2">
                <Label htmlFor={`addon-package-${key}`}>{label}</Label>
                <Input
                  id={`addon-package-${key}`}
                  type="text"
                  inputMode="decimal"
                  value={value.package[key]}
                  onChange={(e) =>
                    onChange({ ...value, package: { ...value.package, [key]: e.target.value } })
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}
      <EmployeeBonusLoanFields value={value} onChange={(next) => onChange({ ...value, ...next })} />
    </div>
  );
}
