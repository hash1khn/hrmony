import type { Allowance } from "@/types/payroll.types";

import { fmtPKR } from "./format-pkr";

export { fmtPKR };

export const DEDUCTION_SUFFIX = " (deduction)";

export const CUSTOM_AMOUNT_HINT = "A custom amount replaces the percentage with a fixed PKR amount.";

export function componentValueLabel(c: Pick<Allowance, "amount" | "percentage">): string {
  if (c.percentage != null) return `${Number(c.percentage)}% of basic`;
  return `PKR ${fmtPKR(Number(c.amount))}`;
}
