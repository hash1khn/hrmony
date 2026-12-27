import Image from "next/image";
import Link from "next/link";
import { authButtonClass } from "@/components/auth/AuthShell";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col bg-[#f5f6f2] px-6 py-8 sm:px-12">
      <Link href="/" aria-label="HRMony home" className="mb-8 self-start rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f7a]">
        <Image src="/logo.svg" alt="HRMony" width={110} height={60} className="h-12 w-auto" />
      </Link>
      <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center py-6">
        <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1f5f7a]">404</p>
        <h1 className="mt-3 text-[36px] font-extrabold leading-[1.05] tracking-[-0.035em] text-[#0e1a20] sm:text-[44px]">Page not found</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-[#2c3d46]">The page you are looking for does not exist or has moved.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className={`${authButtonClass} flex items-center justify-center sm:w-auto sm:px-8`}>
            Back to home
          </Link>
          <Link
            href="/login"
            className="flex h-12 items-center justify-center rounded-lg border border-[#cfd3ca] bg-white px-8 text-base font-bold text-[#0e1a20] transition-colors hover:border-[#1f5f7a]"
          >
            Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
