import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { LEGAL_LINKS, type LegalSection } from "@/lib/legal";
import { PRIVACY_SECTIONS } from "@/lib/legalPrivacy";
import { TERMS_SECTIONS } from "@/lib/legalTerms";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/site";

const root = path.resolve(import.meta.dirname, "../..");

const pageExists = (href: string) => existsSync(path.join(root, "src/app", href, "page.tsx"));

const textOf = (sections: LegalSection[]) =>
  sections.flatMap((s) => [s.heading, ...s.paragraphs, ...(s.items ?? [])]).join("\n");

const documents: Array<[string, LegalSection[]]> = [
  ["terms", TERMS_SECTIONS],
  ["privacy", PRIVACY_SECTIONS],
];

describe.each(documents)("%s sections", (_name, sections) => {
  it("has at least 6 sections with unique slug ids and real paragraphs", () => {
    expect(sections.length).toBeGreaterThanOrEqual(6);
    const ids = sections.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of sections) {
      expect(s.id).toMatch(/^[a-z0-9-]+$/);
      expect(s.heading.trim()).not.toBe("");
      expect(s.paragraphs.length).toBeGreaterThanOrEqual(1);
      for (const p of s.paragraphs) expect(p.trim()).not.toBe("");
    }
  });

  it("has no em dash, retention period or jurisdiction claim", () => {
    const text = textOf(sections);
    expect(text).not.toContain(String.fromCharCode(8212));
    expect(text).not.toMatch(/\b\d+ (days|months|years)\b/);
    expect(text).not.toMatch(/GDPR|HIPAA/);
  });
});

describe("privacy content", () => {
  it("names the data collected and the contact address", () => {
    expect(textOf(PRIVACY_SECTIONS)).toContain(CONTACT_EMAIL);
    const collect = PRIVACY_SECTIONS.find((s) => s.id === "what-we-collect");
    const text = textOf(collect ? [collect] : []).toLowerCase();
    expect(text).toContain("name");
    expect(text).toContain("email");
  });
});

describe("legal links", () => {
  it("every LEGAL_LINKS href has a page on disk", () => {
    for (const l of LEGAL_LINKS) expect(pageExists(l.href)).toBe(true);
  });

  it("control: a fake href has no page", () => {
    expect(pageExists("/does-not-exist")).toBe(false);
  });

  it("sitemap lists both legal pages", () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls).toContain(`${SITE_URL}/terms`);
    expect(urls).toContain(`${SITE_URL}/privacy`);
  });

  it("signup consent links take their hrefs from LEGAL_LINKS", () => {
    const src = readFileSync(path.join(root, "src/app/signup/page.tsx"), "utf8");
    expect(src).toContain("LEGAL_LINKS[0].href");
    expect(src).toContain("LEGAL_LINKS[1].href");
    expect(LEGAL_LINKS.map((l) => l.href)).toEqual(["/terms", "/privacy"]);
  });
});
