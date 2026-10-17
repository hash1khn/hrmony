import type { PublicPlan } from "@/types/plan.types";

/** Cache tag used by the superadmin revalidate route. */
export const PLANS_CACHE_TAG = "plans";

const REVALIDATE_SECONDS = 3600;

/** Shown only when the API cannot be reached, so the page never renders empty because of an outage. */
export const FALLBACK_PLANS: PublicPlan[] = [
  {
    id: -1,
    name: "Starter",
    slug: "starter",
    description: "For small teams getting organised.",
    price_monthly: 29,
    price_yearly: 290,
    currency: "USD",
    is_custom_pricing: false,
    is_featured: false,
    cta_label: "Start free trial",
    trial_days: 14,
    highlights: ["Employee directory", "Attendance and shifts", "Leave management", "Basic payroll"],
    max_users: 25,
    max_jobs: 3,
    max_resumes_per_month: 100,
  },
  {
    id: -2,
    name: "Growth",
    slug: "growth",
    description: "For growing companies that hire and scale.",
    price_monthly: 79,
    price_yearly: 790,
    currency: "USD",
    is_custom_pricing: false,
    is_featured: true,
    cta_label: "Start free trial",
    trial_days: 14,
    highlights: [
      "Everything in Starter",
      "AI resume screening",
      "Advanced payroll and tax slabs",
      "Announcements and tickets",
    ],
    max_users: 100,
    max_jobs: 15,
    max_resumes_per_month: 1000,
  },
  {
    id: -3,
    name: "Enterprise",
    slug: "enterprise",
    description: "For large organisations with custom needs.",
    price_monthly: null,
    price_yearly: null,
    currency: "USD",
    is_custom_pricing: true,
    is_featured: false,
    cta_label: "Contact sales",
    trial_days: 0,
    highlights: [
      "Everything in Growth",
      "Unlimited users, jobs and resumes",
      "Priority support",
      "Custom onboarding",
    ],
    max_users: null,
    max_jobs: null,
    max_resumes_per_month: null,
  },
];

function baseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/$/, "") ||
    process.env.BACKEND_URL?.trim().replace(/\/$/, "") ||
    "http://127.0.0.1:8080"
  );
}

/**
 * Public plans for the landing and pricing pages. Runs on the server and is
 * cached (ISR); the superadmin Plans page revalidates the cache on save.
 * An empty list is a valid answer (superadmin hid every plan). Only a failed
 * request falls back to the built-in defaults.
 */
export async function getPublicPlans(): Promise<PublicPlan[]> {
  try {
    const res = await fetch(`${baseUrl()}/plans/public`, {
      next: { revalidate: REVALIDATE_SECONDS, tags: [PLANS_CACHE_TAG] },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`plans/public responded ${res.status}`);
    const body = (await res.json()) as { data?: PublicPlan[] };
    if (!Array.isArray(body.data)) throw new Error("plans/public returned an unexpected shape");
    return body.data;
  } catch (error) {
    console.error("[pricing] falling back to default plans:", error);
    return FALLBACK_PLANS;
  }
}
