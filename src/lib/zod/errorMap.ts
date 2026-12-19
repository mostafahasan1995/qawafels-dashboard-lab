import { z } from "zod";
import i18next from "i18next";

/**
 * Custom Zod error map for Arabic/English validation messages
 * Works with Zod v4 - uses 'origin' instead of 'type'
 */
export const customErrorMap = (
  issue: z.ZodIssue,
  ctx?: { defaultError?: string },
) => {
  const lang = i18next.language || "ar";
  const fallbackDefaultError = ctx?.defaultError ?? "Invalid input";

  // Handle too_small (required fields, min length)
  if (issue.code === "too_small") {
    const origin = (issue as any).origin || (issue as any).type;

    // Required field (min 1 character)
    if (issue.minimum === 1 && (origin === "string" || !origin)) {
      return {
        message: lang === "ar" ? "هذا الحقل مطلوب" : "This field is required",
      };
    }

    // Min length for strings
    if (origin === "string") {
      return {
        message:
          lang === "ar"
            ? `يجب أن يحتوي على ${issue.minimum} حرف على الأقل`
            : `Must be at least ${issue.minimum} characters`,
      };
    }

    // Min items for arrays
    if (origin === "array") {
      return {
        message:
          lang === "ar"
            ? `يجب اختيار ${issue.minimum} عنصر على الأقل`
            : `Must select at least ${issue.minimum} items`,
      };
    }

    // Min value for numbers
    if (origin === "number") {
      return {
        message:
          lang === "ar"
            ? `يجب أن يكون أكبر من ${issue.minimum}`
            : `Must be greater than ${issue.minimum}`,
      };
    }
  }

  // Handle too_big (max length, max value)
  if (issue.code === "too_big") {
    const origin = (issue as any).origin || (issue as any).type;

    if (origin === "string") {
      return {
        message:
          lang === "ar"
            ? `يجب ألا يتجاوز ${issue.maximum} حرف`
            : `Must not exceed ${issue.maximum} characters`,
      };
    }

    if (origin === "number") {
      return {
        message:
          lang === "ar"
            ? `يجب أن يكون أقل من ${issue.maximum}`
            : `Must be less than ${issue.maximum}`,
      };
    }
  }

  // Handle invalid_type (undefined = required)
  if (issue.code === "invalid_type") {
    const input = (issue as any).input;
    const received = (issue as any).received;
    if (
      input === undefined ||
      input === null ||
      received === "undefined" ||
      received === "null"
    ) {
      return {
        message: lang === "ar" ? "هذا الحقل مطلوب" : "This field is required",
      };
    }
    return {
      message:
        lang === "ar"
          ? `نوع البيانات غير صحيح`
          : `Invalid type, expected ${issue.expected}`,
    };
  }

  // Handle invalid_format (email, url, etc.) - Zod v4
  if (issue.code === "invalid_format") {
    const format = (issue as any).format;
    if (format === "email") {
      return {
        message:
          lang === "ar"
            ? "البريد الإلكتروني غير صالح"
            : "Invalid email address",
      };
    }
    if (format === "url") {
      return {
        message: lang === "ar" ? "الرابط غير صالح" : "Invalid URL",
      };
    }
  }

  // Handle custom errors (from .refine())
  if (issue.code === "custom") {
    // Keep custom messages as-is (they're already translated in schema)
    return { message: issue.message || fallbackDefaultError };
  }

  // Default fallback
  return { message: fallbackDefaultError };
};

/**
 * Initialize custom error map for Zod
 * Call this once in your app initialization
 */
export const initZodErrorMap = () => {
  z.setErrorMap(customErrorMap as any);
};
