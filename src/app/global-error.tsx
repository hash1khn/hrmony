"use client";

import { useEffect } from "react";
import { reportError } from "@/lib/error-reporting";

/** Shown when the root layout itself fails, so it cannot use the app's styles or components. */
export default function GlobalError({ error }: { error: Error }) {
  useEffect(() => reportError(error), [error]);

  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: "4rem 1.5rem", textAlign: "center" }}>
        <h1>HRMony could not be loaded</h1>
        <p>Something went wrong. Reload the page to try again.</p>
        <button type="button" onClick={() => window.location.reload()}>
          Reload
        </button>
      </body>
    </html>
  );
}
