"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { reportError } from "@/lib/error-reporting";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => reportError(error), [error]);

  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold text-foreground">This page could not be shown</h1>
      <p className="max-w-md text-muted-foreground">
        Something went wrong while loading it. Try again, and tell your administrator if it keeps happening.
      </p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
