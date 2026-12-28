import Image from "next/image";
import { CONTACT_EMAIL } from "@/lib/site";
import { LEGAL_LINKS } from "@/lib/legal";

const cols = [
  { title: "Product", links: [{ label: "Features", href: "/#features" }, { label: "Hiring", href: "/#ai" }, { label: "Roles", href: "/#roles" }] },
  { title: "More", links: [{ label: "Security", href: "/#security" }, { label: "FAQ", href: "/#faq" }] },
  { title: "Account", links: [{ label: "Log in", href: "/login" }, { label: "Create account", href: "/signup" }] },
  { title: "Legal", links: LEGAL_LINKS.map(({ label, href }) => ({ label, href })) },
];

export function LandingFooter() {
  return (
    <footer className="border-t border-white/15 bg-[#0e1a20] text-slate-300">
      <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-10 px-6 py-14">
        <div className="flex max-w-[360px] flex-col gap-4">
          <Image src="/logo.svg" alt="HRMony" width={110} height={60} className="h-12 w-auto self-start brightness-0 invert" />
          <p className="text-sm leading-relaxed text-slate-400">
            HR management with AI hiring.
          </p>
          <a href={`mailto:${CONTACT_EMAIL}`} className="self-start rounded-sm text-sm font-semibold text-white underline underline-offset-4 hover:text-[#bfe3f0]">
            {CONTACT_EMAIL}
          </a>
        </div>
        <div className="flex flex-wrap gap-16">
          {cols.map((c) => (
            <nav key={c.title} aria-label={c.title} className="flex flex-col gap-3">
              <div className="font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-slate-400">{c.title}</div>
              {c.links.map((l) => (
                <a key={l.label} href={l.href} className="rounded-sm text-sm font-semibold text-white hover:text-[#bfe3f0]">
                  {l.label}
                </a>
              ))}
            </nav>
          ))}
        </div>
      </div>
      <div className="border-t border-white/15 py-5 text-center text-xs text-slate-400">
        &copy; {new Date().getFullYear()} HRMony. All rights reserved.
      </div>
    </footer>
  );
}
