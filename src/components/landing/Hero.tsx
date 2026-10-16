import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "./Reveal";
import { ProductMock } from "./ProductMock";

export function Hero() {
  return (
    <section id="top" className="overflow-hidden">
      <div className="mx-auto grid max-w-[1240px] items-center gap-14 px-6 pb-24 pt-16 lg:grid-cols-[1.05fr_1fr] lg:pt-24">
        <Reveal className="flex flex-col gap-8">
          <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1f5f7a]">
            HR management system, with AI hiring
          </p>
          <h1 className="text-[46px] font-extrabold leading-[0.98] tracking-[-0.045em] text-[#0e1a20] sm:text-[78px]">
            One system for attendance, leave and{" "}
            <span className="underline decoration-[#e2552d] decoration-[6px] underline-offset-[10px]">hiring</span>.
          </h1>
          <p className="max-w-[540px] text-lg leading-relaxed text-[#2c3d46]">
            HRMony replaces the spreadsheets and chat threads most HR teams run on. Employees check in, request leave and raise tickets. HR approves, hires and reports, all in the same place.
          </p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link
              href="/signup"
              className="inline-flex h-14 items-center gap-2 rounded-lg bg-[#0e1a20] px-8 text-base font-bold text-white transition-colors hover:bg-[#1f5f7a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f7a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f5f6f2]"
            >
              Get started
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
            <a
              href="#features"
              className="rounded-sm text-base font-bold text-[#0e1a20] underline decoration-[#0e1a20]/30 underline-offset-8 hover:decoration-[#1f5f7a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f7a]"
            >
              See what is inside
            </a>
          </div>
          <p className="text-sm text-[#4a5b64]">
            Installable on mobile. Role-based access for employees, HR managers and admins.
          </p>
        </Reveal>

        <Reveal delay={0.1} className="min-w-0 lg:-mr-28">
          <ProductMock />
        </Reveal>
      </div>
    </section>
  );
}
