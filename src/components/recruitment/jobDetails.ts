import { EMPLOYMENT_TYPE_OPTIONS, EmploymentType } from "@/constants/employee.constant";
import { CreateJobDto, Job, UpdateJobDto } from "@/types/job.types";

export interface JobDetailsForm {
  location: string;
  employment_type: string;
  salary_min: string;
  salary_max: string;
  salary_currency: string;
}

export const EMPTY_JOB_DETAILS: JobDetailsForm = {
  location: "",
  employment_type: "",
  salary_min: "",
  salary_max: "",
  salary_currency: "",
};

const amountText = (v: string | number | null | undefined) =>
  v == null || v === "" ? "" : String(Number(v));

export const jobDetailsFromJob = (job: Job): JobDetailsForm => ({
  location: job.location ?? "",
  employment_type: job.employment_type ?? "",
  salary_min: amountText(job.salary_min),
  salary_max: amountText(job.salary_max),
  salary_currency: job.salary_currency ?? "",
});

export type JobDetailsField = "salary_min" | "salary_max" | "salary_currency";

const MAX_AMOUNT = 9999999999.99;

export const jobDetailsIssue = (
  form: JobDetailsForm,
): { message: string; fields: JobDetailsField[] } | null => {
  const min = form.salary_min.trim();
  const max = form.salary_max.trim();
  const currency = form.salary_currency.trim();
  const amounts: Array<[JobDetailsField, string]> = [
    ["salary_min", min],
    ["salary_max", max],
  ];
  for (const [field, v] of amounts) {
    if (v === "") continue;
    if (!(Number.isFinite(Number(v)) && Number(v) >= 0)) {
      return { message: "Salary amounts must be numbers of 0 or more", fields: [field] };
    }
    if (/\.\d{3,}/.test(v)) {
      return { message: "Salary amounts can have at most 2 decimal places", fields: [field] };
    }
    if (Number(v) > MAX_AMOUNT) {
      return { message: "Salary amounts cannot exceed 9,999,999,999.99", fields: [field] };
    }
  }
  if (min !== "" && max !== "" && Number(min) > Number(max)) {
    return {
      message: "Salary from cannot be greater than Salary to",
      fields: ["salary_min", "salary_max"],
    };
  }
  if ((min !== "" || max !== "") && currency === "") {
    return {
      message: "Currency is required when a salary is set",
      fields: ["salary_currency"],
    };
  }
  if (currency !== "" && !/^[A-Z]{3}$/.test(currency)) {
    return {
      message: "Currency must be 3 letters, for example PKR",
      fields: ["salary_currency"],
    };
  }
  return null;
};

export const validateJobDetails = (form: JobDetailsForm): string | null =>
  jobDetailsIssue(form)?.message ?? null;

export const jobDetailsForCreate = (form: JobDetailsForm): Partial<CreateJobDto> => {
  const out: Partial<CreateJobDto> = {};
  if (form.location.trim()) out.location = form.location.trim();
  if (form.employment_type) out.employment_type = form.employment_type as EmploymentType;
  if (form.salary_min.trim()) out.salary_min = Number(form.salary_min);
  if (form.salary_max.trim()) out.salary_max = Number(form.salary_max);
  if (form.salary_currency.trim()) out.salary_currency = form.salary_currency.trim();
  return out;
};

export const jobDetailsForUpdate = (form: JobDetailsForm, job: Job): Partial<UpdateJobDto> => {
  const pick = <T>(entered: T | undefined, previous: unknown): T | null | undefined =>
    entered !== undefined ? entered : previous != null && previous !== "" ? null : undefined;
  const location = form.location.trim() || undefined;
  const type = (form.employment_type || undefined) as EmploymentType | undefined;
  const min = form.salary_min.trim() ? Number(form.salary_min) : undefined;
  const max = form.salary_max.trim() ? Number(form.salary_max) : undefined;
  const currency = form.salary_currency.trim() || undefined;
  const values = {
    location: pick(location, job.location),
    employment_type: pick(type, job.employment_type),
    salary_min: pick(min, job.salary_min),
    salary_max: pick(max, job.salary_max),
    salary_currency: pick(currency, job.salary_currency),
  };
  return Object.fromEntries(
    Object.entries(values).filter(([, v]) => v !== undefined),
  ) as Partial<UpdateJobDto>;
};

const money = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });

const formatSalaryRange = (job: Job): string | null => {
  const min = job.salary_min == null ? null : Number(job.salary_min);
  const max = job.salary_max == null ? null : Number(job.salary_max);
  const prefix = job.salary_currency ? `${job.salary_currency} ` : "";
  if (min != null && max != null) return `${prefix}${money(min)} - ${money(max)}`;
  if (min != null) return `${prefix}from ${money(min)}`;
  if (max != null) return `${prefix}up to ${money(max)}`;
  return null;
};

export const formatJobMeta = (job: Job): string =>
  [
    job.location,
    EMPLOYMENT_TYPE_OPTIONS.find((o) => o.value === job.employment_type)?.label,
    formatSalaryRange(job),
  ]
    .filter(Boolean)
    .join(" · ");
