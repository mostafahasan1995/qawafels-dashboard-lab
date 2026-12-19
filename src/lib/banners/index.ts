/**
 * Frontend-only banner section config and API helpers.
 * Backend uses `category` query/body param. In-app section is driven by URL query
 * `?section=<BannerCategory>` on `/banners`.
 */

import { format } from "date-fns";

/** Query param on `/banners` for the active category */
export const BANNER_SECTION_QUERY_PARAM = "section" as const;

export const BANNER_SECTION_IDS = [
  "home",
  "medical_services",
  "transport_services",
  "products",
] as const;

export type BannerCategory = (typeof BANNER_SECTION_IDS)[number];

export const DEFAULT_BANNER_SECTION: BannerCategory = "home";

export function isBannerCategory(value: string): value is BannerCategory {
  return (BANNER_SECTION_IDS as readonly string[]).includes(value);
}

/** React Query key for a single section's banner list */
export function bannersListQueryKey(section: BannerCategory) {
  return ["banners", section] as const;
}

/**
 * Max allowed by API (422 if higher): per_page must be ≤ 100.
 */
const BANNERS_LIST_PER_PAGE = "100";

export function buildBannersListUrl(section: BannerCategory): string {
  const params = new URLSearchParams({
    category: section,
    per_page: BANNERS_LIST_PER_PAGE,
  });
  return `/admin/banners?${params.toString()}`;
}

/**
 * Normalizes admin banner index responses:
 * - `{ data: { data: Banner[] } }` (cursor / paginated wrapper)
 * - `{ data: Banner[] }` (flat list)
 */
export function parseBannersListFromApiResponse(res: unknown): unknown[] {
  if (!res || typeof res !== "object") return [];
  const root = res as Record<string, unknown>;
  const outer = root.data;
  if (Array.isArray(outer)) return outer;
  if (outer && typeof outer === "object") {
    const inner = (outer as Record<string, unknown>).data;
    if (Array.isArray(inner)) return inner;
  }
  return [];
}

export function normalizeSorting(value: unknown): number {
  if (value === undefined || value === null) return 0;
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function sortBannersByServerOrder<
  T extends { id: string; sorting?: unknown },
>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const da = normalizeSorting(a.sorting);
    const db = normalizeSorting(b.sorting);
    if (da !== db) return da - db;
    return String(a.id).localeCompare(String(b.id));
  });
}

export function buildResortRequestBody(items: { id: string }[]) {
  return {
    items: items.map((item, index) => ({
      id: item.id,
      sorting: index + 1,
    })),
  };
}

export function buildResortUrl(section: BannerCategory): string {
  return `/admin/banners/resort/${section}`;
}

/**
 * `countdown_end_at` is local time, e.g. "2026-08-07 23:10:00". If the API
 * returns it with a UTC offset instead ("2026-08-07T20:10:00.000000Z"), that
 * exact moment is used so the timer isn't shifted by the timezone.
 */
const COUNTDOWN_END_AT_PATTERN =
  /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})(?::(\d{2}))?(?:\.\d+)?(Z|[+-]\d{2}:\d{2})?$/;

/** Parses `countdown_end_at`; undefined when it is empty or malformed. */
export function parseCountdownEndAt(value?: string | null): Date | undefined {
  const match = value ? COUNTDOWN_END_AT_PATTERN.exec(value.trim()) : null;
  if (!match) return undefined;
  const [, date, time, seconds = "00", offset = ""] = match;
  const parsed = new Date(`${date}T${time}:${seconds}${offset}`);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

/** True while `countdown_end_at` is still ahead, i.e. the timer is running. */
export function isCountdownActive(value?: string | null): value is string {
  const endAt = parseCountdownEndAt(value);
  return !!endAt && endAt.getTime() > Date.now();
}

/** The form's "YYYY-MM-DD" date and "HH:mm" time for a saved `countdown_end_at`. */
export function splitCountdownEndAt(value?: string | null) {
  const endAt = parseCountdownEndAt(value);
  return endAt
    ? { date: format(endAt, "yyyy-MM-dd"), time: format(endAt, "HH:mm") }
    : { date: "", time: "" };
}

/** Joins the form's date and "HH:mm" time into `countdown_end_at`. */
export function joinCountdownEndAt(date: string, time: string): string {
  return `${date} ${time}:00`;
}
