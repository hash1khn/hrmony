import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Organization not found",
  robots: { index: false },
};

export default function OrgNotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f6f2] px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-extrabold tracking-[-0.02em] text-[#0e1a20]">
          No organization at this address
        </h1>
        <p className="mt-3 text-[15px] text-[#2c3d46]">
          Check the address or ask your administrator for your organization&apos;s link.
        </p>
        <a
          href={SITE_URL}
          className="mt-6 inline-block rounded-sm font-bold text-[#1f5f7a] underline underline-offset-4 hover:text-[#0e1a20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f7a] focus-visible:ring-offset-2"
        >
          Go to HRMony
        </a>
      </div>
    </main>
  );
}
