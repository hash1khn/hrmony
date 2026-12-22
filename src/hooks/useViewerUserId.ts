"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";

/**
 * Numeric user id of the signed-in user, the id attendance rows carry as
 * employee_id. /auth/me does not expose it; /user/profile does.
 * undefined while loading, null when it could not be loaded.
 */
export function useViewerUserId(): number | null | undefined {
  const [userId, setUserId] = useState<number | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get<{ id?: unknown }>("/user/profile")
      .then((res) => {
        if (!cancelled) setUserId(typeof res.data?.id === "number" ? res.data.id : null);
      })
      .catch(() => {
        if (!cancelled) setUserId(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return userId;
}
