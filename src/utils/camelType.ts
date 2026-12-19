/**
 * Camel `type` values the API accepts for each gender, labelled by
 * `camel.<value>` in i18n. The backend renamed them (castrated → qaoud,
 * breeding_female → laqha, non_breeding_female → bakrah) and rejects the old
 * values with "camel.type is not in the allowed list".
 */
const CAMEL_TYPES_BY_GENDER = {
  male: ["male", "qaoud"],
  female: ["bakrah", "laqha", "maasher", "dariba", "hayel"],
} as const;

export function camelTypeOptions(
  gender: string | null | undefined,
): readonly string[] {
  return gender === "male"
    ? CAMEL_TYPES_BY_GENDER.male
    : CAMEL_TYPES_BY_GENDER.female;
}
