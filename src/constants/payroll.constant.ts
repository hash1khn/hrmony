import type { BonusType, UpsertPackageDto } from '@/types/payroll.types';

export type PackageKey = keyof UpsertPackageDto;

export const AMOUNT_PATTERN = /^\d{1,10}(\.\d{1,2})?$/;

export const PACKAGE_FIELD_LABELS: Record<PackageKey, string> = {
  medical_insurance_amount: 'Monthly Medical Allowance (PKR)',
  medical_insurance_limit: 'Medical Insurance Limit (PKR)',
  opd_amount: 'Monthly OPD Allowance (PKR)',
  opd_balance: 'OPD Balance (PKR)',
};

export const PACKAGE_FIELDS = (Object.keys(PACKAGE_FIELD_LABELS) as PackageKey[]).map((key) => ({
  key,
  label: PACKAGE_FIELD_LABELS[key],
}));

export const BONUS_TYPE_LABELS: Record<BonusType, string> = {
  bonus: 'Bonus',
  commission: 'Commission',
  arrear: 'Arrear',
  retention: 'Retention',
  others: 'Other',
};
