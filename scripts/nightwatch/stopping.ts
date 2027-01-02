import type { ChildProcess } from "node:child_process";
import { constants } from "node:os";

const SIGNALS = ["SIGINT", "SIGTERM", "SIGHUP"] as const;

/**
 * Ends this process properly when it is stopped from outside, so that whatever is to be ended with it
 * hears of it. Without this, a signal ends Node at once and leaves the rest running. Returns how to take
 * it back.
 */
export function exitOnSignals(): () => void {
  const listeners = SIGNALS.map((signal) => {
    const exit = (): void => process.exit(128 + constants.signals[signal]);
    process.once(signal, exit);
    return { signal, exit };
  });
  return () => listeners.forEach(({ signal, exit }) => process.off(signal, exit));
}

/**
 * Ends a child and everything it started together with this process. The child has to be the leader of a
 * group of its own (`detached`).
 */
export function endGroupWithUs(child: ChildProcess): void {
  const end = (): void => {
    try {
      // As with Ctrl+C, after which Playwright stops its browsers and Home Assistant itself.
      if (child.pid) process.kill(-child.pid, "SIGINT");
    } catch {
      // It has ended by itself.
    }
  };
  process.once("exit", end);
  child.once("exit", () => process.off("exit", end));
}
