import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Reveal } from "./Reveal";

export function FinalCta() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 pb-24">
      <Reveal>
        <div className="flex flex-col items-center gap-5 rounded-[32px] bg-[#3f6a7e] px-6 py-16 text-center text-white sm:px-10">
          <h2 className="max-w-[720px] text-[34px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[44px]">
            Give your HR team its time back.
          </h2>
          <p className="max-w-[560px] text-lg leading-relaxed text-slate-200">
            Create your workspace and bring attendance, leave and hiring together today.
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="h-[52px] rounded-2xl bg-white px-8 text-base font-extrabold text-slate-900 hover:bg-slate-100">
              <Link href="/signup">Create an account</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-[52px] rounded-2xl border-2 border-[#a9c4d0] bg-transparent px-8 text-base font-bold text-white hover:bg-white/10 hover:text-white">
              <Link href="/login">Log in</Link>
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
