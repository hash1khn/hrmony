"use client";

import { useEffect, useState } from "react";
import { apiClient, ApiError } from "@/lib/api";

export type CanCreateTicket = "checking" | "allowed" | "no-record";

export function canCreateTicketFromError(error: unknown): CanCreateTicket {
  return error instanceof ApiError && error.status === 404 ? "no-record" : "allowed";
}

export function useCanCreateTicket(): CanCreateTicket {
  const [state, setState] = useState<CanCreateTicket>("checking");

  useEffect(() => {
    let cancelled = false;
    apiClient
      .getMyEmployee()
      .then(() => {
        if (!cancelled) setState("allowed");
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setState(canCreateTicketFromError(error));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
