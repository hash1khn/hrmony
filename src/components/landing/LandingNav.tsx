"use client";

import Link from "next/link";
import Image from "next/image";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const links = [
  { label: "Features", href: "#features" },
  { label: "AI hiring", href: "#ai" },
  { label: "Roles", href: "#roles" },
  { label: "FAQ", href: "#faq" },
];

export function LandingNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-[#f5f8f9]/90 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-[1200px] items-center justify-between px-6">
        <Link href="#top" className="flex items-center" aria-label="HRMony home">
          <Image src="/logo.svg" alt="HRMony" width={128} height={70} className="h-[60px] w-auto" priority />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-[15px] font-semibold text-slate-600 hover:text-slate-900">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Button asChild variant="ghost" className="font-bold">
            <Link href="/login">Log in</Link>
          </Button>
          <Button asChild className="bg-[#3f6a7e] font-bold text-white hover:bg-[#2f5568]">
            <Link href="/signup">Get started</Link>
          </Button>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="flex flex-col gap-2 bg-white">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            {links.map((l) => (
              <SheetClose asChild key={l.href}>
                <a href={l.href} className="rounded-lg px-3 py-3 text-base font-semibold text-slate-800 hover:bg-slate-100">
                  {l.label}
                </a>
              </SheetClose>
            ))}
            <Button asChild variant="outline" className="mt-4 font-bold">
              <Link href="/login">Log in</Link>
            </Button>
            <Button asChild className="bg-[#3f6a7e] font-bold text-white hover:bg-[#2f5568]">
              <Link href="/signup">Get started</Link>
            </Button>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
