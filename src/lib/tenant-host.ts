/** Dot-separated DNS labels, at least two, no wildcard or empty label (same rule as the backend) */
const BASE_DOMAIN_PATTERN =
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

function baseDomainOf(raw: string | undefined): string | null {
  const base = (raw ?? "").trim().toLowerCase().replace(/^\./, "").replace(/\.$/, "");
  // An invalid value (e.g. "pk" or "*.hrmony.pk") turns the feature off, as on the backend.
  return BASE_DOMAIN_PATTERN.test(base) ? base : null;
}

export const TENANT_BASE_DOMAIN: string | null = baseDomainOf(process.env.NEXT_PUBLIC_TENANT_BASE_DOMAIN);

export const SUBDOMAIN_REQUIRES_ORGANIZATION = "An address needs an organization name";
const SUBDOMAIN_INVALID =
  "Use 3 to 63 lowercase letters, numbers or single hyphens, starting and ending with a letter or number";
const SUBDOMAIN_RESERVED = "This address is reserved";

/** Keep identical to RESERVED_SUBDOMAINS in the backend's src/common/subdomain.ts. */
const RESERVED_SUBDOMAINS: readonly string[] = [
  "www",
  "api",
  "admin",
  "app",
  "auth",
  "login",
  "signup",
  "mail",
  "email",
  "smtp",
  "ftp",
  "cdn",
  "static",
  "assets",
  "docs",
  "help",
  "support",
  "status",
  "blog",
  "billing",
  "dashboard",
  "superadmin",
  "dev",
  "staging",
  "test",
  "hrmony",
  "link",
  "track",
  "click",
  "webmail",
  "imap",
  "pop",
  "mx",
  "ns",
  "ns1",
  "ns2",
  "autodiscover",
  "autoconfig",
  "portal",
  "sso",
  "beta",
  "demo",
  "media",
  "files",
  "careers",
  "jobs",
  "shop",
  "store",
];

const SUBDOMAIN_PATTERN = /^(?=.{3,63}$)[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function subdomainError(label: string): string | null {
  if (!SUBDOMAIN_PATTERN.test(label)) {
    return SUBDOMAIN_INVALID;
  }
  if (RESERVED_SUBDOMAINS.includes(label)) return SUBDOMAIN_RESERVED;
  return null;
}

export function tenantSubdomainOf(host: string | null): string | null {
  if (!TENANT_BASE_DOMAIN || !host) return null;
  const name = host.toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "");
  const suffix = `.${TENANT_BASE_DOMAIN}`;
  if (!name.endsWith(suffix)) return null;
  const label = name.slice(0, -suffix.length);
  return label.includes(".") || subdomainError(label) ? null : label;
}
