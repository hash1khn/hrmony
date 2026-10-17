import { Reveal } from "./Reveal";
import { PricingCards } from "./PricingCards";
import { getPublicPlans } from "@/lib/plans-server";
import { CONTACT_EMAIL } from "@/lib/site";

/** Server component: plans are fetched at build/ISR time, not in the browser. */
export async function Pricing({ eyebrow = "05 / Pricing", asPage = false }: { eyebrow?: string; asPage?: boolean }) {
  const plans = await getPublicPlans();
  const Heading = asPage ? "h1" : "h2";

  return (
    <section id="pricing" className="mx-auto max-w-[1240px] scroll-mt-24 px-6 py-24">
      <Reveal>
        <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1f5f7a]">{eyebrow}</p>
        <Heading className="mt-5 max-w-[760px] text-[38px] font-extrabold leading-[1.02] tracking-[-0.04em] text-[#0e1a20] sm:text-[52px]">
          Simple pricing that scales with your team.
        </Heading>
        <p className="mt-5 max-w-[560px] text-lg leading-relaxed text-[#2c3d46]">
          Pick a plan to start. You can change it as your headcount and hiring grow.
        </p>
      </Reveal>

      {plans.length > 0 ? (
        <PricingCards plans={plans} contactEmail={CONTACT_EMAIL} />
      ) : (
        <p className="mt-10 text-base text-[#2c3d46]">
          Pricing is available on request.{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="font-bold text-[#0e1a20] underline underline-offset-4 hover:text-[#1f5f7a]"
          >
            Contact us
          </a>
          .
        </p>
      )}
    </section>
  );
}
