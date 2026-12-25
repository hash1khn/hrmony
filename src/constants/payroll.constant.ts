import type { UpsertPackageDto } from '@/types/payroll.types';

export type PackageKey = keyof UpsertPackageDto;

export const AMOUNT_PATTERN = /^\d{1,10}(\.\d{1,2})?$/;

export const PACKAGE_FIELD_LABELS: Record<PackageKey, string> = {
  medical_insurance_amount: 'Medical Insurance Amount (PKR)',
  medical_insurance_limit: 'Medical Insurance Limit (PKR)',
  opd_amount: 'OPD Amount (PKR)',
  opd_balance: 'OPD Balance (PKR)',
};

export const PACKAGE_FIELDS = (Object.keys(PACKAGE_FIELD_LABELS) as PackageKey[]).map((key) => ({
  key,
  label: PACKAGE_FIELD_LABELS[key],
}));
