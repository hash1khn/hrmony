import type { Metadata } from "next";

export const metadata: Metadata = { title: { default: "Payroll", template: "%s - HRMony" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
