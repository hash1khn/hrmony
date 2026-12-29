import type { StatutoryScheme, WorkProvince } from '@/constants/statutory.constant';
import type { ContributionRate, SaveContributionRateDto } from '@/types/payroll.types';

export interface RateForm {
  scheme: StatutoryScheme | '';
  province: WorkProvince | '';
  /** YYYY-MM */
  month: string;
  wageCeiling: string;
  employeeRate: string;
  employerRate: string;
}

export type RateFormErrors = Partial<Record<keyof RateForm, string>>;

export const EMPTY_RATE: RateForm = { scheme: '', province: '', month: '', wageCeiling: '', employeeRate: '', employerRate: '' };

export const MONTH_PATTERN = /^20\d{2}-(0[1-9]|1[0-2])$/;
export const MONTH_MESSAGE = 'Enter a month as YYYY-MM';
const MAX_WAGE = 99999999.99;
const TWO_DECIMALS = /^\d+(\.\d{1,2})?$/;

const amountError = (value: string, min: number, max: number, message: string) => {
  const text = value.trim();
  if (text === '') return 'Required';
  return TWO_DECIMALS.test(text) && Number(text) >= min && Number(text) <= max ? undefined : message;
};

/** `existing` is given when adding, so a new rate cannot silently replace a saved one. */
export function parseRateForm(
  form: RateForm,
  existing: Pick<ContributionRate, 'scheme' | 'province' | 'effective_from'>[] = [],
): { data: SaveContributionRateDto | null; errors: RateFormErrors } {
  const percent = 'Enter 0 to 100, with at most 2 decimals';
  const start = `${form.month}-01`;
  const duplicate = existing.some(
    (rate) => rate.scheme === form.scheme && rate.province === form.province && rate.effective_from === start,
  );
  const errors: RateFormErrors = {
    scheme: form.scheme ? undefined : 'Required',
    province: form.province ? undefined : 'Required',
    month: !MONTH_PATTERN.test(form.month)
      ? MONTH_MESSAGE
      : duplicate
        ? 'A rate already starts this month. Edit that one instead.'
        : undefined,
    wageCeiling: amountError(form.wageCeiling, 1, MAX_WAGE, 'Enter an amount of 1 or more, with at most 2 decimals'),
    employeeRate: amountError(form.employeeRate, 0, 100, percent),
    employerRate: amountError(form.employerRate, 0, 100, percent),
  };
  if (!form.scheme || !form.province || Object.values(errors).some(Boolean)) return { data: null, errors };
  return {
    data: {
      scheme: form.scheme,
      province: form.province,
      effective_from: start,
      wage_ceiling: Number(form.wageCeiling),
      employee_rate: Number(form.employeeRate),
      employer_rate: Number(form.employerRate),
    },
    errors: {},
  };
}
