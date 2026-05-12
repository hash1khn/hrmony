"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export default function CalendarOAuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const called = useRef(false);

  useEffect(() => {
    if (called.current) return;
    called.current = true;

    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const error = searchParams.get("error");

    if (error || !code || !state) {
      router.replace("/hr-manager/settings?calendar=error");
      return;
    }

    const params = new URLSearchParams({ code, state });
    fetch(`${API_BASE}/calendar/oauth/callback?${params.toString()}`)
      .then((res) => {
        if (res.ok) {
          router.replace("/hr-manager/settings?calendar=connected");
        } else {
          router.replace("/hr-manager/settings?calendar=error");
        }
      })
      .catch(() => {
        router.replace("/hr-manager/settings?calendar=error");
      });
  }, [router, searchParams]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-sm text-muted-foreground">Connecting calendar...</p>
    </div>
  );
}
