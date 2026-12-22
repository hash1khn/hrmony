import { describe, expect, it, vi } from "vitest";
import { createSubmitLock } from "./useSubmitLock";

describe("createSubmitLock", () => {
  it("runs a double click once and reports pending until it is done", async () => {
    const changes: boolean[] = [];
    let finish = () => {};
    const task = vi.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
    const run = createSubmitLock((pending) => changes.push(pending));

    const first = run(task);
    await run(task);
    expect(task).toHaveBeenCalledTimes(1);
    expect(changes).toEqual([true]);

    finish();
    await first;
    expect(changes).toEqual([true, false]);
    void run(task);
    expect(task).toHaveBeenCalledTimes(2);
  });

  it("unlocks after a failure, so the user can try again", async () => {
    const run = createSubmitLock(() => {});
    await expect(run(() => Promise.reject(new Error("down")))).rejects.toThrow("down");
    const retry = vi.fn();
    await run(retry);
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
