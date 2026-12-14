import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-family": [
        {
          font: [
            "display",
            "team-staatliches",
            "team-skranji",
            "team-flamenco",
            "team-nanumBrushScript",
            "team-comicNeue",
          ],
        },
      ],
    },
  },
});

/**
 * Merges conditional class names and resolves Tailwind CSS utility conflicts.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export const GENDER_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
] as const;

/**
 * Validates if a string is a valid email address.
 */
export const isValidEmail = (email: string): boolean => {
  const trimmed = email.trim();
  if (!trimmed || trimmed.includes("..")) return false;
  return /^[^\s@]+@(?:[^\s@.]+\.)+[^\s@.]{2,}$/.test(trimmed);
};

/**
 * Validates if a string is a valid 10-digit US/Canada phone number.
 * Rejects strings containing letters or unrelated symbols instead of stripping them.
 */
export const isValidPhone = (phone: string): boolean => {
  const trimmed = phone.trim();
  if (!trimmed || !/^\+?[0-9()\s.-]+$/.test(trimmed)) {
    return false;
  }
  const digitsOnly = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("+")) {
    return digitsOnly.length === 11 && digitsOnly.startsWith("1");
  }
  return digitsOnly.length === 10 || (digitsOnly.length === 11 && digitsOnly.startsWith("1"));
};

/**
 * Normalizes a phone number to strict E.164 format (+1XXXXXXXXXX) for API payloads.
 */
export const normalizePhoneForAPI = (phone: string): string => {
  let digitsOnly = phone.replace(/\D/g, "");
  if (digitsOnly.length === 10) {
    digitsOnly = "1" + digitsOnly;
  }
  return `+${digitsOnly}`;
};

/**
 * Validates if a string is a valid email or phone number.
 */
export const isValidEmailOrPhone = (identifier: string): boolean => {
  const val = identifier.trim();
  if (!val) return false;

  if (val.includes("@")) {
    return isValidEmail(val);
  }
  return isValidPhone(val);
};

/**
 * Validates names to only allow letters, spaces, hyphens, and apostrophes.
 * Eliminates numbers and security risk characters.
 */
export const isValidName = (name: string): boolean => {
  const val = name.trim();
  if (!val) return false;
  return /^[a-zA-Z\s\-']+$/.test(val);
};

/**
 * Formats a numeric string or partially formatted phone string into (xxx) xxx-xxxx
 */
export const formatPhone = (value: string): string => {
  if (!value) return value;

  let phoneNumber = value.replace(/[^\d]/g, "");

  if (phoneNumber.length === 11 && phoneNumber.startsWith("1")) {
    phoneNumber = phoneNumber.slice(1);
  }

  const phoneNumberLength = phoneNumber.length;
  if (phoneNumberLength === 0) return "";

  if (phoneNumberLength < 4) return `(${phoneNumber}`;
  if (phoneNumberLength < 7) {
    return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
  }
  return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
};

/**
 * Returns the maximum date string (YYYY-MM-DD) allowed for a given minimum age.
 * E.g., getDateOfBirthMax(18) ensures the selected date is at least 18 years ago.
 * Passing 0 returns today's date (cannot be born in the future).
 */
export const getDateOfBirthMax = (minAgeInYears: number): string => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - minAgeInYears);
  return d.toISOString().split("T")[0];
};

/**
 * Validates URLs before rendering in href/src/style attributes, stripping
 * dangerous schemes (javascript:, data:, vbscript:).
 */
export const sanitizeUrl = (url?: string | null): string => {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) {
    return "";
  }
  return trimmed;
};

/**
 * Converts standard YouTube watch, youtu.be, or shorts URLs into a safe embed URL.
 */
export const getYouTubeEmbedUrl = (
  url?: string | null,
  fallbackUrl = "https://www.youtube.com/embed/dQw4w9WgXcQ?controls=0",
): string => {
  if (!url) return fallbackUrl;
  const safe = sanitizeUrl(url);
  if (!safe) return fallbackUrl;
  if (safe.includes("youtube.com/embed/")) return safe;

  let videoId = "";
  try {
    if (safe.includes("youtu.be/")) {
      videoId = safe.split("youtu.be/")[1].split(/[?#]/)[0];
    } else if (safe.includes("youtube.com/watch")) {
      const queryPart = safe.split("?")[1] ?? "";
      const urlParams = new URLSearchParams(queryPart);
      videoId = urlParams.get("v") ?? "";
    } else if (safe.includes("youtube.com/shorts/")) {
      videoId = safe.split("youtube.com/shorts/")[1].split(/[?#]/)[0];
    }
  } catch {
    return fallbackUrl;
  }

  if (videoId && /^[a-zA-Z0-9_-]{1,20}$/.test(videoId)) {
    return `https://www.youtube.com/embed/${videoId}`;
  }
  return safe;
};

/**
 * Normalizes section/display titles to uppercase.
 */
export const toUpperTitle = (str?: string | null): string => {
  if (!str) return "";
  return str.toUpperCase();
};

/**
 * Capitalizes the first character of a trimmed string.
 */
export const capitalizeFirst = (str?: string | null): string => {
  if (!str) return "";
  const trimmed = str.trim();
  if (trimmed.length === 0) return "";
  return trimmed[0].toUpperCase() + trimmed.slice(1);
};

/**
 * Derives uppercase initials from first/last names with a configurable fallback.
 */
export const getInitials = (
  firstName?: string | null,
  lastName?: string | null,
  fallback = "U",
): string => {
  const first = firstName?.trim()?.[0] ?? "";
  const last = lastName?.trim()?.[0] ?? "";
  const combined = `${first}${last}`.toUpperCase();
  return combined || fallback;
};
