import type { EmployeeLoan } from "@/types/payroll.types";

const MIDDLE_DOT = String.fromCharCode(183);

export function formatLoanEnd(loan: EmployeeLoan): string {
  if (loan.status !== "active" || !loan.expected_end_month) return "-";
  const [year, month] = loan.expected_end_month.split("-").map(Number);
  const label = new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return `${label} ${MIDDLE_DOT} ${loan.remaining_installments ?? 0} left`;
}
