"use client";

import * as React from "react";
import { nanoid } from "nanoid";

/** How long (ms) the closing animation plays before the toast is removed from state. */
const TOAST_REMOVE_DELAY = 300;
/** How long (ms) the toast is visible before auto-dismissing. */
const TOAST_DURATION = 5000;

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

type Action =
  | { type: "ADD_TOAST"; toast: ToasterToast }
  | { type: "UPDATE_TOAST"; toast: Partial<ToasterToast> }
  | { type: "DISMISS_TOAST"; toastId?: ToasterToast["id"] }
  | { type: "REMOVE_TOAST"; toastId?: ToasterToast["id"] };

type State = ToasterToast[];

/** Map of toastId → removal timer handle (for cleanup). */
export const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>();

function toastReducer(state: State, action: Action): State {
  switch (action.type) {
    case "ADD_TOAST": {
      const toast = action.toast;
      return [...state, { ...toast, id: toast.id ?? nanoid(), open: true }];
    }
    case "UPDATE_TOAST": {
      return state.map((t) =>
        t.id === action.toast.id ? { ...t, ...action.toast } : t,
      );
    }
    case "DISMISS_TOAST": {
      return state.map((t) =>
        !action.toastId || t.id === action.toastId ? { ...t, open: false } : t,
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

function scheduleRemoval(toastId: string) {
  if (toastTimeouts.has(toastId)) return;
  const handle = setTimeout(() => {
    toastTimeouts.delete(toastId);
    globalDispatch({ type: "REMOVE_TOAST", toastId });
  }, TOAST_REMOVE_DELAY);
  toastTimeouts.set(toastId, handle);
}

function dismissToastGlobal(toastId?: string) {
  globalDispatch({ type: "DISMISS_TOAST", toastId });
  if (toastId) {
    scheduleRemoval(toastId);
  } else {
    // dismiss-all: schedule removal for every open toast
    globalState.forEach((t) => { if (t.id) scheduleRemoval(t.id); });
  }
}

function addToastGlobal(toast: ToasterToast) {
  const id = toast.id ?? nanoid();
  globalDispatch({ type: "ADD_TOAST", toast: { ...toast, id } });

  // Auto-dismiss after duration
  const duration = toast.duration ?? TOAST_DURATION;
  setTimeout(() => {
    dismissToastGlobal(id);
  }, duration);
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

  const addToast = React.useCallback(
    (toast: ToasterToast) => addToastGlobal(toast),
    [],
  );

  const updateToast = React.useCallback(
    (toast: Partial<ToasterToast>) => globalDispatch({ type: "UPDATE_TOAST", toast }),
    [],
  );

  const dismissToast = React.useCallback(
    (toastId?: string) => dismissToastGlobal(toastId),
    [],
  );

  const removeToast = React.useCallback(
    (toastId?: string) => globalDispatch({ type: "REMOVE_TOAST", toastId }),
    [],
  );

  return { toasts, addToast, updateToast, dismissToast, removeToast };
}
