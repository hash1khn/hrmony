import type { Employee, UpdateEmployeeDto } from '@/types/employee.types';
import type { EmploymentStatus, EmploymentType, WorkModel } from '@/constants/employee.constant';
import type { WorkProvince } from '@/constants/statutory.constant';
import type { ManagerOption } from './ManagerPicker';

/** Everything the Edit Employee dialog can change, as form strings. */
export interface EmployeeEditForm {
  first_name: string;
  last_name: string;
  phone: string;
  date_of_birth: string;
  cnic: string;
  gender: string;
  address: string;
  department_id: string;
  position: string;
  hire_date: string;
  salary: string;
  manager: ManagerOption | null;
  ismanager: boolean;
  employment_status: string;
  employment_type: string;
  work_model: string;
  linkedin_url: string;
  twitter_url: string;
  instagram_url: string;
  leaving_date: string;
  work_province: string;
  eobi_enrolled: boolean;
  eobi_number: string;
  social_security_enrolled: boolean;
  social_security_number: string;
}

export type EmployeeEditErrors = Partial<Record<keyof EmployeeEditForm, string>>;

export const CNIC_PATTERN = /^\d{5}-\d{7}-\d$/;
const DATE_PATTERN = /^(19|20)\d{2}-\d{2}-\d{2}$/;
const NAME_MAX = 100;
const PHONE_MAX = 20;
const STATUTORY_NUMBER_MAX = 30;

export function formFromEmployee(employee: Employee): EmployeeEditForm {
  return {
    first_name: employee.first_name ?? '',
    last_name: employee.last_name ?? '',
    phone: employee.phone ?? '',
    date_of_birth: employee.dob ?? '',
    cnic: employee.cnic ?? '',
    gender: employee.gender ?? '',
    address: employee.address ?? '',
    department_id: employee.department_id ? String(employee.department_id) : '',
    position: employee.position ?? '',
    hire_date: employee.hireDate ?? '',
    salary: employee.salary !== undefined && employee.salary !== null ? String(employee.salary) : '',
    manager: employee.manager_id
      ? { id: employee.manager_id, name: employee.manager || `Employee #${employee.manager_id}` }
      : null,
    ismanager: Boolean(employee.ismanager),
    employment_status: employee.employment_status ?? '',
    employment_type: employee.employment_type ?? '',
    work_model: employee.work_model ?? '',
    linkedin_url: employee.linkedin_url ?? '',
    twitter_url: employee.twitter_url ?? '',
    instagram_url: employee.instagram_url ?? '',
    leaving_date: employee.leaving_date ?? '',
    work_province: employee.work_province ?? '',
    eobi_enrolled: Boolean(employee.eobi_enrolled),
    eobi_number: employee.eobi_number ?? '',
    social_security_enrolled: Boolean(employee.social_security_enrolled),
    social_security_number: employee.social_security_number ?? '',
  };
}

/** Today's calendar date in the browser, as YYYY-MM-DD. */
export function localToday(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const changed = (a: string, b: string) => a.trim() !== b.trim();

/**
 * Validates the form and builds the update body from the fields that changed.
 * A cleared optional field is sent as null (or blank where the API clears on
 * blank), so HR can remove a value instead of it being silently kept.
 */
export function buildEmployeeUpdate(
  initial: EmployeeEditForm,
  form: EmployeeEditForm,
  today: string = localToday(),
): { data: UpdateEmployeeDto; errors: EmployeeEditErrors } {
  const data: UpdateEmployeeDto = {};
  const errors: EmployeeEditErrors = {};

  for (const key of ['first_name', 'last_name'] as const) {
    const value = form[key].trim();
    if (!value) errors[key] = 'Required';
    else if (value.length > NAME_MAX) errors[key] = `At most ${NAME_MAX} characters`;
    else if (changed(initial[key], form[key])) data[key] = value;
  }

  if (changed(initial.phone, form.phone)) {
    const phone = form.phone.trim();
    if (phone.length > PHONE_MAX) errors.phone = `At most ${PHONE_MAX} characters`;
    else data.phone = phone || null;
  }

  if (form.date_of_birth !== initial.date_of_birth) {
    if (!form.date_of_birth) data.date_of_birth = null;
    else if (!DATE_PATTERN.test(form.date_of_birth)) errors.date_of_birth = 'Enter a date from 1900 onwards';
    else if (form.date_of_birth > today) errors.date_of_birth = 'Cannot be in the future';
    else data.date_of_birth = form.date_of_birth;
  }

  if (changed(initial.cnic, form.cnic)) {
    const cnic = form.cnic.trim();
    if (!cnic) errors.cnic = 'A saved CNIC can be corrected but not removed';
    else if (!CNIC_PATTERN.test(cnic)) errors.cnic = 'Use the format 00000-0000000-0';
    else data.cnic = cnic;
  }

  // The API clears these on a blank string.
  for (const key of ['gender', 'address', 'linkedin_url', 'twitter_url', 'instagram_url'] as const) {
    if (changed(initial[key], form[key])) data[key] = form[key].trim();
  }

  if (form.department_id !== initial.department_id) {
    data.department_id = form.department_id ? Number(form.department_id) : null;
  }

  if (changed(initial.position, form.position)) {
    const position = form.position.trim();
    if (position.length > NAME_MAX) errors.position = `At most ${NAME_MAX} characters`;
    else data.position = position || null;
  }

  if (form.hire_date !== initial.hire_date) {
    if (!form.hire_date) data.hire_date = null;
    else if (!DATE_PATTERN.test(form.hire_date)) errors.hire_date = 'Enter a date between 1900 and 2099';
    else data.hire_date = form.hire_date;
  }

  if (form.leaving_date !== initial.leaving_date) {
    if (!form.leaving_date) data.leaving_date = null;
    else if (!DATE_PATTERN.test(form.leaving_date)) errors.leaving_date = 'Enter a date between 1900 and 2099';
    else if (form.hire_date && form.leaving_date < form.hire_date) errors.leaving_date = 'Cannot be before the hire date';
    else data.leaving_date = form.leaving_date;
  }

  if (form.work_province !== initial.work_province) {
    data.work_province = (form.work_province || null) as WorkProvince | null;
  }
  // Payroll picks the rates by province, so enrolment does nothing without one.
  const statutoryChanged = (['work_province', 'eobi_enrolled', 'social_security_enrolled'] as const).some(
    (key) => form[key] !== initial[key],
  );
  if (statutoryChanged && (form.eobi_enrolled || form.social_security_enrolled) && !form.work_province) {
    errors.work_province = 'Needed for EOBI and social security';
  }
  for (const key of ['eobi_enrolled', 'social_security_enrolled'] as const) {
    if (form[key] !== initial[key]) data[key] = form[key];
  }
  for (const key of ['eobi_number', 'social_security_number'] as const) {
    if (!changed(initial[key], form[key])) continue;
    const value = form[key].trim();
    if (value.length > STATUTORY_NUMBER_MAX) errors[key] = `At most ${STATUTORY_NUMBER_MAX} characters`;
    else data[key] = value || null;
  }

  if (changed(initial.salary, form.salary)) {
    const salary = Number(form.salary);
    if (form.salary.trim() === '') errors.salary = 'Salary cannot be cleared';
    else if (!Number.isFinite(salary) || salary < 0) errors.salary = 'Enter an amount of 0 or more';
    else data.salary = Math.round(salary * 100) / 100;
  }

  if ((form.manager?.id ?? null) !== (initial.manager?.id ?? null)) {
    data.manager_id = form.manager?.id ?? null;
  }

  if (form.ismanager !== initial.ismanager) data.ismanager = form.ismanager;

  if (form.employment_status && form.employment_status !== initial.employment_status) {
    data.employment_status = form.employment_status as EmploymentStatus;
  }
  if (form.employment_type && form.employment_type !== initial.employment_type) {
    data.employment_type = form.employment_type as EmploymentType;
  }
  if (form.work_model && form.work_model !== initial.work_model) {
    data.work_model = form.work_model as WorkModel;
  }

  return { data, errors };
}
