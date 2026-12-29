import Link from "next/link";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatTileProps {
  label: string;
  value: ReactNode;
  /** Says what the number covers, for example "On this page". */
  hint?: ReactNode;
  /** Where the person can act on the number. */
  href?: string;
  /** For a tile inside a Card: a tinted block instead of a second card. */
  inset?: boolean;
  className?: string;
}

/** One number with its label. Flat and still on purpose: the number is the content. */
export function StatTile({ label, value, hint, href, inset, className }: StatTileProps) {
  const Surface = inset ? "div" : Card;
  const tile = (
    <Surface
      className={cn(
        "h-full p-4",
        inset ? "rounded-lg bg-muted/40" : "sm:p-5",
        href && "transition duration-200 group-hover:border-primary/50 group-hover:shadow-md motion-safe:group-hover:-translate-y-0.5",
        className,
      )}
    >
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className={cn("mt-1 break-words text-2xl font-semibold tabular-nums text-foreground", !inset && "sm:text-3xl")}>{value}</p>
      {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
    </Surface>
  );
  if (!href) return tile;
  return (
    <Link
      href={href}
      className="group block h-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      {tile}
    </Link>
  );
}
