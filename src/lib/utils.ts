import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge the named z-index scale from tailwind.config.ts so a caller's
// z-* class replaces the component default instead of being appended next to it.
const twMerge = extendTailwindMerge({
  extend: { classGroups: { z: [{ z: ["header", "overlay", "popover", "toast"] }] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const toErrorMessage = (err: unknown, fallback: string) =>
  typeof err === "string" && err ? err : err instanceof Error && err.message ? err.message : fallback;

export const isWholeNumber = (value: string) => /^\d+$/.test(value);

export const plural = (n: number, singular: string, pluralForm = `${singular}s`) =>
  `${n} ${n === 1 ? singular : pluralForm}`;

export const parseLocation = (notes?: string | null) => /^Location: (.+)$/.exec(notes ?? "")?.[1] ?? "Office";

const EMPLOYMENT_TYPE_LABELS: Record<string, string> = {
  permanent: "Permanent",
  contract: "Contract",
  intern: "Intern",
  trainee: "Trainee",
};

export const employmentTypeLabel = (type?: string | null) =>
  type ? (EMPLOYMENT_TYPE_LABELS[type] ?? type) : String.fromCharCode(8212);

export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
