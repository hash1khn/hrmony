import { useRef, useState } from 'react';

/** Runs one task at a time: calls made while a task is running are ignored. */
export function createSubmitLock(onChange: (pending: boolean) => void) {
  let locked = false;
  return async (task: () => unknown): Promise<void> => {
    if (locked) return;
    locked = true;
    onChange(true);
    try {
      await task();
    } finally {
      locked = false;
      onChange(false);
    }
  };
}

/**
 * Stops a double click from sending a request twice:
 * `<Button onClick={() => lock.run(handleSave)} disabled={lock.pending}>`.
 * The lock applies at once, without waiting for the disabled button to render.
 */
export function useSubmitLock() {
  const [pending, setPending] = useState(false);
  const run = useRef<ReturnType<typeof createSubmitLock> | null>(null);
  run.current ??= createSubmitLock(setPending);
  return { pending, run: run.current };
}
