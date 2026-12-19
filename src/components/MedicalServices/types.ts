import { Meta } from "@/components/common/Pagination/types";
import {
  forEachMediaItem,
  mediaFileId,
  normalizeUrlForDedupe,
  pickMediaFileUrl,
  resolveDisplayUrl,
} from "@/lib/mediaResolution";

export type { MediaFileShape } from "@/lib/mediaResolution";
export {
  pickMediaFileUrl,
  mediaFileId,
} from "@/lib/mediaResolution";

export interface MedicalMediaFile {
  id: string | null;
  url: string;
}

export interface MedicalServicePackage {
  name: string;
  price: number;
}

export interface MedicalServices {
  id: string;
  doctor_name: string;
  phone_number: string;
  whatsapp_number: string;
  description: string;
  animal_type: "horse" | "camel";
  lat?: number | string | null;
  lng?: number | string | null;
  /** Legacy / alternate API shape */
  city?: City;
  state?: { id: string; name: string };
  specialty: { id: string; name: string };
  /** Nested packages (list/show); items are `name` + `price` only — no package id in API */
  packages?: MedicalServicePackage[];
  media_files?: {
    image?: MedicalMediaFile | Record<string, unknown>;
    images?: MedicalMediaFile[] | Record<string, unknown> | unknown[];
  };
  /** Legacy list/show payloads */
  media?: unknown[];
}

export interface MedicalIndexPayload {
  states: { id: string; name: string }[];
  specialties: { id: string; name: string }[];
  medical_services: { data: MedicalServices[]; meta?: Meta };
}

export interface City {
  id: string;
  name: string;
  country?: { id: string; name: string };
}
export interface Specialty {
  id: string;
  name: string;
}

/** @deprecated Use resolveDisplayUrl from @/lib/mediaResolution */
export function resolveMedicalDisplayUrl(url: string | undefined): string | undefined {
  return resolveDisplayUrl(url);
}

/**
 * Prefer `media_files.images` only; then legacy `media_files.image`; then root `media` — never merge all three.
 * Dedupe by media id when present, else normalized URL.
 */
export function extractMedicalImages(
  m?: Partial<MedicalServices> | Record<string, unknown>,
): MedicalMediaFile[] {
  if (!m || typeof m !== "object") return [];
  const row = m as Record<string, unknown>;
  const out: MedicalMediaFile[] = [];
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

  const mf = row.media_files;
  if (mf && typeof mf === "object") {
    const files = mf as Record<string, unknown>;
    if (files.images != null) {
      forEachMediaItem(files.images, push);
    }
    if (out.length === 0 && files.image != null) {
      push(files.image);
    }
  }

  if (out.length === 0) {
    const mediaRoot = row.media;
    if (Array.isArray(mediaRoot)) {
      mediaRoot.forEach(push);
    }
  }

  return out;
}

/** Stable key so edit form only resets when server media set / id actually changes. */
export function medicalEditSyncFingerprint(
  m?: MedicalServices | Record<string, unknown>,
): string {
  if (!m || typeof m !== "object") return "";
  const id = String((m as MedicalServices).id ?? "");
  const imgs = extractMedicalImages(m);
  const body = imgs
    .map((i) => `${i.id ?? ""}:${normalizeUrlForDedupe(i.url)}`)
    .sort()
    .join(";");
  const pkgs = Array.isArray((m as MedicalServices).packages)
    ? (m as MedicalServices).packages!
    : [];
  const pkgPart = pkgs
    .map((p) => `${String(p.name ?? "")}:${String(p.price ?? "")}`)
    .sort()
    .join(";");
  return `${id}|${body}|pkg:${pkgPart}`;
}

export function getMedicalImageUrl(m: MedicalServices | Record<string, unknown>): string | undefined {
  const first = extractMedicalImages(m as Partial<MedicalServices>)[0]?.url;
  return resolveDisplayUrl(first);
}

/** Form rows for packages (string price for controlled inputs). */
export function medicalPackagesForForm(
  m?: MedicalServices | Record<string, unknown>,
): { name: string; price: string }[] {
  const row = m as MedicalServices | undefined;
  const pkgs = row?.packages;
  if (!Array.isArray(pkgs) || pkgs.length === 0) return [];
  return pkgs.map((p) => ({
    name: String(p.name ?? ""),
    price:
      p.price === null || p.price === undefined ? "" : String(p.price),
  }));
}

export function medicalPackagesCount(m?: MedicalServices): number {
  if (!m?.packages || !Array.isArray(m.packages)) return 0;
  return m.packages.length;
}

/** One empty slot when there are no images; otherwise only real images (no trailing empty row). */
export function medicalImagesForForm(m?: MedicalServices | Record<string, unknown>) {
  const list = extractMedicalImages(m);
  if (list.length === 0) return [{ id: null, url: "" }];
  return list.map((i) => ({
    id: i.id,
    url: i.url || "",
  }));
}
