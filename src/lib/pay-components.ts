import type { Allowance } from "@/types/payroll.types";

export const fmtPKR = (n: number) => new Intl.NumberFormat("en-PK").format(n);

export function componentValueLabel(c: Pick<Allowance, "amount" | "percentage">): string {
  if (c.percentage != null) return `${Number(c.percentage)}% of basic`;
  return `PKR ${fmtPKR(Number(c.amount))}`;
}
