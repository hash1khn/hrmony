import { AuthRedirect } from "./AuthRedirect";
import { LandingNav } from "./LandingNav";
import { Hero } from "./Hero";
import { Features } from "./Features";
import { AiHiring } from "./AiHiring";
import { Roles } from "./Roles";
import { Faq } from "./Faq";
import { FinalCta } from "./FinalCta";
import { LandingFooter } from "./LandingFooter";

export function LandingPage() {
  return (
    <div className="min-h-screen scroll-smooth bg-[#f5f8f9] text-slate-900">
      <AuthRedirect />
      <LandingNav />
      <main>
        <Hero />
        <Features />
        <AiHiring />
        <Roles />
        <Faq />
        <FinalCta />
      </main>
      <LandingFooter />
    </div>
  );
}
