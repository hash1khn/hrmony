"use client";

import * as React from "react";
import { useToastReducer } from "@/hooks/use-toast";

export type ToasterToast = {
  id?: string;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  variant?: "default" | "destructive";
  duration?: number;
};

export function useToast() {
  const { toasts, addToast, updateToast, dismissToast, removeToast } = useToastReducer();

  const toast = React.useCallback(
    (props: Omit<ToasterToast, "id">) => {
      const id = Math.random().toString(36).substr(2, 9);
      addToast({ ...props, id });
      return {
        id,
        dismiss: () => dismissToast(id),
        update: (props: Partial<ToasterToast>) => updateToast({ ...props, id }),
      };
    },
    [addToast, dismissToast, updateToast]
  );

  return {
    toasts,
    toast,
    dismiss: dismissToast,
  };
}

// Export the toast function from the hook
export const toast = (props: Omit<ToasterToast, "id">) => {
  // This is a placeholder - in practice, you'd need to access the toast function from a hook instance
  // For now, we'll export the useToast hook and users can call toast from there
  throw new Error("toast function must be called from within a component using useToast hook");
};

