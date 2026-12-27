import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

interface AuthShellProps {
  image: string;
  imageAlt: string;
  tagline: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

// Split layout shared by the sign-in, sign-up and password pages: photo on the left, form on the right.
export function AuthShell({ image, imageAlt, tagline, title, subtitle, children }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-[#f5f6f2] lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden lg:block">
        <div className="sticky top-0 h-screen overflow-hidden bg-[#1f5f7a]">
          <Image src={image} alt={imageAlt} fill sizes="55vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e1a20]/90 via-[#0e1a20]/25 to-[#0e1a20]/40" />
          <div className="absolute inset-0 flex flex-col justify-between p-12">
            <Link href="/" aria-label="HRMony home" className="self-start rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
              <Image src="/logo.svg" alt="HRMony" width={110} height={60} className="h-14 w-auto brightness-0 invert" />
            </Link>
            <p className="max-w-[460px] text-[38px] font-extrabold leading-[1.05] tracking-[-0.03em] text-white">{tagline}</p>
          </div>
        </div>
      </aside>

      <main className="flex min-h-screen flex-col px-6 py-8 sm:px-12">
        <Link href="/" aria-label="HRMony home" className="mb-8 self-start rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f7a] lg:hidden">
          <Image src="/logo.svg" alt="HRMony" width={110} height={60} className="h-12 w-auto" />
        </Link>
        <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center py-6">
          <h1 className="text-[36px] font-extrabold leading-[1.05] tracking-[-0.035em] text-[#0e1a20] sm:text-[44px]">{title}</h1>
          <p className="mt-3 text-[16px] leading-relaxed text-[#2c3d46]">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

export const authInputClass =
  "h-12 rounded-lg border-[#7a8a92] bg-white pl-10 text-[#0e1a20] placeholder:text-[#5f7079] focus-visible:border-[#1f5f7a] focus-visible:ring-2 focus-visible:ring-[#1f5f7a]/30";

export const authLabelClass = "text-sm font-bold text-[#0e1a20]";

export const authButtonClass =
  "h-12 w-full rounded-lg bg-[#0e1a20] text-base font-bold text-white transition-colors hover:bg-[#1f5f7a] disabled:cursor-not-allowed disabled:opacity-60";

export const authLinkClass = "rounded-sm font-bold text-[#1f5f7a] underline underline-offset-4 hover:text-[#0e1a20]";

export const authErrorClass = "mb-5 rounded-lg border border-red-300 bg-red-50 p-3 text-sm font-semibold text-red-800";
