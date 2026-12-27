"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import type { PublicPlan } from "@/types/plan.types";

type Billing = "monthly" | "yearly";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f7a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f5f6f2]";

function formatPrice(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
}

function limitLines(plan: PublicPlan): string[] {
  const lines: string[] = [];
  const add = (limit: number | null, singular: string, suffix = "") =>
    lines.push(limit === null ? `Unlimited ${singular}` : `Up to ${limit.toLocaleString("en-US")} ${singular}${suffix}`);
  add(plan.max_users, "users");
  add(plan.max_jobs, "job postings");
  add(plan.max_resumes_per_month, "resumes screened", " / month");
  return lines;
}

function savingsPercent(plan: PublicPlan): number | null {
  if (plan.price_monthly === null || plan.price_yearly === null || plan.price_monthly <= 0) return null;
  const pct = Math.round((1 - plan.price_yearly / (plan.price_monthly * 12)) * 100);
  return pct > 0 ? pct : null;
}

export function PricingCards({ plans, contactEmail }: { plans: PublicPlan[]; contactEmail: string }) {
  const [billing, setBilling] = useState<Billing>("monthly");
  const showToggle = plans.some((p) => !p.is_custom_pricing && p.price_yearly !== null);

  return (
    <div>
      {showToggle && (
        <div
          role="group"
          aria-label="Billing period"
          className="mt-10 inline-flex rounded-lg border border-[#d9dcd4] bg-white p-1"
        >
          {(["monthly", "yearly"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={billing === option}
              onClick={() => setBilling(option)}
              className={`min-h-[44px] rounded-md px-5 text-sm font-bold capitalize transition-colors ${focusRing} ${
                billing === option ? "bg-[#0e1a20] text-white" : "text-[#2c3d46] hover:text-[#0e1a20]"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      )}

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => {
          const featured = plan.is_featured;
          const amount = billing === "monthly" ? plan.price_monthly : plan.price_yearly;
          const savings = savingsPercent(plan);
          const customPrice = plan.is_custom_pricing || plan.price_monthly === null;
          const ctaHref = customPrice
            ? `mailto:${contactEmail}?subject=${encodeURIComponent(`${plan.name} plan enquiry`)}`
            : `/signup${plan.slug ? `?plan=${encodeURIComponent(plan.slug)}` : ""}`;
          const ctaLabel = plan.cta_label || (customPrice ? "Contact sales" : "Get started");

          return (
            <div key={plan.id} className="h-full">
              <article
                className={`flex h-full flex-col rounded-2xl border p-8 ${
                  featured
                    ? "border-[#0e1a20] bg-[#0e1a20] text-white"
                    : "border-[#d9dcd4] bg-white text-[#0e1a20]"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xl font-extrabold tracking-[-0.02em]">{plan.name}</h3>
                  {featured && (
                    <span className="rounded-full bg-[#bfe3f0] px-3 py-1 text-xs font-bold text-[#0e1a20]">
                      Most popular
                    </span>
                  )}
                </div>
                {plan.description && (
                  <p className={`mt-2 text-[15px] leading-relaxed ${featured ? "text-slate-300" : "text-[#2c3d46]"}`}>
                    {plan.description}
                  </p>
                )}

                <div className="mt-6 min-h-[72px]">
                  {customPrice ? (
                    <p className="text-[34px] font-extrabold leading-none tracking-[-0.04em]">Custom</p>
                  ) : amount === null ? (
                    <p className="pt-3 text-base font-semibold">Monthly billing only</p>
                  ) : (
                    <>
                      <p className="flex items-baseline gap-1">
                        <span className="text-[44px] font-extrabold leading-none tracking-[-0.045em]">
                          {formatPrice(amount, plan.currency)}
                        </span>
                        <span className={`text-sm font-semibold ${featured ? "text-slate-300" : "text-[#2c3d46]"}`}>
                          / {billing === "monthly" ? "month" : "year"}
                        </span>
                      </p>
                      <p className={`mt-2 min-h-5 text-sm font-semibold ${featured ? "text-[#bfe3f0]" : "text-[#1f5f7a]"}`}>
                        {[
                          billing === "yearly" && savings ? `Save ${savings}% vs monthly` : "",
                          plan.trial_days > 0 ? `${plan.trial_days}-day free trial` : "",
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </>
                  )}
                </div>

                <Link
                  href={ctaHref}
                  className={`mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-lg px-6 text-base font-bold transition-colors ${
                    featured
                      ? "bg-white text-[#0e1a20] hover:bg-[#bfe3f0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e1a20]"
                      : `bg-[#0e1a20] text-white hover:bg-[#1f5f7a] ${focusRing}`
                  }`}
                >
                  {ctaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <ul className={`mt-8 space-y-3 border-t pt-6 text-[15px] ${featured ? "border-white/15" : "border-[#d9dcd4]"}`}>
                  {[...limitLines(plan), ...plan.highlights].map((line) => (
                    <li key={line} className="flex items-start gap-3">
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${featured ? "text-[#bfe3f0]" : "text-[#1f5f7a]"}`}
                        aria-hidden="true"
                      />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          );
        })}
      </div>
    </div>
  );
}
