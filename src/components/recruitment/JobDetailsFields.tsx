"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EMPLOYMENT_TYPE_OPTIONS } from "@/constants/employee.constant";
import { JobDetailsField, JobDetailsForm, jobDetailsIssue } from "./jobDetails";

const NOT_SET = "not_set";

interface JobDetailsFieldsProps {
  value: JobDetailsForm;
  onChange: (value: JobDetailsForm) => void;
  idPrefix: string;
}

export default function JobDetailsFields({
  value,
  onChange,
  idPrefix,
}: JobDetailsFieldsProps) {
  const set = (patch: Partial<JobDetailsForm>) => onChange({ ...value, ...patch });
  const issue = jobDetailsIssue(value);
  const invalid = (field: JobDetailsField) =>
    issue?.fields.includes(field) || undefined;
  const errorId = `${idPrefix}-details-error`;
  const describedBy = (field: JobDetailsField) => (invalid(field) ? errorId : undefined);

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <Label htmlFor={`${idPrefix}-location`}>Location</Label>
        <Input
          id={`${idPrefix}-location`}
          data-testid={`${idPrefix}-location`}
          placeholder="e.g. Karachi"
          maxLength={255}
          value={value.location}
          onChange={(e) => set({ location: e.target.value })}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor={`${idPrefix}-employment-type`}>Employment type</Label>
        <Select
          value={value.employment_type || NOT_SET}
          onValueChange={(v) => set({ employment_type: v === NOT_SET ? "" : v })}
        >
          <SelectTrigger
            id={`${idPrefix}-employment-type`}
            data-testid={`${idPrefix}-employment-type`}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NOT_SET}>Not set</SelectItem>
            {EMPLOYMENT_TYPE_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor={`${idPrefix}-salary-min`}>Salary from</Label>
          <Input
            id={`${idPrefix}-salary-min`}
            data-testid={`${idPrefix}-salary-min`}
            type="number"
            min={0}
            step="0.01"
            aria-invalid={invalid("salary_min")}
            aria-describedby={describedBy("salary_min")}
            value={value.salary_min}
            onChange={(e) => set({ salary_min: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`${idPrefix}-salary-max`}>Salary to</Label>
          <Input
            id={`${idPrefix}-salary-max`}
            data-testid={`${idPrefix}-salary-max`}
            type="number"
            min={0}
            step="0.01"
            aria-invalid={invalid("salary_max")}
            aria-describedby={describedBy("salary_max")}
            value={value.salary_max}
            onChange={(e) => set({ salary_max: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`${idPrefix}-currency`}>Currency</Label>
          <Input
            id={`${idPrefix}-currency`}
            data-testid={`${idPrefix}-currency`}
            placeholder="PKR"
            maxLength={3}
            aria-invalid={invalid("salary_currency")}
            aria-describedby={describedBy("salary_currency")}
            value={value.salary_currency}
            onChange={(e) => set({ salary_currency: e.target.value.toUpperCase() })}
          />
        </div>
      </div>
      {issue && (
        <p
          id={errorId}
          role="alert"
          className="text-sm text-destructive"
          data-testid={`${idPrefix}-details-error`}
        >
          {issue.message}
        </p>
      )}
    </div>
  );
}
