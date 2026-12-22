// Values must match the backend's STATUTORY_SCHEME and WORK_PROVINCE enums.
export type StatutoryScheme = 'eobi' | 'social_security';
export type WorkProvince = 'punjab' | 'sindh' | 'khyber_pakhtunkhwa' | 'balochistan' | 'islamabad';

/** Usual percentages, offered as a starting point. The wage limit differs by province and year, so it is never guessed. */
export const SCHEME_OPTIONS: { value: StatutoryScheme; label: string; employeeRate: number; employerRate: number }[] = [
  { value: 'eobi', label: 'EOBI', employeeRate: 1, employerRate: 5 },
  { value: 'social_security', label: 'Social security', employeeRate: 0, employerRate: 6 },
];

export const PROVINCE_OPTIONS: { value: WorkProvince; label: string }[] = [
  { value: 'punjab', label: 'Punjab' },
  { value: 'sindh', label: 'Sindh' },
  { value: 'khyber_pakhtunkhwa', label: 'Khyber Pakhtunkhwa' },
  { value: 'balochistan', label: 'Balochistan' },
  { value: 'islamabad', label: 'Islamabad' },
];

export const schemeLabel = (value: string) => SCHEME_OPTIONS.find((o) => o.value === value)?.label ?? value;
export const provinceLabel = (value: string) => PROVINCE_OPTIONS.find((o) => o.value === value)?.label ?? value;
