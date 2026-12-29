import { describe, expect, it } from 'vitest';
import type { Employee } from '@/types/employee.types';
import { buildEmployeeUpdate, formFromEmployee, localToday, type EmployeeEditForm } from './employeeEditForm';

const employee: Employee = {
  id: 501,
  employee_id: 'EMP501',
  name: 'Ayesha Khan',
  first_name: 'Ayesha',
  last_name: 'Khan',
  email: 'ayesha@example.test',
  phone: '+923001234567',
  department: 'Engineering',
  department_id: 4,
  position: 'Engineer',
  status: 'Active',
  salary: 85000,
  hireDate: '2024-01-15',
  manager: 'Bilal Ahmed',
  manager_id: 7,
  ismanager: false,
  cnic: '35202-1234567-9',
  gender: 'Female',
  address: 'Karachi',
  linkedin_url: '',
  employment_type: 'permanent',
  work_model: 'onsite',
  employment_status: 'employed',
  dob: '1995-06-30',
};

const TODAY = '2026-12-21';
const initial = formFromEmployee(employee);
const edit = (patch: Partial<EmployeeEditForm>) => buildEmployeeUpdate(initial, { ...initial, ...patch }, TODAY);

describe('formFromEmployee', () => {
  it('prefills every editable field from the employee', () => {
    expect(initial).toMatchObject({
      first_name: 'Ayesha',
      last_name: 'Khan',
      phone: '+923001234567',
      date_of_birth: '1995-06-30',
      cnic: '35202-1234567-9',
      department_id: '4',
      hire_date: '2024-01-15',
      salary: '85000',
      manager: { id: 7, name: 'Bilal Ahmed' },
      ismanager: false,
      employment_status: 'employed',
      employment_type: 'permanent',
    });
  });

  it('uses empty values and no manager when the employee has none', () => {
    const form = formFromEmployee({ ...employee, manager_id: null, manager: undefined, phone: undefined, dob: undefined });
    expect(form.manager).toBeNull();
    expect(form.phone).toBe('');
    expect(form.date_of_birth).toBe('');
  });
});

describe('buildEmployeeUpdate', () => {
  it('sends nothing when nothing changed', () => {
    expect(buildEmployeeUpdate(initial, { ...initial }, TODAY)).toEqual({ data: {}, errors: {} });
  });

  it('ignores whitespace-only differences', () => {
    expect(edit({ first_name: ' Ayesha ', position: 'Engineer ' }).data).toEqual({});
  });

  it('sends only the changed fields, trimmed', () => {
    const { data, errors } = edit({
      first_name: ' Aisha ',
      phone: ' +923331112222 ',
      date_of_birth: '1994-02-01',
      hire_date: '2023-07-01',
      position: 'Senior Engineer',
      salary: '90000.505',
      ismanager: true,
    });
    expect(errors).toEqual({});
    expect(data).toEqual({
      first_name: 'Aisha',
      phone: '+923331112222',
      date_of_birth: '1994-02-01',
      hire_date: '2023-07-01',
      position: 'Senior Engineer',
      salary: 90000.51,
      ismanager: true,
    });
  });

  it('sends null to clear phone, date of birth, hire date, position, department and manager', () => {
    const { data } = edit({
      phone: '  ',
      date_of_birth: '',
      hire_date: '',
      position: '',
      department_id: '',
      manager: null,
    });
    expect(data).toEqual({
      phone: null,
      date_of_birth: null,
      hire_date: null,
      position: null,
      department_id: null,
      manager_id: null,
    });
  });

  it('sends a blank string to clear gender, address and social links', () => {
    expect(edit({ gender: '', address: ' ' }).data).toEqual({ gender: '', address: '' });
  });

  it('sends the new manager id and department as numbers', () => {
    expect(edit({ manager: { id: 12, name: 'Sara' }, department_id: '9' }).data).toEqual({
      manager_id: 12,
      department_id: 9,
    });
  });

  it('requires first and last name', () => {
    const { data, errors } = edit({ first_name: '  ', last_name: '' });
    expect(errors).toEqual({ first_name: 'Required', last_name: 'Required' });
    expect(data).toEqual({});
  });

  it('refuses a date of birth after today', () => {
    expect(edit({ date_of_birth: '2026-12-22' }).errors.date_of_birth).toBe('Cannot be in the future');
    expect(edit({ date_of_birth: TODAY }).errors).toEqual({});
  });

  it('refuses dates before 1900', () => {
    expect(edit({ date_of_birth: '1899-12-31' }).errors.date_of_birth).toBeDefined();
    expect(edit({ hire_date: '1800-01-01' }).errors.hire_date).toBeDefined();
  });

  it('checks the CNIC format and refuses removing it', () => {
    expect(edit({ cnic: '3520212345679' }).errors.cnic).toBe('Use the format 00000-0000000-0');
    expect(edit({ cnic: '' }).errors.cnic).toBeDefined();
    expect(edit({ cnic: '42101-7654321-3' }).data).toEqual({ cnic: '42101-7654321-3' });
  });

  it('refuses clearing the salary or a negative salary', () => {
    expect(edit({ salary: '' }).errors.salary).toBe('Salary cannot be cleared');
    expect(edit({ salary: '-1' }).errors.salary).toBeDefined();
  });

  it('refuses a phone longer than 20 characters', () => {
    expect(edit({ phone: '1'.repeat(21) }).errors.phone).toBeDefined();
  });

  it('sends employment status, type and work model in API values', () => {
    expect(
      edit({ employment_status: 'on_leave', employment_type: 'contract', work_model: 'remote' }).data,
    ).toEqual({ employment_status: 'on_leave', employment_type: 'contract', work_model: 'remote' });
  });
});

describe('localToday', () => {
  it('formats the local calendar date', () => {
    expect(localToday(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });
});

describe('leaving date, EOBI and social security', () => {
  it('sends only what changed', () => {
    expect(
      edit({ leaving_date: '2026-11-20', work_province: 'punjab', eobi_enrolled: true, eobi_number: ' 123 ' }),
    ).toEqual({
      data: { leaving_date: '2026-11-20', work_province: 'punjab', eobi_enrolled: true, eobi_number: '123' },
      errors: {},
    });
  });

  it('clears saved values with null', () => {
    const saved = formFromEmployee({ ...employee, leaving_date: '2026-11-20', work_province: 'sindh', social_security_number: '9' });
    const cleared = { ...saved, leaving_date: '', work_province: '', social_security_number: '' };
    expect(buildEmployeeUpdate(saved, cleared, TODAY).data).toEqual({
      leaving_date: null, work_province: null, social_security_number: null,
    });
  });

  it('refuses a leaving date before the hire date, and enrolment without a province', () => {
    expect(edit({ leaving_date: '2024-01-14' }).errors.leaving_date).toBeTruthy();
    expect(edit({ social_security_enrolled: true }).errors.work_province).toBeTruthy();
  });

  it('lets unrelated edits through when an old record has no province', () => {
    const saved = formFromEmployee({ ...employee, eobi_enrolled: true });
    expect(buildEmployeeUpdate(saved, { ...saved, position: 'Lead' }, TODAY)).toEqual({ data: { position: 'Lead' }, errors: {} });
  });
});
