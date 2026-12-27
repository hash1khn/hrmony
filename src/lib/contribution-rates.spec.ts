import { describe, expect, it } from 'vitest';
import { EMPTY_RATE, parseRateForm, type RateForm } from './contribution-rates';

const form: RateForm = { scheme: 'eobi', province: 'punjab', month: '2026-07', wageCeiling: '40000', employeeRate: '1', employerRate: '5' };

describe('parseRateForm', () => {
  it('builds the request', () => {
    expect(parseRateForm(form).data).toEqual({
      scheme: 'eobi', province: 'punjab', effective_from: '2026-07-01', wage_ceiling: 40000, employee_rate: 1, employer_rate: 5,
    });
  });

  it('asks for everything that is missing', () => {
    const { data, errors } = parseRateForm(EMPTY_RATE);
    expect(data).toBeNull();
    expect(Object.values(errors).every(Boolean)).toBe(true);
  });

  it.each([
    ['wageCeiling', '0'], ['wageCeiling', '-5'], ['wageCeiling', '1.234'], ['employeeRate', '101'], ['employerRate', 'abc'], ['month', '2026-13'], ['month', 'July'],
  ])('refuses %s = %s', (key, value) => {
    const { data, errors } = parseRateForm({ ...form, [key]: value });
    expect(data).toBeNull();
    expect(errors[key as keyof RateForm]).toBeTruthy();
  });

  it('will not silently replace a saved rate, and accepts another month', () => {
    const existing = [{ scheme: 'eobi' as const, province: 'punjab' as const, effective_from: '2026-07-01' }];
    expect(parseRateForm(form, existing).errors.month).toContain('already starts');
    expect(parseRateForm({ ...form, month: '2027-01' }, existing).data).not.toBeNull();
    expect(parseRateForm({ ...form, province: 'sindh' }, existing).data).not.toBeNull();
  });
});
