import { clsx, type ClassValue } from "clsx";
import { FieldPath, FieldValues, UseFormGetFieldState } from "react-hook-form";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
export function dirtyValues(dirtyFields: any, allValues: any): any {
  if (dirtyFields === true) {
    return allValues;
  }

  if (!dirtyFields || typeof dirtyFields !== "object") {
    return undefined;
  }

  // Handle arrays
  if (Array.isArray(dirtyFields) && Array.isArray(allValues)) {
    const arr = dirtyFields
      .map((dirty, i) => dirtyValues(dirty, allValues[i]))
      .filter((v) => v !== undefined);

    return arr.length ? arr : undefined;
  }

  // Handle objects
  const result = Object.entries(dirtyFields)
    .map(([key, value]) => [key, dirtyValues(value, allValues?.[key])])
    .filter(([, value]) => value !== undefined);

  return result.length ? Object.fromEntries(result) : undefined;
}

export function getDirtyValues<T extends FieldValues>(
  getFieldState: UseFormGetFieldState<T>,
  values: any,
  path = "",
): any {
  if (values == null) return undefined;

  // ---------- arrays ----------
  if (Array.isArray(values)) {
    const arr = values
      .map((item, idx) =>
        getDirtyValues(getFieldState, item, path ? `${path}.${idx}` : `${idx}`),
      )
      .filter((v) => v !== undefined);

    return arr.length ? arr : undefined;
  }

  // ---------- objects ----------
  if (typeof values === "object") {
    const result: any = {};

    Object.entries(values).forEach(([key, value]) => {
      const fieldPath = path ? `${path}.${key}` : key;

      const nested = getDirtyValues(getFieldState, value, fieldPath);

      if (nested !== undefined) {
        result[key] = nested;
      }
    });

    return Object.keys(result).length ? result : undefined;
  }

  // ---------- primitive field ----------
  const state = getFieldState(path as FieldPath<T>);
  return state.isDirty ? values : undefined;
}
