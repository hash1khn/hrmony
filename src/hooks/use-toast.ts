"use client";

import * as React from "react";
import { nanoid } from "nanoid";

export type ToasterToast = {
  id?: string;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  variant?: "default" | "destructive";
};

type Action =
  | {
      type: "ADD_TOAST";
      toast: ToasterToast;
    }
  | {
      type: "UPDATE_TOAST";
      toast: Partial<ToasterToast>;
    }
  | {
      type: "DISMISS_TOAST";
      toastId?: ToasterToast["id"];
    }
  | {
      type: "REMOVE_TOAST";
      toastId?: ToasterToast["id"];
    };

type State = ToasterToast[];

export const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>();

function toastReducer(state: State, action: Action): State {
  switch (action.type) {
    case "ADD_TOAST": {
      const toast = action.toast;
      return [...state, { ...toast, id: toast.id ?? nanoid(), open: true }];
    }
    case "UPDATE_TOAST": {
      return state.map((t) =>
        t.id === action.toast.id ? { ...t, ...action.toast } : t
      );
    }
    case "DISMISS_TOAST": {
      return state.map((t) =>
        t.id === action.toastId ? { ...t, open: false } : t
      );
    }
    case "REMOVE_TOAST": {
      return state.filter((t) => t.id !== action.toastId);
    }
    default:
      return state;
  }
}

export function useToastReducer() {
  const [toasts, dispatch] = React.useReducer(toastReducer, []);

  const addToast = (toast: ToasterToast) =>
    dispatch({ type: "ADD_TOAST", toast });

  const updateToast = (toast: Partial<ToasterToast>) =>
    dispatch({ type: "UPDATE_TOAST", toast });

  const dismissToast = (toastId?: string) =>
    dispatch({ type: "DISMISS_TOAST", toastId });

  const removeToast = (toastId?: string) =>
    dispatch({ type: "REMOVE_TOAST", toastId });

  return { toasts, addToast, updateToast, dismissToast, removeToast };
}
