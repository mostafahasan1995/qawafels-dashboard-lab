import { format, isValid, parse } from "date-fns";

/** True when a value is safe to show as a birth date in the admin UI. */
export function hasDisplayableDateOfBirth(value: unknown): boolean {
  if (value == null) return false;
  if (value instanceof Date) return !isNaN(value.getTime());
  if (typeof value === "string") {
    const s = value.trim();
    if (!s || s === "null" || s === "undefined") return false;
    const d = new Date(s);
    if (!isNaN(d.getTime())) return true;
    const parsed = parse(s, "yyyy-MM-dd", new Date());
    return isValid(parsed);
  }
  return false;
}

/** Human-readable DOB for detail cards; returns em dash when absent or invalid. */
export function formatDateOfBirthDisplay(value: unknown): string {
  if (!hasDisplayableDateOfBirth(value)) return "—";
  if (value instanceof Date) {
    return isValid(value) ? format(value, "yyyy-MM-dd") : "—";
  }
  const s = String(value).trim();
  const d = new Date(s);
  if (!isNaN(d.getTime()) && isValid(d)) return format(d, "yyyy-MM-dd");
  const parsed = parse(s, "yyyy-MM-dd", new Date());
  return isValid(parsed) ? format(parsed, "yyyy-MM-dd") : "—";
}
