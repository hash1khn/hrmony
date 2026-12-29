import type { ReactNode } from "react";

/** Fades page content in once. Used by each role's template.tsx, which Next.js remounts on navigation. */
export default function PageEnter({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
