"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const links = [
  { label: "Features", href: "/#features", id: "features" },
  { label: "Hiring", href: "/#ai", id: "ai" },
  { label: "Roles", href: "/#roles", id: "roles" },
  { label: "Security", href: "/#security", id: "security" },
  { label: "Pricing", href: "/#pricing", id: "pricing" },
  { label: "FAQ", href: "/#faq", id: "faq" },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f7a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f5f6f2]";

export function LandingNav() {
  const [active, setActive] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  // Highlight the pill for the section currently in view.
  useEffect(() => {
    const getActiveSection = () => {
      const y = window.scrollY;
      if (y < 120) return null;

      const viewportTop = 96; // below fixed nav
      const viewportBottom = window.innerHeight;
      const viewportHeight = Math.max(1, viewportBottom - viewportTop);

      let bestId: string | null = null;
      let bestVisible = 0;

      for (const link of links) {
        const el = document.getElementById(link.id);
        if (!el) continue;

        const rect = el.getBoundingClientRect();
        const visibleTop = Math.max(rect.top, viewportTop);
        const visibleBottom = Math.min(rect.bottom, viewportBottom);
        const visible = Math.max(0, visibleBottom - visibleTop);

        if (visible > bestVisible) {
          bestVisible = visible;
          bestId = link.id;
        }
      }

      // Fallback for cases where no section is meaningfully visible (e.g. during fast jumps).
      if (!bestId) {
        const anchorLine = viewportTop + viewportHeight * 0.25;
        let closestId: string | null = null;
        let closestDistance = Number.POSITIVE_INFINITY;

        for (const link of links) {
          const el = document.getElementById(link.id);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          const distance = Math.abs(rect.top - anchorLine);
          if (distance < closestDistance) {
            closestDistance = distance;
            closestId = link.id;
          }
        }

        bestId = closestId;
      }

      return bestId;
    };

    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      setActive(getActiveSection());
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled ? "border-b border-[#d9dcd4]/70 bg-[#f5f6f2]/85 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-[1240px] items-center justify-between gap-4 px-4 lg:px-6">
        <Link href="/" aria-label="HRMony home" className={`flex shrink-0 items-center rounded-md ${focusRing}`}>
          <Image src="/logo.svg" alt="HRMony" width={160} height={87} priority className="h-14 w-auto sm:h-16" />
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 overflow-hidden rounded-full border border-[#d9dcd4] bg-white/70 p-1 shadow-[0_2px_4px_-1px_rgba(14,26,32,0.08)] backdrop-blur-md lg:flex"
        >
          {links.map((l) => {
            const isActive = active === l.id;
            return (
              <a
                key={l.href}
                href={l.href}
                aria-current={isActive ? "true" : undefined}
                className={`group relative rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${focusRing} ${
                  isActive ? "text-white" : "text-[#1f5f7a] hover:bg-[#1f5f7a]/10"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="landingNavHighlight"
                    className="absolute inset-0 z-0 rounded-full bg-[#1f5f7a]"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{l.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="ml-auto hidden items-center gap-2 md:flex lg:ml-0">
          <Link
            href="/login"
            className={`rounded-full border border-[#d9dcd4] bg-white/70 px-5 py-3 text-sm font-bold text-[#0e1a20] backdrop-blur-md transition-colors hover:bg-white ${focusRing}`}
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className={`rounded-full bg-[#0e1a20] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1f5f7a] ${focusRing}`}
          >
            Get started
          </Link>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-11 w-11 rounded-full border border-[#d9dcd4] bg-white/70 text-[#0e1a20] lg:hidden"
              aria-label="Open menu"
            >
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
            <Link href="/login" className="mt-6 rounded-full border border-[#0e1a20] px-4 py-3 text-center font-bold text-[#0e1a20]">
              Log in
            </Link>
            <Link href="/signup" className="rounded-full bg-[#0e1a20] px-4 py-3 text-center font-bold text-white">
              Get started
            </Link>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
