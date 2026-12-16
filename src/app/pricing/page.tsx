import type { Metadata } from "next";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { MotionProvider } from "@/components/landing/MotionProvider";
import { Pricing } from "@/components/landing/Pricing";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Pricing - HRMony",
  description:
    "Simple, scalable pricing for HRMony. Compare plans for attendance, leave, payroll and AI-assisted hiring.",
  alternates: { canonical: `${SITE_URL}/pricing` },
};

export default function PricingPage() {
  return (
    <MotionProvider>
      <div data-landing-page className="min-h-screen overflow-x-hidden bg-[#f5f6f2] text-[#0e1a20]">
        <LandingNav />
        <main id="main" className="pt-24">
          <Pricing eyebrow="Pricing" asPage />
        </main>
        <LandingFooter />
      </div>
    </MotionProvider>
  );
}
