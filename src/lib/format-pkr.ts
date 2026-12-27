export const fmtPKR = (n: number) => new Intl.NumberFormat("en-PK").format(n);

/** Money as shown everywhere in the app: "PKR 1,250", with paisa only when there are any. Missing values show as a dash. */
export function formatPKR(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  const fraction = Number.isInteger(amount) ? 0 : 2;
  return `PKR ${amount.toLocaleString("en-PK", { minimumFractionDigits: fraction, maximumFractionDigits: 2 })}`;
}
