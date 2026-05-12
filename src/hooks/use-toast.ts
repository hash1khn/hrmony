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
  | { type: "ADD_TOAST"; toast: ToasterToast }
  | { type: "UPDATE_TOAST"; toast: Partial<ToasterToast> }
  | { type: "DISMISS_TOAST"; toastId?: ToasterToast["id"] }
  | { type: "REMOVE_TOAST"; toastId?: ToasterToast["id"] };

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

// ─── Global state shared across all hook instances ────────────────────────────

let globalState: State = [];
const listeners: Array<(state: State) => void> = [];

function globalDispatch(action: Action) {
  globalState = toastReducer(globalState, action);
  listeners.forEach((listener) => listener(globalState));
}

export function useToastReducer() {
  const [toasts, setToasts] = React.useState<State>(globalState);

  React.useEffect(() => {
    const listener = (state: State) => setToasts([...state]);
    listeners.push(listener);
    return () => {
      const idx = listeners.indexOf(listener);
      if (idx > -1) listeners.splice(idx, 1);
    };
  }, []);

  const addToast = React.useCallback((toast: ToasterToast) =>
    globalDispatch({ type: "ADD_TOAST", toast }), []);

  const updateToast = React.useCallback((toast: Partial<ToasterToast>) =>
    globalDispatch({ type: "UPDATE_TOAST", toast }), []);

  const dismissToast = React.useCallback((toastId?: string) =>
    globalDispatch({ type: "DISMISS_TOAST", toastId }), []);

  const removeToast = React.useCallback((toastId?: string) =>
    globalDispatch({ type: "REMOVE_TOAST", toastId }), []);

  return { toasts, addToast, updateToast, dismissToast, removeToast };
}
