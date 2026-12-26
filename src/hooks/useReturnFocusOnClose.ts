import { useCallback, useRef } from "react";

export function shouldRecordOpener(input: {
  active: unknown;
  body: unknown;
  content: { contains(other: unknown): boolean };
  recorded: boolean;
}): boolean {
  const { active, body, content, recorded } = input;
  return !recorded && active != null && active !== body && !content.contains(active);
}

export function focusTargetOnClose<E>(input: { opener: E | null; connected: boolean; defaultPrevented: boolean }): E | null {
  const { opener, connected, defaultPrevented } = input;
  return opener !== null && connected && !defaultPrevented ? opener : null;
}

export function useReturnFocusOnClose<T extends HTMLElement>(
  forwardedRef: React.ForwardedRef<T>,
  onCloseAutoFocus?: (event: Event) => void,
) {
  const opener = useRef<HTMLElement | null>(null);

  const ref = useCallback(
    (node: T | null) => {
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
      if (!node) return;
      const active = document.activeElement;
      if (
        active instanceof HTMLElement &&
        shouldRecordOpener({ active, body: document.body, content: node, recorded: opener.current !== null })
      ) {
        opener.current = active;
      }
    },
    [forwardedRef],
  );

  const handleCloseAutoFocus = useCallback(
    (event: Event) => {
      onCloseAutoFocus?.(event);
      const target = focusTargetOnClose({
        opener: opener.current,
        connected: opener.current?.isConnected ?? false,
        defaultPrevented: event.defaultPrevented,
      });
      opener.current = null;
      if (target) {
        event.preventDefault();
        target.focus();
      }
    },
    [onCloseAutoFocus],
  );

  return { ref, onCloseAutoFocus: handleCloseAutoFocus };
}
