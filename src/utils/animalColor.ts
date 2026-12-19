import z from "zod";
import { t as i18nT } from "i18next";

export type AnimalColorOption = { id: string | number; name: string };

export function hasAnimalColorOptions(
  colors: AnimalColorOption[] | null | undefined,
): colors is AnimalColorOption[] {
  return Array.isArray(colors) && colors.length > 0;
}

export function hasDisplayableAnimalColor(
  color: string | null | undefined,
): boolean {
  return typeof color === "string" && color.trim().length > 0;
}

/** Every camel needs a color. */
export function animalColorIdSchema() {
  return z.string().min(1, i18nT("validation.required"));
}
