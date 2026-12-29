import { useCallback, useRef } from "react";

export function useReturnFocusOnClose<T extends HTMLElement>(
  forwardedRef: React.ForwardedRef<T>,
  onCloseAutoFocus?: (event: Event) => void,
) {
  const opener = useRef<HTMLElement | null>(null);
  const nodeRef = useRef<T | null>(null);

  const ref = useCallback(
    (node: T | null) => {
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
      const wasDetached = nodeRef.current === null;
      nodeRef.current = node;
      if (!node || !wasDetached) return;
      const active = document.activeElement;
      if (active instanceof HTMLElement && active !== document.body && !node.contains(active)) {
        opener.current = active;
      }
    },
    [forwardedRef],
  );

  const handleCloseAutoFocus = useCallback(
    (event: Event) => {
      if (nodeRef.current) return;
      onCloseAutoFocus?.(event);
      const target = opener.current;
      opener.current = null;
      if (!event.defaultPrevented && target && target.isConnected) {
        event.preventDefault();
        target.focus();
      }
    },
    [onCloseAutoFocus],
  );

  return { ref, onCloseAutoFocus: handleCloseAutoFocus };
}
