import type { AnimalAgeType } from "@/components/AnimalSettings/types";

export const ANIMAL_AGES_CAMEL_QUERY_KEY = ["AnimalAge", "camel"] as const;

export const ANIMAL_AGES_REORDER_URL = "/admin/animal-ages/reorder";

export function normalizeSortOrder(value: unknown): number {
  if (value === undefined || value === null) return 0;
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** Sort by `sort_order` (fallback: legacy `sorting`), preserving input order as tiebreaker. */
export function sortAnimalAgesByServerOrder<
  T extends { id: string; sort_order?: unknown; sorting?: unknown },
>(items: T[]): T[] {
  if (items.length <= 1) return [...items];

  const indexed = items.map((item, index) => ({
    item,
    index,
    order: normalizeSortOrder(item.sort_order ?? item.sorting),
  }));
  const hasExplicitOrder = indexed.some(({ order }) => order > 0);
  if (!hasExplicitOrder) return [...items];

  return indexed
    .sort((a, b) => {
      if (a.order !== b.order) return a.order - b.order;
      return a.index - b.index;
    })
    .map(({ item }) => item);
}

export function parseAnimalAgesListFromApiResponse(
  res: unknown,
): AnimalAgeType[] {
  if (!res || typeof res !== "object") return [];
  const root = res as Record<string, unknown>;
  const outer = root.data;
  if (Array.isArray(outer)) return outer as AnimalAgeType[];
  return [];
}

export function buildAnimalAgesReorderBody(items: { id: string }[]) {
  return {
    items: items.map((item, index) => ({
      id: item.id,
      sort_order: index + 1,
    })),
  };
}
