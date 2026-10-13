import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Reveal } from "./Reveal";
import { ProductMock } from "./ProductMock";

export function Hero() {
  return (
    <section id="top" className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-14 px-6 pb-24 pt-14">
      <Reveal className="flex min-w-0 flex-[1_1_440px] flex-col gap-6">
        <span className="self-start rounded-full bg-[#e1ecf0] px-3.5 py-1.5 text-[13px] font-bold tracking-wide text-[#2f5568]">
          AI-enhanced human resource management
        </span>
        <h1 className="text-[40px] font-extrabold leading-[1.05] tracking-[-0.035em] text-slate-900 sm:text-[60px]">
          Run your people operations in one calm place.
        </h1>
        <p className="max-w-[520px] text-lg leading-relaxed text-slate-600">
          Attendance, leave, shifts, support tickets and hiring, with an AI assistant that screens resumes and schedules interviews for you.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Button asChild size="lg" className="h-[52px] rounded-2xl bg-[#3f6a7e] px-7 text-base font-bold text-white hover:bg-[#2f5568]">
            <Link href="/signup">Start with HRMony</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-[52px] rounded-2xl border-2 border-slate-300 bg-transparent px-7 text-base font-bold">
            <a href="#features">See how it works</a>
          </Button>
        </div>
        <p className="text-sm text-slate-500">
          Built for HR managers, admins and employees. Works on desktop and as an installable mobile app.
        </p>
      </Reveal>
      <Reveal delay={0.1} className="min-w-0 flex-[1_1_440px]">
        <ProductMock />
      </Reveal>
    </section>
  );
}
