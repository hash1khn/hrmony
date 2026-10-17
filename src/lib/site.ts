/** Public contact address shown on the marketing site. */
export const CONTACT_EMAIL = "hashirahmedkhan123@gmail.com";

/** Canonical origin used for metadata, sitemap and robots. Set NEXT_PUBLIC_SITE_URL in production. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") || "http://localhost:3000"
);
