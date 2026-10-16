"use client";

import Link from "next/link";
import Image from "next/image";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const links = [
  { label: "Features", href: "#features" },
  { label: "Hiring", href: "#ai" },
  { label: "Roles", href: "#roles" },
  { label: "Security", href: "#security" },
  { label: "FAQ", href: "#faq" },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f7a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f5f6f2]";

export function LandingNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#d9dcd4] bg-[#f5f6f2]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-20 max-w-[1240px] items-center justify-between px-6">
        <Link href="#top" aria-label="HRMony home" className={`flex items-center rounded-md ${focusRing}`}>
          <Image src="/logo.svg" alt="HRMony" width={110} height={60} className="h-11 w-auto" priority />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-9 lg:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className={`rounded-sm text-[15px] font-semibold text-[#2c3d46] hover:text-[#1f5f7a] hover:underline hover:underline-offset-8 ${focusRing}`}>
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-6 md:flex">
          <Link href="/login" className={`rounded-sm text-[15px] font-bold text-[#0e1a20] hover:text-[#1f5f7a] ${focusRing}`}>
            Log in
          </Link>
          <Link href="/signup" className={`rounded-lg bg-[#0e1a20] px-5 py-3 text-[15px] font-bold text-white transition-colors hover:bg-[#1f5f7a] ${focusRing}`}>
            Get started
          </Link>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="h-11 w-11 text-[#0e1a20] md:hidden" aria-label="Open menu">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="flex flex-col gap-1 bg-[#f5f6f2]">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            {links.map((l) => (
              <SheetClose asChild key={l.href}>
                <a href={l.href} className="border-b border-[#d9dcd4] py-4 text-lg font-bold text-[#0e1a20]">
                  {l.label}
                </a>
              </SheetClose>
            ))}
            <Link href="/login" className="mt-6 rounded-lg border border-[#0e1a20] px-4 py-3 text-center font-bold text-[#0e1a20]">
              Log in
            </Link>
            <Link href="/signup" className="rounded-lg bg-[#0e1a20] px-4 py-3 text-center font-bold text-white">
              Get started
            </Link>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
