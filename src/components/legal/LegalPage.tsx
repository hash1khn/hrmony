import { SkipLink } from "@/components/SkipLink";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { MotionProvider } from "@/components/landing/MotionProvider";
import { LEGAL_LAST_UPDATED, type LegalSection } from "@/lib/legal";

const link =
  "rounded-sm text-[#1f5f7a] underline underline-offset-4 hover:text-[#0e1a20] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5f7a]";

export function LegalPage({ title, intro, sections }: { title: string; intro: string; sections: LegalSection[] }) {
  return (
    <MotionProvider>
      <div data-landing-page className="min-h-screen overflow-x-hidden bg-[#f5f6f2] text-[#0e1a20]">
        <SkipLink />
        <LandingNav />
        <main id="main" className="mx-auto w-full max-w-[760px] px-6 pb-20 pt-32">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-4 text-base leading-relaxed text-[#2c3d46]">{intro}</p>
          <p className="mt-2 text-sm text-[#5f7079]">Last updated {LEGAL_LAST_UPDATED}</p>

          <nav aria-label="On this page" className="mt-8 rounded-lg border border-[#0e1a20]/15 bg-white p-5">
            <ol className="list-decimal space-y-2 pl-5 text-sm">
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className={link}>
                    {s.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {sections.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-heading`} className="mt-10 scroll-mt-28">
              <h2 id={`${s.id}-heading`} className="text-xl font-semibold">
                {i + 1}. {s.heading}
              </h2>
              {s.paragraphs.map((p) => (
                <p key={p} className="mt-3 text-base leading-relaxed text-[#2c3d46]">
                  {p}
                </p>
              ))}
              {s.items && (
                <ul className="mt-3 list-disc space-y-2 pl-6 text-base leading-relaxed text-[#2c3d46]">
                  {s.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </main>
        <LandingFooter />
      </div>
    </MotionProvider>
  );
}
