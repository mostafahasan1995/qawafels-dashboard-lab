/**
 * Parse monetary/numeric values from Laravel APIs (formatted strings, null, etc.).
 * Do not pass raw API money strings to `Number()` — use this instead.
 */

function normalizeDigitString(input: string): string {
  let s = input.trim();
  if (s === "") return "";
  // Arabic-Indic digits ٠–٩
  s = s.replace(/[\u0660-\u0669]/g, (ch) =>
    String(ch.charCodeAt(0) - 0x0660),
  );
  // Eastern Arabic / Persian digits ۰–۹
  s = s.replace(/[\u06f0-\u06f9]/g, (ch) =>
    String(ch.charCodeAt(0) - 0x06f0),
  );
  // Thousands separators and whitespace (common in "1,000.00")
  s = s.replace(/,/g, "").replace(/\s/g, "");
  return s;
}

/**
 * Parses a single scalar money/numeric value from the API.
 * @returns `undefined` for null, undefined, empty, or unparseable input.
 */
export function parseMoneyValue(value: unknown): number | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : undefined;
  }
  if (typeof value === "boolean") return undefined;
  const normalized = normalizeDigitString(String(value));
  if (normalized === "" || normalized === "-" || normalized === ".") {
    return undefined;
  }
  const n = Number(normalized);
  return Number.isFinite(n) ? n : undefined;
}

/**
 * Like `parseMoneyValue` but never returns undefined — uses `fallback` (default 0).
 */
export function toMoneyNumber(value: unknown, fallback = 0): number {
  return parseMoneyValue(value) ?? fallback;
}
