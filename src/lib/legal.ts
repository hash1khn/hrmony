export const LEGAL_LAST_UPDATED = "2026-12-28";

export const LEGAL_LINKS = [
  { label: "Terms of Service", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
] as const;

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
  items?: string[];
}
