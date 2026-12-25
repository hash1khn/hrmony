export type DatePreset = "this-week" | "this-month" | "last-month" | "this-quarter" | "this-year" | "custom";

function fmtDate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
export function getRange(preset: DatePreset): { from: string; to: string } {
  const now = new Date();
  const to = fmtDate(now);
  const start = new Date(now);
  if (preset === "this-week") {
    const day = start.getDay();
    const diff = day === 0 ? 6 : day - 1;
    start.setDate(start.getDate() - diff);
  } else if (preset === "this-month") {
    start.setDate(1);
  } else if (preset === "last-month") {
    start.setMonth(start.getMonth() - 1, 1);
    const end = new Date(now.getFullYear(), now.getMonth(), 0);
    return { from: fmtDate(start), to: fmtDate(end) };
  } else if (preset === "this-quarter") {
    const qStartMonth = Math.floor(start.getMonth() / 3) * 3;
    start.setMonth(qStartMonth, 1);
  } else if (preset === "this-year") {
    start.setMonth(0, 1);
  } else {
    start.setDate(1);
  }
  return { from: fmtDate(start), to };
}
