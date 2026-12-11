'use client';

import React, { useEffect, useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiClient } from '@/lib/api';
import type { Allowance } from '@/types/payroll.types';

type PackageKey = 'medical_insurance_amount' | 'medical_insurance_limit' | 'opd_amount' | 'opd_balance';

export type EmployeeAddonsForm = {
  allowances: Record<number, string>;
  package: Record<PackageKey, string>;
};

const PACKAGE_FIELDS: { key: PackageKey; label: string }[] = [
  { key: 'medical_insurance_amount', label: 'Medical insurance amount' },
  { key: 'medical_insurance_limit', label: 'Medical insurance limit' },
  { key: 'opd_amount', label: 'OPD amount' },
  { key: 'opd_balance', label: 'OPD balance' },
];

export function emptyEmployeeAddons(): EmployeeAddonsForm {
  return {
    allowances: {},
    package: {
      medical_insurance_amount: '',
      medical_insurance_limit: '',
      opd_amount: '',
      opd_balance: '',
    },
  };
}

export function toCreateEmployeeAddons(form: EmployeeAddonsForm): {
  allowances?: Array<{ allowance_id: number; amount?: number }>;
  package?: Partial<Record<PackageKey, number>>;
} {
  const out: {
    allowances?: Array<{ allowance_id: number; amount?: number }>;
    package?: Partial<Record<PackageKey, number>>;
  } = {};

  const allowances = Object.entries(form.allowances).map(([id, raw]) => {
    const item: { allowance_id: number; amount?: number } = { allowance_id: Number(id) };
    const text = raw.trim();
    if (text !== '' && !Number.isNaN(Number(text))) item.amount = Number(text);
    return item;
  });
  if (allowances.length > 0) out.allowances = allowances;

  const pkg: Partial<Record<PackageKey, number>> = {};
  PACKAGE_FIELDS.forEach(({ key }) => {
    const text = form.package[key].trim();
    if (text !== '' && !Number.isNaN(Number(text))) pkg[key] = Number(text);
  });
  if (Object.keys(pkg).length > 0) out.package = pkg;

  return out;
}

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

export function invalidAddonAmounts(form: EmployeeAddonsForm): boolean {
  const texts = [...Object.values(form.allowances), ...PACKAGE_FIELDS.map(({ key }) => form.package[key])];
  return texts.some((raw) => raw.trim() !== '' && !AMOUNT_PATTERN.test(raw.trim()));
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

  useEffect(() => {
    let active = true;
    apiClient
      .getOrgAllowances({ is_active: true, limit: 100 })
      .then((r) => {
        if (!active) return;
        setAllowances(r?.data?.items ?? []);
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
              <div key={a.id} className="flex items-center gap-3">
                <Checkbox
                  id={`addon-allowance-${a.id}`}
                  checked={checked}
                  onCheckedChange={(c) => toggle(a.id, c === true)}
                />
                <Label htmlFor={`addon-allowance-${a.id}`} className="flex-1 font-normal">
                  {a.name} <span className="text-muted-foreground">({a.amount})</span>
                </Label>
                {checked && (
                  <Input
                    id={`addon-allowance-amount-${a.id}`}
                    aria-label={`${a.name} override amount`}
                    type="text"
                    inputMode="decimal"
                    className="w-32"
                    placeholder={String(a.amount)}
                    value={value.allowances[a.id]}
                    onChange={(e) =>
                      onChange({ ...value, allowances: { ...value.allowances, [a.id]: e.target.value } })
                    }
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
      {showPackage && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Package</h4>
          <div className="grid grid-cols-2 gap-4">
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
    </div>
  );
}
