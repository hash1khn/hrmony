import { AuthRedirect } from "./AuthRedirect";
import { MotionProvider } from "./MotionProvider";
import { ScrollProgress } from "./ScrollProgress";
import { LandingNav } from "./LandingNav";
import { Hero } from "./Hero";
import { Features } from "./Features";
import { AiHiring } from "./AiHiring";
import { Roles } from "./Roles";
import { Security } from "./Security";
import { Pricing } from "./Pricing";
import { Faq } from "./Faq";
import { FinalCta } from "./FinalCta";
import { LandingFooter } from "./LandingFooter";

export function LandingPage() {
  return (
    <MotionProvider>
    <div data-landing-page className="min-h-screen overflow-x-hidden bg-[#f5f6f2] text-[#0e1a20]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#0e1a20] focus:px-5 focus:py-3 focus:font-bold focus:text-white focus:shadow-lg"
      >
        Skip to content
      </a>
      <ScrollProgress />
      <AuthRedirect />
      <LandingNav />
      <main id="main">
        <Hero />
        <Features />
        <AiHiring />
        <Roles />
        <Security />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <LandingFooter />
    </div>
    </MotionProvider>
  );
}
