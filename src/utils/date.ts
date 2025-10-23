import { format } from "date-fns";

type DateInput = Date | string | number | null | undefined;

const DEFAULT_DISPLAY_FALLBACK = "--/--/----";

const normalizeDate = (value: DateInput): Date | null => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed;
};

export const formatDateDisplay = (
  value: DateInput,
  fallback: string = DEFAULT_DISPLAY_FALLBACK
): string => {
  const date = normalizeDate(value);
  if (!date) {
    return fallback;
  }

  try {
    return format(date, "dd/MM/yyyy");
  } catch {
    return fallback;
  }
};

export const formatDateInputValue = (value: DateInput): string => {
  const date = normalizeDate(value);
  if (!date) {
    return "";
  }

  try {
    return format(date, "yyyy-MM-dd");
  } catch {
    return "";
  }
};

export const toDateKey = (value: DateInput): string => {
  const date = normalizeDate(value);
  if (!date) {
    return "";
  }

  try {
    return format(date, "yyyy-MM-dd");
  } catch {
    return "";
  }
};
