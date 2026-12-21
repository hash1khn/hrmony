/**
 * Returns the local-timezone date string in YYYY-MM-DD format.
 * Uses `Date` local methods to avoid the UTC-offset issue where
 * `toISOString()` can return tomorrow's date for users in UTC+N timezones
 * (e.g. Pakistan, UTC+5) after 7pm UTC.
 */
export function localDateString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Returns the local-timezone date string for `daysAgo` days before today.
 */
export function localDateStringDaysAgo(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return localDateString(d);
}

/**
 * Normalizes an API `date` / datetime to a calendar key `YYYY-MM-DD` for comparisons with `localDateString()`.
 * Plain `YYYY-MM-DD` is returned as-is (avoid `Date` parsing, which treats that form as UTC and can shift the local day).
 * A UTC-midnight datetime (`T00:00:00Z`) is treated as a stored date and keeps its UTC day; other datetimes are interpreted in local time via `Date`.
 */
export function toLocalDateKey(iso: string | undefined | null): string {
  if (iso == null || iso === "") return "";
  const s = String(iso).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (/^\d{4}-\d{2}-\d{2}T00:00:00(\.000)?Z$/.test(s)) return s.slice(0, 10);
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) {
    return s.length >= 10 ? s.slice(0, 10) : s;
  }
  return localDateString(d);
}

export function formatShiftTime(value: string): string {
  return new Date(value).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
}

export function shiftTimeInputValue(value: string): string {
  const d = new Date(value);
  return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}

export function toDateTimeLocalValue(iso: string): string {
  const d = new Date(iso);
  return `${localDateString(d)}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function formatDateOnly(value: string | null | undefined): string {
  if (!value) return "-";
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

/** "Mar 8, 2027" for one day, "Mar 8, 2027 – Mar 10, 2027" for a range. */
export function formatDateOnlyRange(start: string | null | undefined, end: string | null | undefined): string {
  if (!end || !start || end.slice(0, 10) === start.slice(0, 10)) return formatDateOnly(start);
  return `${formatDateOnly(start)} – ${formatDateOnly(end)}`;
}
