import z from "zod";

/** Canonical vaccination status used across the admin UI and sent to the API. */
export const VACCINATION_STATUS_VALUES = [
  "vaccinated",
  "unvaccinated",
  "unsure",
] as const;

/** Canonical union for animal vaccination in forms, cards, and API payloads. */
export type VaccinationStatus = (typeof VACCINATION_STATUS_VALUES)[number];

/** Values the API or transitional validation may still send. */
export type RawVaccinationStatusInput =
  | VaccinationStatus
  | "unknown"
  | string
  | null
  | undefined;

export type AnimalVaccinationSource = {
  vaccination_status?: RawVaccinationStatusInput;
  /** Legacy boolean; maps to vaccinated / unvaccinated / unsure when no usable enum. */
  is_pregnant?: boolean | null;
};

export const vaccinationStatusSchema = z.enum(VACCINATION_STATUS_VALUES);

export function isVaccinationStatus(
  value: unknown,
): value is VaccinationStatus {
  return (
    typeof value === "string" &&
    (VACCINATION_STATUS_VALUES as readonly string[]).includes(value)
  );
}

/**
 * Normalize API/legacy shapes to a single canonical status.
 * Precedence: explicit `vaccination_status` string when recognized; otherwise legacy `is_pregnant`.
 */
export function normalizeVaccinationStatus(
  input: AnimalVaccinationSource | null | undefined,
): VaccinationStatus {
  if (!input) return "unsure";

  const raw = input.vaccination_status;
  if (typeof raw === "string") {
    const v = raw.trim().toLowerCase();
    if (v === "unknown") return "unsure";
    if (
      v === "vaccinated" ||
      v === "unvaccinated" ||
      v === "unsure"
    ) {
      return v;
    }
  }

  if (input.is_pregnant === true) return "vaccinated";
  if (input.is_pregnant === false) return "unvaccinated";
  return "unsure";
}

/**
 * Read canonical status from `vaccination_status` and/or legacy `is_pregnant`.
 * Prefer a recognized `vaccination_status` string; otherwise fall back to legacy boolean.
 */
export function readAnimalVaccinationStatus(
  animal: Partial<AnimalVaccinationSource> | null | undefined,
): VaccinationStatus {
  return normalizeVaccinationStatus(animal ?? undefined);
}

/** Explicit alias for call sites that emphasize reading from either API field. */
export const readVaccinationStatusFromAnimalFields =
  readAnimalVaccinationStatus;

const I18N_PREFIX = "animal.vaccinationStatus" as const;

/** i18n key for the field heading (e.g. `animal.vaccinationStatus.field`). */
export function vaccinationStatusFieldLabelKey(): `${typeof I18N_PREFIX}.field` {
  return `${I18N_PREFIX}.field`;
}

/** i18n key for a canonical value label. */
export function vaccinationStatusValueLabelKey(
  status: VaccinationStatus,
): `${typeof I18N_PREFIX}.${VaccinationStatus}` {
  return `${I18N_PREFIX}.${status}`;
}

export type VaccinationStatusFormOption = {
  value: VaccinationStatus;
  /** Pass to i18n, e.g. `t(option.labelKey)` */
  labelKey: `${typeof I18N_PREFIX}.${VaccinationStatus}`;
};

export const VACCINATION_STATUS_FORM_OPTIONS: readonly VaccinationStatusFormOption[] =
  VACCINATION_STATUS_VALUES.map((value) => ({
    value,
    labelKey: `${I18N_PREFIX}.${value}`,
  }));
