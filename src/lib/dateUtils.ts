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
