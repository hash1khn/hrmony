export interface PlanFormState {
  name: string;
  slug: string;
  description: string;
  currency: string;
  price_monthly: string;
  price_yearly: string;
  is_custom_pricing: boolean;
  trial_days: string;
  cta_label: string;
  max_users: string;
  max_jobs: string;
  max_resumes_per_month: string;
  max_chatbot_messages_per_month: string;
  highlights: string;
  is_featured: boolean;
  is_active: boolean;
  is_public: boolean;
  is_default: boolean;
}

type LimitField = "max_users" | "max_jobs" | "max_resumes_per_month" | "max_chatbot_messages_per_month";
export type PlanField = LimitField | "name" | "slug" | "price_monthly" | "price_yearly" | "trial_days" | "is_default";

const LIMIT_FIELDS: LimitField[] = ["max_users", "max_jobs", "max_resumes_per_month", "max_chatbot_messages_per_month"];

/** Blank means unlimited (null); anything else must be a whole number >= 1. */
const parseLimit = (value: string): number | null | "invalid" => {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  const n = Number(trimmed);
  return Number.isInteger(n) && n >= 1 ? n : "invalid";
};

/** Checks every field at once, so the person sees all the problems in one go. */
export function validatePlanForm(form: PlanFormState) {
  const errors: Partial<Record<PlanField, string>> = {};
  const limits = {} as Record<LimitField, number | null>;

  if (!form.name.trim()) errors.name = "Enter a plan name.";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) errors.slug = "Use only lowercase letters, numbers and hyphens.";

  const price = (field: "price_monthly" | "price_yearly") => {
    const text = form[field].trim();
    const value = text === "" ? undefined : Number(text);
    if (!form.is_custom_pricing && (value === undefined || !Number.isFinite(value) || value < 0)) {
      errors[field] = "Enter a price of 0 or more.";
    }
    return value;
  };
  const monthly = price("price_monthly");
  const yearly = price("price_yearly");

  for (const field of LIMIT_FIELDS) {
    const limit = parseLimit(form[field]);
    if (limit === "invalid") errors[field] = "Enter a whole number of 1 or more, or leave blank for unlimited.";
    else limits[field] = limit;
  }

  const trial = Number(form.trial_days);
  if (!Number.isInteger(trial) || trial < 0 || trial > 365) errors.trial_days = "Enter a whole number from 0 to 365.";
  if (form.is_default && !form.is_active) errors.is_default = "The default plan must be active.";

  return { errors, limits, monthly, yearly };
}
