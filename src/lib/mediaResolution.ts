/**
 * Shared URL + media-object helpers for admin lists and forms (medical, transport, products).
 * Keeps relative URLs, Spatie shapes, and dedupe keys consistent without changing per-type save contracts.
 */

export interface MediaFileShape {
  id: string | null;
  url: string;
}

function apiOrigin(): string {
  const apiBase =
    import.meta.env.VITE_API_BASE_URL || "https://api-staging.qawafels.com/api";
  return apiBase.replace(/\/api\/?$/i, "");
}

/** Absolute URL safe for <img src> and FileUpload preview. */
export function resolveDisplayUrl(url: string | undefined): string | undefined {
  if (!url?.trim()) return undefined;
  const u = url.trim();
  if (
    /^https?:\/\//i.test(u) ||
    u.startsWith("blob:") ||
    u.startsWith("data:")
  ) {
    return u;
  }
  if (u.startsWith("//")) {
    return `${window.location.protocol}${u}`;
  }
  const origin = apiOrigin();
  if (u.startsWith("/")) return `${origin}${u}`;
  return `${origin}/${u}`;
}

/** Pull a display URL from one media item (Spatie / Laravel shapes). */
export function pickMediaFileUrl(item: unknown): string | undefined {
  if (item == null || typeof item !== "object") return undefined;
  const o = item as Record<string, unknown>;
  const candidates = [
    o.url,
    o.full_url,
    o.original_url,
    o.preview_url,
    typeof o.links === "object" && o.links
      ? (o.links as Record<string, unknown>).webp
      : undefined,
  ];
  for (const c of candidates) {
    if (typeof c === "string" && c.trim()) return c.trim();
  }
  return undefined;
}

export function mediaFileId(item: unknown): string | null {
  if (item == null || typeof item !== "object") return null;
  const id = (item as Record<string, unknown>).id;
  if (id == null) return null;
  return String(id);
}

/**
 * Normalize URL for deduplication (relative vs absolute pointing at the same path).
 */
export function normalizeUrlForDedupe(url: string | undefined): string {
  if (!url?.trim()) return "";
  let u = url.trim();
  try {
    if (/^https?:\/\//i.test(u)) {
      const parsed = new URL(u);
      u = `${parsed.pathname}${parsed.search || ""}`;
    } else if (u.startsWith("//")) {
      const parsed = new URL(`https:${u}`);
      u = `${parsed.pathname}${parsed.search || ""}`;
    }
  } catch {
    /* keep u as-is */
  }
  return u.replace(/\/+$/, "").toLowerCase();
}

/** Iterate object-like or array image collections from API. */
export function forEachMediaItem(
  raw: unknown,
  fn: (item: unknown) => void,
): void {
  if (raw == null) return;
  if (Array.isArray(raw)) {
    raw.forEach(fn);
    return;
  }
  if (typeof raw === "object") {
    Object.values(raw as Record<string, unknown>).forEach((v) => {
      if (v != null && typeof v === "object") fn(v);
    });
  }
}

/** Single logo object from transport (or similar) products API. */
export function extractLogoMediaFile(
  mediaFiles: unknown,
  logoKey: "logo",
): MediaFileShape | null {
  if (!mediaFiles || typeof mediaFiles !== "object") return null;
  const logo = (mediaFiles as Record<string, unknown>)[logoKey];
  if (logo == null || typeof logo !== "object") return null;
  const url = pickMediaFileUrl(logo);
  if (!url) return null;
  return { id: mediaFileId(logo), url };
}

/**
 * All product images from `media_files.images` (array or map); deduped by id or normalized URL.
 * Falls back to `media_files.logo` once when `images` is empty (legacy).
 */
export function extractProductImages(mediaFiles: unknown): MediaFileShape[] {
  if (!mediaFiles || typeof mediaFiles !== "object") return [];
  const mf = mediaFiles as Record<string, unknown>;
  const out: MediaFileShape[] = [];
  const seen = new Set<string>();

  const push = (item: unknown) => {
    const url = pickMediaFileUrl(item);
    if (!url) return;
    const id = mediaFileId(item);
    const key = id ? `id:${id}` : `url:${normalizeUrlForDedupe(url)}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ id, url });
  };

  const imgsRaw = mf.images;
  if (imgsRaw != null) {
    forEachMediaItem(imgsRaw, push);
  }
  if (out.length === 0) {
    const logo = mf.logo;
    if (logo != null && typeof logo === "object") push(logo);
  }
  return out;
}

/**
 * Product (and similar): first image from media_files.images as array or map-like object; optional logo fallback.
 */
export function extractPrimaryProductImage(
  mediaFiles: unknown,
): MediaFileShape | null {
  const all = extractProductImages(mediaFiles);
  return all[0] ?? null;
}

export function getProductImageDisplayUrl(
  row: { media_files?: unknown } | Record<string, unknown>,
): string | undefined {
  const mf =
    (row as { media_files?: unknown }).media_files ??
    (row as Record<string, unknown>).media_files;
  const file = extractPrimaryProductImage(mf);
  return resolveDisplayUrl(file?.url);
}

export function getTransportLogoDisplayUrl(
  row: { media_files?: unknown } | Record<string, unknown>,
): string | undefined {
  const mf = (row as { media_files?: unknown }).media_files;
  const file = extractLogoMediaFile(mf, "logo");
  return resolveDisplayUrl(file?.url);
}

/** One empty slot when there are no images; otherwise all product images (no trailing empty row). */
export function productImagesForForm(
  product: { media_files?: unknown } | undefined,
): { id: string | null; url: string }[] {
  const list = extractProductImages(product?.media_files);
  if (list.length === 0) return [{ id: null, url: "" }];
  return list.map((i) => ({
    id: i.id,
    url: i.url || "",
  }));
}

export function productEditSyncFingerprint(
  product:
    | {
        id?: string;
        media_files?: unknown;
        lat?: unknown;
        lng?: unknown;
        name?: string;
        price?: unknown;
      }
    | undefined,
): string {
  if (!product?.id) return "";
  const imgs = extractProductImages(product.media_files);
  const mediaPart = imgs
    .map((i) => `${i.id ?? ""}:${normalizeUrlForDedupe(i.url)}`)
    .sort()
    .join(";");
  return [
    product.id,
    mediaPart,
    String(product.lat ?? ""),
    String(product.lng ?? ""),
    product.name ?? "",
    String(product.price ?? ""),
  ].join("|");
}

/** Edit form: only reset when id or primary image identity changes. */
export function transportEditSyncFingerprint(
  row:
    | {
        id?: string;
        media_files?: unknown;
        lat?: unknown;
        lng?: unknown;
        company_name?: string;
      }
    | undefined,
): string {
  if (!row?.id) return "";
  const file = extractLogoMediaFile(row.media_files, "logo");
  return [
    row.id,
    file?.id ?? "",
    normalizeUrlForDedupe(file?.url),
    String(row.lat ?? ""),
    String(row.lng ?? ""),
    row.company_name ?? "",
  ].join("|");
}
