import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "./Reveal";

export function FinalCta() {
  return (
    <section className="bg-[#0e1a20] text-white">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-10 px-6 py-24">
        <Reveal className="max-w-[760px]">
          <h2 className="text-[40px] font-extrabold leading-[1] tracking-[-0.045em] sm:text-[68px]">
            Stop running HR out of spreadsheets.
          </h2>
          <p className="mt-6 max-w-[520px] text-lg leading-relaxed text-slate-300">
            Create your workspace and bring attendance, leave and hiring into one system.
          </p>
        </Reveal>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link
            href="/signup"
            className="inline-flex h-14 items-center gap-2 rounded-lg bg-white px-8 text-base font-bold text-[#0e1a20] transition-colors hover:bg-[#bfe3f0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e1a20]"
          >
            Create an account
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
          <Link
            href="/login"
            className="rounded-sm text-base font-bold text-white underline decoration-white/40 underline-offset-8 hover:decoration-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Log in
          </Link>
        </div>
      </div>
    </section>
  );
}
