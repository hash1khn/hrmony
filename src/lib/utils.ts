import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const toErrorMessage = (err: unknown, fallback: string) =>
  typeof err === "string" && err ? err : err instanceof Error && err.message ? err.message : fallback;

export const isWholeNumber = (value: string) => /^\d+$/.test(value);

export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
