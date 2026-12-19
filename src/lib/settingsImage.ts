/**
 * Logos live in general settings, where a saved image is written as
 * `[{ collection_name: "logo", url }]` but read back as `{ url }`, a bare URL,
 * or a JSON string of any of those. Everything that renders a logo normalizes
 * through here so it keeps working whichever shape the API returns.
 */

import { resolveDisplayUrl } from "@/lib/mediaResolution";

/**
 * Setting key -> where that logo is rendered. The keys are historical and stay
 * as they are so already-uploaded images keep resolving: `colored_logo` is the
 * dashboard logo, `white_logo` the home-page app logo.
 */
export const LOGO_KEYS = {
  /** Website header (homepage top corner). */
  main: "main_logo",
  /** This dashboard's sidebar and mobile header. */
  dashboard: "colored_logo",
  /** Website home page, beside the "Qawafel app" block. The website FOOTER logo
   *  is not here - it is owned by the dashboard's Footers screen. */
  app: "white_logo",
  /** Reserved — not rendered anywhere yet. */
  inverted: "inverted_logo",
} as const;

export interface SettingImageFile {
  id?: string | number | null;
  url: string;
}

function pickUrl(candidate: Record<string, unknown>): string | undefined {
  for (const key of ["url", "full_url", "original_url", "file_url"]) {
    const v = candidate[key];
    if (typeof v === "string" && v.trim()) return v.trim();
    // Some payloads nest one level deeper: { url: { url } }
    if (v && typeof v === "object") {
      const nested = (v as Record<string, unknown>).url;
      if (typeof nested === "string" && nested.trim()) return nested.trim();
    }
  }
  return undefined;
}

/**
 * Normalize any stored image-setting shape to `{ id?, url }`.
 * Returns `undefined` when the setting is empty or unrecognized.
 */
export const extractSettingImage = (
  raw: unknown,
): SettingImageFile | undefined => {
  let candidate: unknown = raw;

  if (typeof candidate === "string") {
    const trimmed = candidate.trim();
    if (!trimmed) return undefined;
    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        candidate = JSON.parse(trimmed);
      } catch {
        return { url: trimmed };
      }
    } else {
      return { url: trimmed };
    }
  }

  if (Array.isArray(candidate)) {
    for (const item of candidate) {
      const found = extractSettingImage(item);
      if (found) return found;
    }
    return undefined;
  }

  if (!candidate || typeof candidate !== "object") return undefined;
  const obj = candidate as Record<string, unknown>;
  const url = pickUrl(obj);
  if (!url) return undefined;
  return { id: (obj.id as string | number | null) ?? null, url };
};

/** Absolute URL for an image setting, ready for `<img src>`. */
export const settingImageUrl = (raw: unknown): string | undefined =>
  resolveDisplayUrl(extractSettingImage(raw)?.url);
