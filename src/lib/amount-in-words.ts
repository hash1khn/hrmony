const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
  "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const SCALES: [number, string][] = [
  [1_000_000_000, "Billion"],
  [1_000_000, "Million"],
  [1_000, "Thousand"],
  [100, "Hundred"],
];

function words(n: number): string {
  for (const [size, name] of SCALES) {
    if (n >= size) return `${words(Math.floor(n / size))} ${name} ${words(n % size)}`.trim();
  }
  if (n < 20) return ONES[n];
  return `${TENS[Math.floor(n / 10)]} ${ONES[n % 10]}`.trim();
}

/** "Rupees Ninety Nine Thousand One Hundred and Fifty Paisa Only", as payslips and cheques write it. */
export function rupeesInWords(amount: number): string {
  const totalPaisa = Math.round(Math.abs(amount) * 100);
  const rupees = Math.floor(totalPaisa / 100);
  const paisa = totalPaisa % 100;
  const sign = amount < 0 && totalPaisa > 0 ? "Minus " : "";
  return `${sign}Rupees ${words(rupees) || "Zero"}${paisa ? ` and ${words(paisa)} Paisa` : ""} Only`;
}
