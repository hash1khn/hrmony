"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { isScrollable } from "@/lib/scrollRegion";

interface ScrollRegionProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
}

function ScrollRegion({ label, className, children, ...props }: ScrollRegionProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [overflowing, setOverflowing] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const check = () => setOverflowing(isScrollable(el));
    const observer = new ResizeObserver(check);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    check();
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "relative w-full overflow-auto",
        overflowing &&
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        className,
      )}
      {...(overflowing ? { tabIndex: 0, role: "group", "aria-label": label } : {})}
      {...props}
    >
      {children}
    </div>
  );
}

export { ScrollRegion };
