import type { Metadata } from "next";

export const metadata: Metadata = { title: "Connecting Calendar" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
