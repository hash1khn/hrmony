'use client';

import { useEffect, useState } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { updateEmployee } from '@/store/slices/employeesSlice';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  EMPLOYMENT_STATUS_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS,
  WORK_MODEL_OPTIONS,
} from '@/constants/employee.constant';
import { PROVINCE_OPTIONS } from '@/constants/statutory.constant';
import type { Employee } from '@/types/employee.types';
import ManagerPicker from './ManagerPicker';
import {
  buildEmployeeUpdate,
  formFromEmployee,
  localToday,
  type EmployeeEditErrors,
  type EmployeeEditForm,
} from './employeeEditForm';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employee: Employee;
  departments: { id: number; name: string }[];
  departmentsLoading?: boolean;
  /** Called after a successful save, e.g. to reload the employee. */
  onSaved?: () => void;
}

const selectClass = 'w-full px-3 py-2 border border-input rounded-md bg-background disabled:opacity-60';

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p id={`${id}_error`} className="text-xs text-destructive">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-gray-900 border-b pb-2">{title}</h3>
      {children}
    </div>
  );
}

export default function EditEmployeeDialog({
  open,
  onOpenChange,
  employee,
  departments,
  departmentsLoading,
  onSaved,
}: Props) {
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const [initial, setInitial] = useState<EmployeeEditForm>(() => formFromEmployee(employee));
  const [form, setForm] = useState<EmployeeEditForm>(initial);
  const [errors, setErrors] = useState<EmployeeEditErrors>({});
  const [saving, setSaving] = useState(false);

  // Start from the stored record each time the dialog opens.
  useEffect(() => {
    if (!open) return;
    const fresh = formFromEmployee(employee);
    setInitial(fresh);
    setForm(fresh);
    setErrors({});
    // Only on open: a refresh while editing must not wipe what HR typed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const set = <K extends keyof EmployeeEditForm>(key: K, value: EmployeeEditForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const text = (key: keyof EmployeeEditForm) => ({
    id: `edit_${key}`,
    value: form[key] as string,
    'aria-invalid': Boolean(errors[key]) || undefined,
    'aria-describedby': errors[key] ? `edit_${key}_error` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      set(key, e.target.value as EmployeeEditForm[typeof key]),
    disabled: saving,
  });

  const onProbation = initial.employment_status === 'probation';
  const statusOptions = EMPLOYMENT_STATUS_OPTIONS.filter((o) => o.value !== 'probation' || onProbation);
  const statusHint = onProbation
    ? 'To end probation as employed, use Confirm in the Probation card.'
    : 'To put this employee on probation, use the Probation card.';

  const handleSave = async () => {
    const { data, errors: found } = buildEmployeeUpdate(initial, form);
    if (Object.values(found).some(Boolean)) {
      setErrors(found);
      return;
    }
    if (Object.keys(data).length === 0) {
      onOpenChange(false);
      return;
    }
    setSaving(true);
    try {
      await dispatch(updateEmployee({ id: employee.id, data })).unwrap();
      toast({ title: 'Employee updated', description: 'The changes have been saved.' });
      onOpenChange(false);
      onSaved?.();
    } catch (error) {
      toast({
        title: 'Could not save the changes',
        description: (error as Error)?.message || 'Failed to update employee',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Employee</DialogTitle>
          <DialogDescription>Update this employee&apos;s personal and employment details.</DialogDescription>
        </DialogHeader>
        <form
          id="edit_employee_form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void handleSave();
          }}
          className="space-y-6 py-4 max-h-[70vh] overflow-y-auto px-1"
        >
          <Section title="Personal Information">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="edit_first_name" label="First name" error={errors.first_name}>
                <Input {...text('first_name')} maxLength={100} autoComplete="off" />
              </Field>
              <Field id="edit_last_name" label="Last name" error={errors.last_name}>
                <Input {...text('last_name')} maxLength={100} autoComplete="off" />
              </Field>
            </div>
            {employee.email && (
              <Field id="edit_email" label="Email" hint="The sign-in email cannot be changed here.">
                <Input id="edit_email" value={employee.email} readOnly disabled />
              </Field>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="edit_phone" label="Phone" error={errors.phone}>
                <Input {...text('phone')} type="tel" maxLength={20} placeholder="+923001234567" />
              </Field>
              <Field id="edit_date_of_birth" label="Date of birth" error={errors.date_of_birth}>
                <Input {...text('date_of_birth')} type="date" min="1900-01-01" max={localToday()} />
              </Field>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="edit_cnic" label="CNIC" error={errors.cnic}>
                <Input {...text('cnic')} inputMode="numeric" maxLength={15} placeholder="00000-0000000-0" />
              </Field>
              <Field id="edit_gender" label="Gender">
                <select {...text('gender')} className={selectClass}>
                  <option value="">Not specified</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </Field>
            </div>
            <Field id="edit_address" label="Address">
              <Input {...text('address')} maxLength={500} />
            </Field>
          </Section>

          <Section title="Employment Information">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="edit_department_id" label="Department">
                <select {...text('department_id')} className={selectClass} disabled={saving || departmentsLoading}>
                  <option value="">No department</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={String(dept.id)}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="edit_position" label="Position" error={errors.position}>
                <Input {...text('position')} maxLength={100} />
              </Field>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="edit_manager" label="Manager">
                <ManagerPicker
                  id="edit_manager"
                  employeeId={employee.id}
                  value={form.manager}
                  onChange={(manager) => set('manager', manager)}
                  disabled={saving}
                />
              </Field>
              <Field id="edit_hire_date" label="Hire date" error={errors.hire_date}>
                <Input {...text('hire_date')} type="date" min="1900-01-01" max="2099-12-31" />
              </Field>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="edit_ismanager"
                checked={form.ismanager}
                onCheckedChange={(checked) => set('ismanager', checked === true)}
                disabled={saving}
              />
              <Label htmlFor="edit_ismanager" className="font-normal">
                Manages other employees
              </Label>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="edit_employment_type" label="Employment type">
                <select {...text('employment_type')} className={selectClass}>
                  {!form.employment_type && <option value="">Select employment type</option>}
                  {EMPLOYMENT_TYPE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="edit_work_model" label="Work model">
                <select {...text('work_model')} className={selectClass}>
                  {!form.work_model && <option value="">Select work model</option>}
                  {WORK_MODEL_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="edit_salary" label="Salary" error={errors.salary}>
                <Input {...text('salary')} type="number" min={0} step="0.01" />
              </Field>
              <Field id="edit_employment_status" label="Employment status" hint={statusHint}>
                <select {...text('employment_status')} className={selectClass}>
                  {statusOptions.map((o) => (
                    <option
                      key={o.value}
                      value={o.value}
                      disabled={onProbation && o.value === 'employed'}
                    >
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </Section>

          <Section title="Payroll">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="edit_leaving_date" label="Leaving date" error={errors.leaving_date} hint="Last paid day. Leave blank while employed.">
                <Input {...text('leaving_date')} type="date" min="1900-01-01" max="2099-12-31" />
              </Field>
              <Field id="edit_work_province" label="Works in" error={errors.work_province} hint="Decides the EOBI and social security rates.">
                <select {...text('work_province')} className={selectClass}>
                  <option value="">Not specified</option>
                  {PROVINCE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {(
                [
                  { enrolled: 'eobi_enrolled', number: 'eobi_number', name: 'EOBI' },
                  { enrolled: 'social_security_enrolled', number: 'social_security_number', name: 'Social security' },
                ] as const
              ).map(({ enrolled, number, name }) => (
                <div key={enrolled} className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id={`edit_${enrolled}`}
                      checked={form[enrolled]}
                      onCheckedChange={(checked) => set(enrolled, checked === true)}
                      disabled={saving}
                    />
                    <Label htmlFor={`edit_${enrolled}`} className="font-normal">
                      Enrolled in {name === 'EOBI' ? name : name.toLowerCase()}
                    </Label>
                  </div>
                  <Field id={`edit_${number}`} label={`${name} number`} error={errors[number]}>
                    <Input {...text(number)} maxLength={30} autoComplete="off" />
                  </Field>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Social Media">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field id="edit_linkedin_url" label="LinkedIn">
                <Input {...text('linkedin_url')} maxLength={255} placeholder="LinkedIn URL" />
              </Field>
              <Field id="edit_twitter_url" label="Twitter">
                <Input {...text('twitter_url')} maxLength={255} placeholder="Twitter URL" />
              </Field>
              <Field id="edit_instagram_url" label="Instagram">
                <Input {...text('instagram_url')} maxLength={255} placeholder="Instagram URL" />
              </Field>
            </div>
          </Section>
        </form>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="edit_employee_form" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
