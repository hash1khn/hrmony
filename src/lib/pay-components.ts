import type { Allowance } from "@/types/payroll.types";

const fmtWhole = new Intl.NumberFormat("en-PK");
const fmtCents = new Intl.NumberFormat("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fmtPKR = (n: number) => (Number.isInteger(n) ? fmtWhole.format(n) : fmtCents.format(n));

export function componentValueLabel(c: Pick<Allowance, "amount" | "percentage">): string {
  if (c.percentage != null) return `${Number(c.percentage)}% of basic`;
  return `PKR ${fmtPKR(Number(c.amount))}`;
}
