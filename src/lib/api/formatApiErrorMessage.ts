import type { ApiResponseError } from "@/CubeFetcher/types";

function firstValidationMessage(errors: unknown): string | undefined {
  if (!errors || typeof errors !== "object") return undefined;
  for (const value of Object.values(errors as Record<string, unknown>)) {
    if (typeof value === "string" && value.trim()) return value;
    if (Array.isArray(value)) {
      const first = value.find((item) => typeof item === "string" && item.trim());
      if (typeof first === "string") return first;
    }
  }
  return undefined;
}

export function formatApiErrorMessage(error: unknown, fallback = "Request failed") {
  if (!error || typeof error !== "object") return fallback;
  const apiError = error as Partial<ApiResponseError>;
  if (typeof apiError.message === "string" && apiError.message.trim()) {
    return apiError.message;
  }
  const nestedErrors = apiError.errors as unknown;
  if (typeof nestedErrors === "string") {
    const text = nestedErrors.trim();
    if (text) return text;
  }
  if (nestedErrors && typeof nestedErrors === "object") {
    const root = nestedErrors as Record<string, unknown>;
    if (typeof root.message === "string" && root.message.trim()) {
      return root.message;
    }
    const validation = firstValidationMessage(root.errors ?? root);
    if (validation) return validation;
  }
  return fallback;
}
